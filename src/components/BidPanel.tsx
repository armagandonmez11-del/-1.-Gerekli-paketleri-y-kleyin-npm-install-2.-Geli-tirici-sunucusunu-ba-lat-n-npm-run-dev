import React, { useState } from 'react';
import { Listing } from '../types';
import { useAuction } from '../context/AuctionContext';
import { Gavel, TrendingUp, ShieldAlert, Zap, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

interface BidPanelProps {
  item: Listing;
  onBidSuccess?: () => void;
}

export const BidPanel: React.FC<BidPanelProps> = ({ item, onBidSuccess }) => {
  const { currentUser, placeBid } = useAuction();
  const [customBid, setCustomBid] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dynamic quick bids based on item value
  const getQuickBidIncrements = () => {
    if (item.currentPrice >= 1000000) {
      return [item.minIncrement, item.minIncrement * 2, item.minIncrement * 5];
    } else if (item.currentPrice >= 100000) {
      return [item.minIncrement, item.minIncrement * 2, item.minIncrement * 4];
    } else {
      return [100, 500, 1000];
    }
  };

  const quickBids = getQuickBidIncrements();
  const isSeller = currentUser.id === item.sellerId;
  const isLeader = currentUser.id === item.lastBidderId;
  const isClosed = item.status !== 'active' || Date.now() >= item.endTime;

  const handlePlaceBid = (amount: number) => {
    if (isClosed) {
      setFeedback({ type: 'error', message: 'Bu müzayede kapanmıştır.' });
      return;
    }
    if (isSeller) {
      setFeedback({ type: 'error', message: 'Kendi ilanınıza teklif veremezsiniz!' });
      return;
    }

    setIsSubmitting(true);
    const result = placeBid(item.id, amount);

    if (result.success) {
      setFeedback({
        type: result.antiSnipeTriggered ? 'warning' : 'success',
        message: result.message,
      });
      setCustomBid('');
      if (onBidSuccess) onBidSuccess();
    } else {
      setFeedback({ type: 'error', message: result.message });
    }

    setTimeout(() => {
      setIsSubmitting(false);
    }, 400);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customBid.replace(/[^0-9]/g, ''));
    if (!parsed || isNaN(parsed)) {
      setFeedback({ type: 'error', message: 'Lütfen geçerli bir teklif tutarı giriniz.' });
      return;
    }
    handlePlaceBid(parsed);
  };

  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-sm border border-gray-200 flex flex-col gap-6 sm:gap-7">
      
      {/* Header Price display */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-gray-400 text-xs uppercase font-bold tracking-[0.15em]">
            Mevcut En Yüksek Teklif
          </p>
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
            {item.bidCount} Teklif
          </span>
        </div>

        <div className="flex items-baseline gap-2 mt-2">
          <p className="text-5xl sm:text-6xl font-black text-slate-900 tracking-tighter tabular-nums">
            {item.currentPrice.toLocaleString('tr-TR')}
          </p>
          <p className="text-2xl font-bold text-slate-400">TL</p>
        </div>

        <div className="flex items-center gap-2 mt-3 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-xl w-fit">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <p className="text-xs text-emerald-700 font-bold">
            {item.lastBidderName ? `LİDER: ${item.lastBidderName} ${isLeader ? '(Siz)' : ''}` : 'Başlangıç Fiyatı'}
          </p>
        </div>
      </div>

      {/* Seller or Leader warning */}
      {isSeller && (
        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-amber-800">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Bu müzayedenin satıcısısınız. Kendi ilanınıza teklif veremezsiniz.</span>
        </div>
      )}

      {isLeader && !isSeller && !isClosed && (
        <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Şu anda en yüksek teklif sizin! Liderliği koruyorsunuz.</span>
        </div>
      )}

      {/* Anti-snipe reminder */}
      <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            <strong className="text-slate-900">Anti-Snipe Koruma:</strong> Son 2 dakikada gelen teklif +2 dk uzatır.
          </span>
        </div>
        {item.antiSnipeCount > 0 && (
          <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px] shrink-0 ml-2">
            {item.antiSnipeCount}x Uzatıldı
          </span>
        )}
      </div>

      {/* Quick Bids */}
      {!isClosed && !isSeller && (
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 mb-2">
              Hızlı Teklif Artırımı
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {quickBids.map((amount) => {
                const targetBid = item.currentPrice + amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handlePlaceBid(targetBid)}
                    className="bg-blue-50 text-blue-700 py-3.5 sm:py-4 rounded-2xl font-bold hover:bg-blue-600 hover:text-white transition-all border border-blue-100 active:scale-95 text-xs sm:text-sm flex flex-col items-center justify-center cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <span className="opacity-80 text-[11px] font-mono">
                      +{amount.toLocaleString('tr-TR')}
                    </span>
                    <span className="font-extrabold text-xs sm:text-sm font-mono mt-0.5">
                      {targetBid.toLocaleString('tr-TR')} TL
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Bid Input */}
          <form onSubmit={handleCustomSubmit} className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 block">
              Özel Teklif Tutarı
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  placeholder={`Min. ${(item.currentPrice + item.minIncrement).toLocaleString('tr-TR')} TL`}
                  value={customBid}
                  onChange={(e) => setCustomBid(e.target.value)}
                  min={item.currentPrice + item.minIncrement}
                  step={item.minIncrement}
                  disabled={isSubmitting}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 pl-4 pr-10 text-slate-900 font-mono text-sm placeholder:text-gray-400 outline-none transition"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">TL</span>
              </div>
              <button
                type="submit"
                disabled={isSubmitting || !customBid}
                className="bg-gray-100 hover:bg-gray-200 text-slate-900 px-5 rounded-2xl font-bold text-xs transition active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                Uygula
              </button>
            </div>
          </form>

          {/* Primary CTA button */}
          <div className="pt-2">
            <div className="flex justify-between items-center mb-3 px-1 text-xs font-bold text-slate-400">
              <span>Min. Artış: {item.minIncrement.toLocaleString('tr-TR')} TL</span>
              <span>Vergi & Güvence Dahil</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handlePlaceBid(item.currentPrice + item.minIncrement)}
              className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-lg sm:text-xl shadow-xl shadow-slate-200 hover:bg-blue-600 transition-all flex items-center justify-center gap-3 active:scale-95 cursor-pointer disabled:opacity-60"
            >
              <Gavel className="w-5 h-5" />
              <span>TEKLİF VER (+{item.minIncrement.toLocaleString('tr-TR')} TL)</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="text-center text-[10px] text-gray-400 mt-4 leading-relaxed px-4">
              Bu işlemle birlikte müzayede kurallarını ve ödeme yükümlülüğünü kabul etmektesiniz.
            </p>
          </div>
        </div>
      )}

      {isClosed && (
        <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl text-center">
          <p className="text-rose-700 font-bold text-base">Bu Müzayede Tamamlandı</p>
          <p className="text-gray-600 text-xs mt-1">
            Kazanan:{' '}
            <strong className="text-slate-900">{item.lastBidderName || 'Teklif Verilmedi'}</strong> (
            {item.currentPrice.toLocaleString('tr-TR')} TL)
          </p>
        </div>
      )}

      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-start gap-2 animate-fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : feedback.type === 'warning'
              ? 'bg-amber-50 text-amber-900 border border-amber-200'
              : 'bg-rose-50 text-rose-900 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
          ) : feedback.type === 'warning' ? (
            <Zap className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          )}
          <span className="leading-tight font-medium">{feedback.message}</span>
        </div>
      )}
    </div>
  );
};
