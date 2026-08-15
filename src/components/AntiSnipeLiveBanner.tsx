import React, { useEffect, useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import { Zap, Clock, ChevronRight, X } from 'lucide-react';

interface AntiSnipeLiveBannerProps {
  onSelectListing: (id: string) => void;
}

export const AntiSnipeLiveBanner: React.FC<AntiSnipeLiveBannerProps> = ({ onSelectListing }) => {
  const { activeAntiSnipeAlert } = useAuction();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (activeAntiSnipeAlert) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 10000); // Show for 10 seconds
      return () => clearTimeout(timer);
    }
  }, [activeAntiSnipeAlert]);

  if (!visible || !activeAntiSnipeAlert) return null;

  return (
    <div className="bg-amber-500 text-slate-950 px-4 py-3 shadow-md relative z-30 animate-pulse-glow border-b border-amber-600">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-bold">
        <div className="flex items-center gap-2.5">
          <span className="bg-slate-900 text-amber-400 p-1.5 rounded-xl shadow-xs">
            <Zap className="w-4 h-4 fill-current" />
          </span>
          <div>
            <span className="font-black uppercase tracking-wide">⚡ Anti-Snipe Devreye Girdi: </span>
            <span className="font-medium opacity-95">
              Son 2 dakikada gelen teklif nedeniyle "
              <strong className="font-bold underline">{activeAntiSnipeAlert.title.substring(0, 35)}...</strong>
              " süresi <span className="font-black">2 dakika uzatıldı!</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => onSelectListing(activeAntiSnipeAlert.listingId)}
            className="bg-slate-900 text-white hover:bg-blue-600 px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1 cursor-pointer shadow-xs"
          >
            <span>Müzayedeye Git</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setVisible(false)}
            className="p-1 text-slate-950/70 hover:text-slate-950 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
