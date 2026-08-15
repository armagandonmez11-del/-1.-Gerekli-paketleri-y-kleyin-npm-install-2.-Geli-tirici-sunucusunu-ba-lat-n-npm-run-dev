import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Listing, User, Bid, NotificationItem, AuctionCategory } from '../types';
import { generateSeedListings, INITIAL_USERS } from '../data/seedListings';
import { playBidSound, playAntiSnipeAlert, playGavelStrike, playVictorySound } from '../utils/audio';

interface AuctionContextType {
  listings: Listing[];
  currentUser: User;
  allUsers: User[];
  notifications: NotificationItem[];
  soundEnabled: boolean;
  botSimulationEnabled: boolean;
  activeAntiSnipeAlert: { listingId: string; title: string; extendedUntil: number } | null;
  setCurrentUser: (user: User) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setBotSimulationEnabled: (enabled: boolean) => void;
  placeBid: (listingId: string, amount: number) => { success: boolean; message: string; antiSnipeTriggered?: boolean };
  createListing: (listingData: Partial<Listing>) => Listing;
  processDemoPayment: (listingId: string, paymentInfo: { cardNumber: string; address: string; notes?: string }) => boolean;
  extendAuctionTime: (listingId: string, extraSeconds: number) => void;
  forceEndAuction: (listingId: string) => void;
  deleteListing: (listingId: string) => void;
  registerUser: (name: string, email: string) => User;
  clearNotifications: () => void;
  markNotificationAsRead: (id: string) => void;
  resetAllData: () => void;
}

const AuctionContext = createContext<AuctionContextType | null>(null);

const STORAGE_LISTINGS_KEY = 'bidmaster_listings_v2';
const STORAGE_USERS_KEY = 'bidmaster_users_v2';
const STORAGE_CURRENT_USER_KEY = 'bidmaster_active_user_v2';
const STORAGE_SOUND_KEY = 'bidmaster_sound_pref';

export const AuctionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Initial State Loaders
  const [listings, setListings] = useState<Listing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LISTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saved listings', e);
    }
    return generateSeedListings();
  });

  const [allUsers, setAllUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_USERS[0]; // Ali Yılmaz by default
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_SOUND_KEY);
    return saved !== null ? saved === 'true' : true;
  });

  const [botSimulationEnabled, setBotSimulationEnabled] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeAntiSnipeAlert, setActiveAntiSnipeAlert] = useState<{ listingId: string; title: string; extendedUntil: number } | null>(null);

  // 2. Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));
    } catch (e) {
      console.warn(e);
    }
  }, [listings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(allUsers));
    } catch (e) {
      console.warn(e);
    }
  }, [allUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(currentUser));
    } catch (e) {
      console.warn(e);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SOUND_KEY, String(soundEnabled));
  }, [soundEnabled]);

  // Helper for adding in-app notifications
  const addNotification = useCallback((type: NotificationItem['type'], title: string, message: string, listingId?: string) => {
    const newNotif: NotificationItem = {
      id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      title,
      message,
      timestamp: Date.now(),
      type,
      listingId,
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev.slice(0, 19)]);
  }, []);

  // 3. Real-Time Expiry & Clock Tick (Checks active auctions every second)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      let hasFinished = false;

      setListings((prevListings) => {
        return prevListings.map((item) => {
          if (item.status === 'active' && now >= item.endTime) {
            hasFinished = true;
            // Auction just finished!
            if (item.lastBidderId) {
              addNotification(
                'won',
                '🏆 Müzayede Tamamlandı!',
                `"${item.title.substring(0, 35)}..." müzayedesi ${item.currentPrice.toLocaleString('tr-TR')} ₺ ile sonuçlandı. Kazanan: ${item.lastBidderName}`,
                item.id
              );
            } else {
              addNotification(
                'system',
                'Müzayede Sona Erdi',
                `"${item.title.substring(0, 35)}..." için teklif gelmeden süre bitti.`,
                item.id
              );
            }

            return {
              ...item,
              status: 'completed',
            };
          }
          return item;
        });
      });

      if (hasFinished) {
        playGavelStrike(!soundEnabled);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [addNotification, soundEnabled]);

  // 4. Place Bid Function with ANTI-SNIPE Protection
  const placeBid = useCallback(
    (listingId: string, amount: number): { success: boolean; message: string; antiSnipeTriggered?: boolean } => {
      const now = Date.now();
      let outcome: { success: boolean; message: string; antiSnipeTriggered?: boolean } = {
        success: false,
        message: '',
        antiSnipeTriggered: false,
      };

      setListings((prevListings) => {
        const itemIndex = prevListings.findIndex((item) => item.id === listingId);
        if (itemIndex === -1) {
          outcome = { success: false, message: 'Müzayede bulunamadı.', antiSnipeTriggered: false };
          return prevListings;
        }

        const item = prevListings[itemIndex];

        // Validation Rules:
        if (item.status !== 'active' || now >= item.endTime) {
          outcome = { success: false, message: 'Bu müzayede kapanmıştır.', antiSnipeTriggered: false };
          return prevListings;
        }

        if (item.sellerId === currentUser.id) {
          outcome = { success: false, message: 'Kendi müzayedenize teklif veremezsiniz.', antiSnipeTriggered: false };
          return prevListings;
        }

        const minRequired = item.currentPrice + item.minIncrement;
        if (amount < minRequired) {
          outcome = {
            success: false,
            message: `Minimum teklif tutarı ${minRequired.toLocaleString('tr-TR')} ₺ olmalıdır. (Artış: +${item.minIncrement.toLocaleString('tr-TR')} ₺)`,
            antiSnipeTriggered: false,
          };
          return prevListings;
        }

        if (currentUser.balance < amount) {
          outcome = {
            success: false,
            message: `Yetersiz bakiye. Mevcut bakiyeniz: ${currentUser.balance.toLocaleString('tr-TR')} ₺`,
            antiSnipeTriggered: false,
          };
          return prevListings;
        }

        // ANTI-SNIPE RULE:
        // If remaining time is less than 2 minutes (120,000 ms), extend the end time by 2 minutes!
        let newEndTime = item.endTime;
        let antiSnipeTriggered = false;
        let newAntiSnipeCount = item.antiSnipeCount || 0;
        const timeLeft = item.endTime - now;

        if (timeLeft < 120000) {
          antiSnipeTriggered = true;
          newEndTime = now + 120000; // Extend by 2 full minutes from this moment
          newAntiSnipeCount += 1;
        }

        const newBid: Bid = {
          id: 'bid-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          listingId: item.id,
          bidderId: currentUser.id,
          bidderName: currentUser.name,
          bidderAvatar: currentUser.avatar,
          amount,
          createdAt: now,
          isAntiSnipeTriggered: antiSnipeTriggered,
        };

        const updatedItem: Listing = {
          ...item,
          currentPrice: amount,
          lastBidderId: currentUser.id,
          lastBidderName: currentUser.name,
          lastBidderAvatar: currentUser.avatar,
          bidCount: item.bidCount + 1,
          endTime: newEndTime,
          antiSnipeCount: newAntiSnipeCount,
          bids: [newBid, ...item.bids],
        };

        // Notify previous leader if outbid
        if (item.lastBidderId && item.lastBidderId !== currentUser.id) {
          addNotification(
            'outbid',
            '⚠️ Teklifiniz Geçildi!',
            `"${item.title.substring(0, 30)}..." müzayedesinde ${currentUser.name} tarafından ${amount.toLocaleString('tr-TR')} ₺ teklif verildi.`,
            item.id
          );
        }

        if (antiSnipeTriggered) {
          playAntiSnipeAlert(!soundEnabled);
          setActiveAntiSnipeAlert({
            listingId: item.id,
            title: item.title,
            extendedUntil: newEndTime,
          });
          addNotification(
            'antisnipe',
            '⚡ Anti-Snipe Devrede (+2 Dk)',
            `Son 2 dakikada gelen teklif nedeniyle "${item.title.substring(0, 30)}..." süresi 2 dakika uzatıldı!`,
            item.id
          );
        } else {
          playBidSound(!soundEnabled);
          addNotification(
            'bid',
            '✅ Yeni Teklif Verildi',
            `${currentUser.name}, ${amount.toLocaleString('tr-TR')} ₺ teklif ile lider oldu.`,
            item.id
          );
        }

        outcome = {
          success: true,
          message: antiSnipeTriggered
            ? `Teklif kabul edildi (${amount.toLocaleString('tr-TR')} ₺). ⚡ Anti-Snipe ile süre 2 dakika uzatıldı!`
            : `Teklifiniz başarıyla kaydedildi: ${amount.toLocaleString('tr-TR')} ₺`,
          antiSnipeTriggered,
        };

        const nextListings = [...prevListings];
        nextListings[itemIndex] = updatedItem;
        return nextListings;
      });

      return outcome;
    },
    [currentUser, addNotification, soundEnabled]
  );

  // 5. Bot Simulation Engine (Allows testing competitive live bids & anti-snipe)
  useEffect(() => {
    if (!botSimulationEnabled) return;

    const botBidders = [
      { id: 'bot-1', name: 'Zeynep_Koleksiyon', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80' },
      { id: 'bot-2', name: 'Mert_Vintage', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80' },
      { id: 'bot-3', name: 'Emre_AuctionClub', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
    ];

    const botInterval = setInterval(() => {
      setListings((prevListings) => {
        const activeListings = prevListings.filter((i) => i.status === 'active');
        if (activeListings.length === 0) return prevListings;

        // Choose an active listing randomly
        const target = activeListings[Math.floor(Math.random() * activeListings.length)];
        const randomBot = botBidders[Math.floor(Math.random() * botBidders.length)];

        // Don't outbid itself
        if (target.lastBidderId === randomBot.id) return prevListings;

        const increment = target.minIncrement * (Math.floor(Math.random() * 2) + 1);
        const newAmount = target.currentPrice + increment;
        const now = Date.now();

        let newEndTime = target.endTime;
        let antiSnipe = false;
        let newAntiSnipeCount = target.antiSnipeCount || 0;
        const timeLeft = target.endTime - now;

        if (timeLeft < 120000) {
          antiSnipe = true;
          newEndTime = now + 120000;
          newAntiSnipeCount += 1;
        }

        const botBid: Bid = {
          id: 'bot-bid-' + Date.now(),
          listingId: target.id,
          bidderId: randomBot.id,
          bidderName: randomBot.name,
          bidderAvatar: randomBot.avatar,
          amount: newAmount,
          createdAt: now,
          isAntiSnipeTriggered: antiSnipe,
        };

        const updatedTarget: Listing = {
          ...target,
          currentPrice: newAmount,
          lastBidderId: randomBot.id,
          lastBidderName: randomBot.name,
          lastBidderAvatar: randomBot.avatar,
          bidCount: target.bidCount + 1,
          endTime: newEndTime,
          antiSnipeCount: newAntiSnipeCount,
          bids: [botBid, ...target.bids],
        };

        if (antiSnipe) {
          playAntiSnipeAlert(!soundEnabled);
          setActiveAntiSnipeAlert({
            listingId: target.id,
            title: target.title,
            extendedUntil: newEndTime,
          });
          addNotification(
            'antisnipe',
            '⚡ Bot Teklifi & Anti-Snipe (+2 Dk)',
            `${randomBot.name}, "${target.title.substring(0, 25)}..." için ${newAmount.toLocaleString('tr-TR')} ₺ verdi. Süre 2 dk uzatıldı!`,
            target.id
          );
        } else {
          playBidSound(!soundEnabled);
          addNotification(
            'bid',
            '🤖 Rakip Teklif Geldi',
            `${randomBot.name}, "${target.title.substring(0, 25)}..." için ${newAmount.toLocaleString('tr-TR')} ₺ teklif etti.`,
            target.id
          );
        }

        return prevListings.map((item) => (item.id === target.id ? updatedTarget : item));
      });
    }, 12000); // every 12 seconds a competitor might bid

    return () => clearInterval(botInterval);
  }, [botSimulationEnabled, soundEnabled, addNotification]);

  // 6. Create New Listing
  const createListing = useCallback(
    (listingData: Partial<Listing>): Listing => {
      const now = Date.now();
      const startPrice = Number(listingData.startPrice) || 10000;
      const minIncrement = Number(listingData.minIncrement) || Math.max(500, Math.floor(startPrice * 0.05));
      const durationMs = (listingData.endTime ? Number(listingData.endTime) : 3600 * 1000 * 2); // Default 2 hours

      const newListing: Listing = {
        id: 'listing-' + Date.now(),
        title: listingData.title || 'Yeni Müzayede İlanı',
        description: listingData.description || 'Açıklama belirtilmedi.',
        category: (listingData.category as AuctionCategory) || 'Sanat & Antika',
        images: listingData.images && listingData.images.length > 0 ? listingData.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'],
        startPrice: startPrice,
        currentPrice: startPrice,
        minIncrement: minIncrement,
        reservePrice: listingData.reservePrice ? Number(listingData.reservePrice) : undefined,
        startTime: now,
        endTime: now + durationMs,
        status: 'active',
        sellerId: currentUser.id,
        sellerName: currentUser.name,
        sellerRating: 5.0,
        bidCount: 0,
        bids: [],
        antiSnipeCount: 0,
        location: listingData.location || 'İstanbul',
        estimatedValue: listingData.estimatedValue || `${(startPrice * 1.3).toLocaleString('tr-TR')} ₺`,
        features: listingData.features || [],
      };

      setListings((prev) => [newListing, ...prev]);
      addNotification('system', 'İlanınız Yayına Alındı! 🚀', `"${newListing.title}" müzayedesi başarıyla başlatıldı.`, newListing.id);
      return newListing;
    },
    [currentUser, addNotification]
  );

  // 7. Demo Payment Process
  const processDemoPayment = useCallback(
    (listingId: string, paymentInfo: { cardNumber: string; address: string; notes?: string }): boolean => {
      let success = false;
      setListings((prev) =>
        prev.map((item) => {
          if (item.id === listingId) {
            success = true;
            return {
              ...item,
              isPaid: true,
              paymentDetails: {
                paidAt: Date.now(),
                amount: item.currentPrice,
                transactionId: 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
                shippingAddress: paymentInfo.address,
              },
            };
          }
          return item;
        })
      );

      if (success) {
        playVictorySound(!soundEnabled);
        addNotification('won', '💳 Demo Ödeme Başarılı!', `Tutar güvenli şekilde simüle edildi ve teslimat kaydı oluşturuldu.`, listingId);
      }
      return success;
    },
    [soundEnabled, addNotification]
  );

  // 8. Admin / Moderator Utilities
  const extendAuctionTime = useCallback((listingId: string, extraSeconds: number) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id === listingId) {
          const newEnd = Math.max(Date.now(), item.endTime) + extraSeconds * 1000;
          return { ...item, endTime: newEnd, status: 'active' };
        }
        return item;
      })
    );
  }, []);

  const forceEndAuction = useCallback(
    (listingId: string) => {
      setListings((prev) =>
        prev.map((item) => {
          if (item.id === listingId) {
            return { ...item, endTime: Date.now() - 1000, status: 'completed' };
          }
          return item;
        })
      );
      playGavelStrike(!soundEnabled);
    },
    [soundEnabled]
  );

  const deleteListing = useCallback((listingId: string) => {
    setListings((prev) => prev.filter((item) => item.id !== listingId));
  }, []);

  // 9. User Auth / Register
  const registerUser = useCallback((name: string, email: string): User => {
    const newUser: User = {
      id: 'user-' + Date.now(),
      name,
      email,
      role: 'user',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`,
      balance: 1000000,
    };
    setAllUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    return newUser;
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = generateSeedListings();
    setListings(fresh);
    setAllUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[0]);
    localStorage.removeItem(STORAGE_LISTINGS_KEY);
    localStorage.removeItem(STORAGE_USERS_KEY);
    localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
  }, []);

  return (
    <AuctionContext.Provider
      value={{
        listings,
        currentUser,
        allUsers,
        notifications,
        soundEnabled,
        botSimulationEnabled,
        activeAntiSnipeAlert,
        setCurrentUser,
        setSoundEnabled,
        setBotSimulationEnabled,
        placeBid,
        createListing,
        processDemoPayment,
        extendAuctionTime,
        forceEndAuction,
        deleteListing,
        registerUser,
        clearNotifications,
        markNotificationAsRead,
        resetAllData,
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) {
    throw new Error('useAuction must be used within an AuctionProvider');
  }
  return context;
};
