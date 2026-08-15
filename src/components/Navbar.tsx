import React, { useState, useRef, useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';
import {
  Gavel,
  Plus,
  Bell,
  Search,
  Volume2,
  VolumeX,
  Shield,
  User as UserIcon,
  ChevronDown,
  Wallet,
  Zap,
  Check,
  Award,
  Sparkles,
  Bot,
} from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCreate: () => void;
  onOpenAdmin: () => void;
  onSelectListing: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  onOpenCreate,
  onOpenAdmin,
  onSelectListing,
}) => {
  const {
    currentUser,
    allUsers,
    setCurrentUser,
    notifications,
    soundEnabled,
    setSoundEnabled,
    botSimulationEnabled,
    setBotSimulationEnabled,
    clearNotifications,
    markNotificationAsRead,
  } = useAuction();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setIsNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-200">
            <Gavel className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tighter text-blue-600 font-sans">
                BID<span className="text-slate-900">MASTER</span>
              </span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase rounded-full tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                CANLI
              </span>
            </div>
            <p className="text-[10px] text-gray-400 font-semibold tracking-wide hidden sm:block">
              Gerçek Zamanlı Müzayede & Anti-Snipe Platformu
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-2 hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Müzayede, sanat eseri, saat veya otomobil ara..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder:text-gray-400 outline-none transition"
            />
          </div>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Bot Sim Toggle */}
          <button
            onClick={() => setBotSimulationEnabled(!botSimulationEnabled)}
            title={botSimulationEnabled ? 'Rakip Bot Teklifleri Aktif' : 'Rakip Bot Simülasyonunu Aç'}
            className={`hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
              botSimulationEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-xs'
                : 'bg-gray-50 text-gray-500 border-gray-200 hover:text-slate-900 hover:bg-gray-100'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Bot Sim: {botSimulationEnabled ? 'Açık' : 'Kapalı'}</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Sesleri Kapat' : 'Sesleri Aç'}
            className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-gray-400" />}
          </button>

          {/* Admin Control Panel Button */}
          <button
            onClick={onOpenAdmin}
            title="Yönetim Masası"
            className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 hover:text-blue-600 hover:bg-gray-100 transition cursor-pointer flex items-center gap-1.5"
          >
            <Shield className="w-4 h-4" />
            <span className="text-xs font-bold hidden xl:inline">Admin</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifMenuRef}>
            <button
              onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)}
              className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Popup */}
            {isNotifMenuOpen && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white border border-gray-200 rounded-[28px] shadow-xl p-4 z-50 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-bold text-slate-900">Canlı Bildirimler</span>
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-[11px] font-semibold text-gray-400 hover:text-blue-600 transition cursor-pointer"
                    >
                      Temizle
                    </button>
                  )}
                </div>

                <div className="mt-3 max-h-72 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 text-gray-400 text-xs font-medium">
                      Henüz bildirim bulunmuyor.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationAsRead(n.id);
                          if (n.listingId) {
                            onSelectListing(n.listingId);
                            setIsNotifMenuOpen(false);
                          }
                        }}
                        className={`p-3 rounded-2xl border text-xs cursor-pointer transition ${
                          n.type === 'antisnipe'
                            ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                            : n.type === 'won'
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                            : n.type === 'outbid'
                            ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                            : 'bg-gray-50 border-gray-200 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold mb-1">
                          <span className="flex items-center gap-1.5">
                            {n.type === 'antisnipe' && <Zap className="w-3.5 h-3.5 text-amber-600" />}
                            {n.type === 'won' && <Award className="w-3.5 h-3.5 text-emerald-600" />}
                            {n.title}
                          </span>
                          <span className="text-[10px] text-gray-400 font-normal">
                            {new Date(n.timestamp).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-gray-600">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Account Switcher Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 py-1.5 pl-2 pr-3 rounded-2xl transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200 text-xs">
                {currentUser.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-none truncate max-w-[100px]">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-blue-600 font-mono font-bold mt-0.5 leading-none">
                  {currentUser.balance.toLocaleString('tr-TR')} ₺
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* Switch user popup */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-3 w-72 bg-white border border-gray-200 rounded-[28px] shadow-xl p-4 z-50 animate-fade-in">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                  Kullanıcı Değiştir
                </div>
                <p className="text-[11px] text-gray-500 mb-3">
                  Ali, Veli veya Ayşe olarak geçiş yapıp canlı karşı teklifleri ve anti-snipe korumasını test edebilirsiniz.
                </p>

                <div className="space-y-1.5">
                  {allUsers.map((u) => {
                    const isSelected = u.id === currentUser.id;
                    return (
                      <button
                        key={u.id}
                        onClick={() => {
                          setCurrentUser(u);
                          setIsUserMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border border-blue-200 text-blue-700 font-bold'
                            : 'hover:bg-gray-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px] border border-blue-200 shrink-0">
                            {u.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .substring(0, 2)}
                          </div>
                          <div className="text-left truncate">
                            <p className="truncate font-semibold text-slate-900">{u.name}</p>
                            <p className="text-[10px] text-gray-400 font-mono">
                              {u.balance.toLocaleString('tr-TR')} ₺
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* New Listing Button */}
          <button
            onClick={onOpenCreate}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm shadow-blue-200 hover:shadow-md hover:shadow-blue-200 transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Müzayede Başlat</span>
            <span className="sm:hidden">İlan</span>
          </button>

        </div>

      </div>
    </header>
  );
};
