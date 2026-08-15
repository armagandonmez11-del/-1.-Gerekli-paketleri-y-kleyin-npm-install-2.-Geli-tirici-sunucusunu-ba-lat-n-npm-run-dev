import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface AuctionTimerProps {
  endTime: number;
  status: 'active' | 'completed' | 'cancelled';
  compact?: boolean;
}

export const AuctionTimer: React.FC<AuctionTimerProps> = ({ endTime, status, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
    isUrgent: boolean; // < 2 mins (Anti-Snipe zone)
    isExpired: boolean;
  }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalMs: 0,
    isUrgent: false,
    isExpired: status === 'completed',
  });

  useEffect(() => {
    const calculateTime = () => {
      if (status !== 'active') {
        setTimeLeft({
          hours: 0,
          minutes: 0,
          seconds: 0,
          totalMs: 0,
          isUrgent: false,
          isExpired: true,
        });
        return;
      }

      const diff = endTime - Date.now();
      if (diff <= 0) {
        setTimeLeft({
          hours: 0,
          minutes: 0,
          seconds: 0,
          totalMs: 0,
          isUrgent: false,
          isExpired: true,
        });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({
        hours,
        minutes,
        seconds,
        totalMs: diff,
        isUrgent: diff < 120000, // less than 2 minutes
        isExpired: false,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [endTime, status]);

  if (timeLeft.isExpired) {
    return (
      <div className={`inline-flex items-center gap-1.5 font-bold ${compact ? 'text-xs text-rose-600' : 'text-sm text-rose-700 bg-rose-50 px-4 py-2 rounded-2xl border border-rose-200'}`}>
        <CheckCircle2 className="w-4 h-4 text-rose-600" />
        <span>Müzayede Kapandı</span>
      </div>
    );
  }

  const formatNum = (n: number) => String(n).padStart(2, '0');

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold ${timeLeft.isUrgent ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
        {timeLeft.isUrgent ? <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> : <Clock className="w-3.5 h-3.5 text-gray-400" />}
        <span className="tabular-nums">
          {timeLeft.hours > 0 ? `${formatNum(timeLeft.hours)}:` : ''}
          {formatNum(timeLeft.minutes)}:{formatNum(timeLeft.seconds)}
        </span>
        {timeLeft.isUrgent && (
          <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full font-sans font-bold">
            Anti-Snipe
          </span>
        )}
      </div>
    );
  }

  if (timeLeft.isUrgent) {
    return (
      <div className="bg-red-600 rounded-[28px] p-5 sm:p-6 text-center text-white shadow-lg shadow-red-200 animate-pulse-glow">
        <div className="flex items-center justify-center gap-2 mb-1">
          <AlertTriangle className="w-4 h-4 text-red-200 animate-bounce" />
          <p className="text-red-100 text-xs font-bold uppercase tracking-[0.2em]">
            Müzayede Kapanıyor • Anti-Snipe Devrede
          </p>
        </div>
        <p className="text-4xl sm:text-5xl font-black tabular-nums tracking-tighter">
          {timeLeft.hours > 0 ? `${formatNum(timeLeft.hours)}:` : ''}
          {formatNum(timeLeft.minutes)}:{formatNum(timeLeft.seconds)}
        </p>
        <p className="text-[11px] text-red-100 font-semibold mt-2">
          ⚡ Son 2 dakikadaki her teklif süreyi +2 dakika uzatır.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 rounded-[28px] p-5 sm:p-6 text-center text-white shadow-sm border border-slate-800">
      <div className="flex items-center justify-center gap-1.5 text-gray-300 text-xs uppercase font-bold tracking-[0.2em] mb-1">
        <Clock className="w-3.5 h-3.5 text-blue-400" />
        <span>Kalan Süre</span>
      </div>
      <p className="text-4xl sm:text-5xl font-black tabular-nums tracking-tighter text-white">
        {timeLeft.hours > 0 ? `${formatNum(timeLeft.hours)}:` : ''}
        {formatNum(timeLeft.minutes)}:{formatNum(timeLeft.seconds)}
      </p>
      <div className="flex justify-center gap-6 mt-2 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
        {timeLeft.hours > 0 && <span>Saat</span>}
        <span>Dakika</span>
        <span>Saniye</span>
      </div>
    </div>
  );
};
