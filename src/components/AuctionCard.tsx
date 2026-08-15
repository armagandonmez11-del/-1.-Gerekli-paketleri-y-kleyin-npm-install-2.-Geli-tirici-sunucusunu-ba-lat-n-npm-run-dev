import React from 'react';
import { Listing } from '../types';
import { useAuction } from '../context/AuctionContext';
import { AuctionTimer } from './AuctionTimer';
import { Gavel, MapPin, Zap, Award, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AuctionCardProps {
  listing: Listing;
  onSelect: (listing: Listing) => void;
  onPay?: (listing: Listing) => void;
}

export const AuctionCard: React.FC<AuctionCardProps> = ({ listing, onSelect, onPay }) => {
  const { currentUser } = useAuction();
  const isClosed = listing.status !== 'active' || Date.now() >= listing.endTime;
  const isWinner = isClosed && listing.lastBidderId === currentUser.id;
  const isLeading = !isClosed && listing.lastBidderId === currentUser.id;

  return (
    <div
      onClick={() => onSelect(listing)}
      className="group bg-white border border-gray-200 hover:border-blue-400 rounded-[28px] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1 relative"
    >
      {/* Anti-snipe marker */}
      {listing.antiSnipeCount > 0 && !isClosed && (
        <div className="absolute top-3 right-3 z-20 bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 animate-pulse">
          <Zap className="w-3 h-3 fill-current" />
          <span>Anti-Snipe +{listing.antiSnipeCount * 2} Dk</span>
        </div>
      )}

      {/* Image thumbnail */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        <img
          src={listing.images[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          <span className="bg-white/95 backdrop-blur-md border border-gray-200/80 text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
            {listing.category}
          </span>
          {listing.status === 'active' && !isClosed ? (
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Canlı
            </span>
          ) : (
            <span className="bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
              Tamamlandı
            </span>
          )}
        </div>

        {/* Countdown overlay at bottom of image */}
        <div className="absolute bottom-2.5 left-3 right-3 z-10">
          <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
            <AuctionTimer endTime={listing.endTime} status={listing.status} compact />
            <span className="text-[11px] text-gray-500 font-semibold">
              {listing.bidCount} Teklif
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Seller */}
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
            <span className="flex items-center gap-1 truncate max-w-[160px] font-medium text-gray-500">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              {listing.location || 'İstanbul'}
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              Satıcı: {listing.sellerName?.split(' ')[0]}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
            {listing.title}
          </h3>

          <p className="text-xs text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">
            {listing.description}
          </p>
        </div>

        {/* Price & Bid Details */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                {isClosed ? 'Kapanış Fiyatı' : 'Güncel Teklif'}
              </p>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {listing.currentPrice.toLocaleString('tr-TR')}
                </span>
                <span className="text-xs font-bold text-gray-400">TL</span>
              </div>
            </div>

            {/* Leading bidder pill */}
            <div className="text-right">
              <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Lider</span>
              <div className="flex items-center gap-1.5 justify-end mt-0.5">
                {listing.lastBidderAvatar && (
                  <img
                    src={listing.lastBidderAvatar}
                    alt=""
                    className="w-4 h-4 rounded-full object-cover border border-gray-200"
                  />
                )}
                <span
                  className={`text-xs font-bold truncate max-w-[100px] ${
                    isLeading ? 'text-emerald-600 font-extrabold' : 'text-slate-700'
                  }`}
                >
                  {isLeading ? 'Siz' : listing.lastBidderName?.split(' ')[0] || 'Başlangıç'}
                </span>
              </div>
            </div>
          </div>

          {/* Winner CTA or Action Button */}
          <div className="mt-4">
            {isWinner ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onPay) onPay(listing);
                  else onSelect(listing);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-200 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>{listing.isPaid ? 'Ödeme Tamamlandı' : 'Tebrikler! Şimdi Öde'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="w-full bg-blue-50 group-hover:bg-blue-600 group-hover:text-white text-blue-700 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 border border-blue-100 group-hover:border-blue-600 cursor-pointer shadow-xs"
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>{isClosed ? 'Sonuçları İncele' : 'Teklif Ver & Katıl'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
