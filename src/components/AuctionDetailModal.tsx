import React, { useState } from 'react';
import { Listing } from '../types';
import { useAuction } from '../context/AuctionContext';
import { AuctionTimer } from './AuctionTimer';
import { BidPanel } from './BidPanel';
import {
  X,
  MapPin,
  ShieldCheck,
  Zap,
  History,
  Award,
  CheckCircle2,
  Share2,
  Clock,
  Sparkles,
  UserCheck,
  ChevronRight,
  CreditCard,
} from 'lucide-react';

interface AuctionDetailModalProps {
  listingId: string;
  onClose: () => void;
  onOpenPayment: (listing: Listing) => void;
}

export const AuctionDetailModal: React.FC<AuctionDetailModalProps> = ({
  listingId,
  onClose,
  onOpenPayment,
}) => {
  const { listings, currentUser, allUsers, setCurrentUser } = useAuction();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const listing = listings.find((item) => item.id === listingId);

  if (!listing) return null;

  const isClosed = listing.status !== 'active' || Date.now() >= listing.endTime;
  const isWinner = isClosed && listing.lastBidderId === currentUser.id;
  const isSeller = currentUser.id === listing.sellerId;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-[32px] max-w-5xl w-full p-4 sm:p-8 shadow-2xl relative my-auto max-h-[92vh] flex flex-col overflow-hidden text-slate-900">
        
        {/* Header Controls */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1 rounded-full">
              {listing.category}
            </span>
            {listing.status === 'active' && !isClosed ? (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Canlı Müzayede Odası
              </span>
            ) : (
              <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-2.5 py-1 rounded-full">
                Müzayede Kapandı
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="text-gray-600 hover:text-slate-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Kopyalandı!' : 'Paylaş'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-slate-900 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Multi-User Quick Swapper in Modal Header for instant test */}
        <div className="bg-gray-50 border border-gray-200/80 px-4 py-2.5 rounded-2xl my-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Aktif Kullanıcı: <strong className="text-slate-900 font-bold">{currentUser.name}</strong>
              <span className="text-gray-400 ml-1">({currentUser.balance.toLocaleString('tr-TR')} TL)</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-gray-400 mr-1 hidden sm:inline">Hızlıca Değiştir:</span>
            {allUsers.slice(0, 4).map((u) => (
              <button
                key={u.id}
                onClick={() => setCurrentUser(u)}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                  u.id === currentUser.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {u.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto pr-1 space-y-6 flex-1 custom-scrollbar">
          
          {/* Winner Banner if closed */}
          {isClosed && (
            <div className="bg-gradient-to-r from-amber-50 via-emerald-50 to-amber-50 border border-emerald-200 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-black text-slate-900">Müzayede Sonuçlandı!</h4>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Kazanan Teklif: <strong className="text-slate-900 font-mono">{listing.currentPrice.toLocaleString('tr-TR')} TL</strong> — Sahibi:{' '}
                    <strong className="text-slate-900">{listing.lastBidderName || 'Belirtilmedi'}</strong>
                  </p>
                </div>
              </div>

              {isWinner && (
                <div>
                  {listing.isPaid ? (
                    <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Ödeme Yapıldı & Kargoya Verildi</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => onOpenPayment(listing)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm shadow-emerald-200 flex items-center gap-2 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Demo Ödemeyi Tamamla</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Main Grid: Left Gallery + Info / Right BidPanel + History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Main Image */}
              <div className="relative rounded-3xl overflow-hidden bg-slate-100 border border-gray-200 h-72 sm:h-96 shadow-sm">
                <img
                  src={listing.images[selectedImageIndex] || listing.images[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent pointer-events-none" />
                
                {/* Location overlay */}
                <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs text-slate-900 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-gray-200 font-medium shadow-xs">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span>{listing.location || 'İstanbul, Türkiye'}</span>
                </div>
              </div>

              {/* Thumbnails */}
              {listing.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                        selectedImageIndex === idx ? 'border-blue-600 scale-95 shadow-xs' : 'border-gray-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Title & Description */}
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {listing.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-2 pb-3 border-b border-gray-100">
                  <span>Tahmini Değer: <strong className="text-slate-900 font-mono">{listing.estimatedValue || 'Bilinmiyor'}</strong></span>
                  <span>•</span>
                  <span>Başlangıç: <strong className="text-slate-900 font-mono">{listing.startPrice.toLocaleString('tr-TR')} TL</strong></span>
                  <span>•</span>
                  <span>Min Artış: <strong className="text-blue-600 font-mono">+{listing.minIncrement.toLocaleString('tr-TR')} TL</strong></span>
                </div>

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  {listing.description}
                </p>
              </div>

              {/* Features table */}
              {listing.features && listing.features.length > 0 && (
                <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Ekspertiz ve Özellikler
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {listing.features.map((feat, i) => (
                      <div key={i} className="flex justify-between border-b border-gray-200/50 pb-1.5">
                        <span className="text-gray-500">{feat.label}:</span>
                        <span className="font-semibold text-slate-900 text-right">{feat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seller Trust Box */}
              <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-700">
                    {listing.sellerName?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900 flex items-center gap-1">
                      {listing.sellerName}
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </h5>
                    <p className="text-[11px] text-gray-500">Doğrulanmış Müzayede Satıcısı ★ {listing.sellerRating || 5.0}</p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl font-semibold shadow-xs">
                    Güvenli Ekspertiz
                  </span>
                </div>
              </div>

            </div>

            {/* Right Column (5 cols): Timer, BidPanel, Live History */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Auction Timer Box */}
              <AuctionTimer endTime={listing.endTime} status={listing.status} />

              {/* Anti-Snipe Explainer Badge */}
              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-amber-950">Anti-Snipe Koruma:</strong> Son 2 dakika içinde teklif verilirse, adil rekabeti korumak için bitiş süresi otomatik <strong>+2 dakika uzatılır</strong>.
                </p>
              </div>

              {/* Interactive Bid Panel */}
              <BidPanel item={listing} />

              {/* Live Bid History Timeline */}
              <div className="bg-white border border-gray-200 rounded-[28px] p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-blue-600" />
                    Canlı Teklif Akışı
                  </h4>
                  <span className="text-xs text-gray-500 font-mono">
                    {listing.bids.length} İşlem
                  </span>
                </div>

                {listing.bids.length === 0 ? (
                  <div className="text-center py-6 text-gray-400 text-xs">
                    Henüz teklif verilmedi. İlk teklifi siz verin!
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                    {listing.bids.map((bid, index) => {
                      const isLatest = index === 0;
                      const isMyBid = bid.bidderId === currentUser.id;

                      return (
                        <div
                          key={bid.id || index}
                          className={`p-3 rounded-2xl border text-xs flex items-center justify-between transition-all ${
                            isLatest
                              ? 'bg-blue-50 border-blue-200 shadow-xs'
                              : 'bg-gray-50 border-gray-100 text-gray-500'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {bid.bidderAvatar ? (
                              <img
                                src={bid.bidderAvatar}
                                alt=""
                                className="w-6 h-6 rounded-full object-cover shrink-0 border border-gray-200"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center font-bold text-[10px] text-blue-700 shrink-0">
                                {bid.bidderName.charAt(0)}
                              </div>
                            )}

                            <div className="truncate">
                              <p className="font-bold text-slate-900 truncate">
                                {bid.bidderName} {isMyBid && '(Siz)'}
                              </p>
                              <p className="text-[10px] text-gray-400">
                                {new Date(bid.createdAt).toLocaleTimeString('tr-TR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono font-black text-slate-900 text-sm">
                              {bid.amount.toLocaleString('tr-TR')} TL
                            </span>
                            {bid.isAntiSnipeTriggered && (
                              <span className="block text-[9px] font-bold text-amber-600 uppercase">
                                ⚡ +2 Dk Uzatma
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
