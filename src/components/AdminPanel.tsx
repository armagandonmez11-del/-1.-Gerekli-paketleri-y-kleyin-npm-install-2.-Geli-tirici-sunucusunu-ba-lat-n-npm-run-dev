import React from 'react';
import { useAuction } from '../context/AuctionContext';
import {
  Shield,
  Clock,
  Zap,
  TrendingUp,
  RotateCcw,
  CheckCircle2,
  Trash2,
  Bot,
  Volume2,
  VolumeX,
  PlusCircle,
  X,
} from 'lucide-react';

interface AdminPanelProps {
  onClose: () => void;
  onOpenListing: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose, onOpenListing }) => {
  const {
    listings,
    currentUser,
    extendAuctionTime,
    forceEndAuction,
    deleteListing,
    resetAllData,
    botSimulationEnabled,
    setBotSimulationEnabled,
    soundEnabled,
    setSoundEnabled,
  } = useAuction();

  const totalVolume = listings.reduce((sum, item) => sum + item.currentPrice, 0);
  const activeCount = listings.filter((i) => i.status === 'active').length;
  const completedCount = listings.filter((i) => i.status === 'completed').length;
  const totalBids = listings.reduce((sum, item) => sum + item.bidCount, 0);
  const antiSnipeCount = listings.reduce((sum, item) => sum + (item.antiSnipeCount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-[32px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-slate-900 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
          <Shield className="w-4 h-4" />
          <span>BidMaster Yönetim Masası</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900">Sistem & Müzayede Denetim Paneli</h2>
        <p className="text-gray-500 text-xs mt-1 mb-6">
          Canlı müzayedeleri gerçek zamanlı denetleyin, süre müdahaleleri yapın ve simülasyon araçlarını yönetin.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl">
            <p className="text-gray-500 text-xs font-medium">Toplam İşlem Hacmi</p>
            <p className="text-lg font-black text-slate-900 font-mono mt-1">
              {totalVolume.toLocaleString('tr-TR')} TL
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl">
            <p className="text-gray-500 text-xs font-medium">Aktif Müzayedeler</p>
            <p className="text-lg font-black text-emerald-600 font-mono mt-1">
              {activeCount} Adet
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl">
            <p className="text-gray-500 text-xs font-medium">Toplam Teklifler</p>
            <p className="text-lg font-black text-blue-600 font-mono mt-1">
              {totalBids} Adet
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl">
            <p className="text-gray-500 text-xs font-medium">Anti-Snipe Tetikleme</p>
            <p className="text-lg font-black text-amber-600 font-mono mt-1">
              {antiSnipeCount} Kez
            </p>
          </div>
        </div>

        {/* Global Action Toggles */}
        <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setBotSimulationEnabled(!botSimulationEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                botSimulationEnabled
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Rakip Bot Simülasyonu: {botSimulationEnabled ? 'AÇIK' : 'KAPALI'}</span>
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-gray-400" />}
              <span>Ses Efektleri: {soundEnabled ? 'Açık' : 'Sessiz'}</span>
            </button>
          </div>

          <button
            onClick={() => {
              if (confirm('Tüm müzayede verileri başlangıç durumuna sıfırlansın mı?')) {
                resetAllData();
              }
            }}
            className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Veritabanını Sıfırla</span>
          </button>
        </div>

        {/* Auction Items List with Quick Mod Actions */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3">Müzayede Listesi & Hızlı Müdahale</h3>
          <div className="space-y-3">
            {listings.map((item) => {
              const isClosed = item.status !== 'active' || Date.now() >= item.endTime;
              const remainingSec = Math.max(0, Math.floor((item.endTime - Date.now()) / 1000));
              const mins = Math.floor(remainingSec / 60);
              const secs = remainingSec % 60;

              return (
                <div
                  key={item.id}
                  className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.images[0]}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            !isClosed
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {!isClosed ? `Canlı (${mins}d ${secs}s)` : 'Kapandı'}
                        </span>
                        <span className="text-xs text-slate-900 font-mono font-bold">
                          {item.currentPrice.toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                      <h4
                        onClick={() => onOpenListing(item.id)}
                        className="text-xs sm:text-sm font-bold text-slate-900 hover:text-blue-600 cursor-pointer truncate max-w-sm"
                      >
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-gray-500">
                        Lider: {item.lastBidderName || 'Yok'} • Teklif: {item.bidCount}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end sm:self-center">
                    {!isClosed ? (
                      <>
                        <button
                          onClick={() => extendAuctionTime(item.id, 120)}
                          title="Süreyi 2 dakika uzat (Anti-Snipe testi)"
                          className="bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5 text-amber-600" />
                          <span>+2 Dk</span>
                        </button>
                        <button
                          onClick={() => extendAuctionTime(item.id, 600)}
                          title="Süreyi 10 dakika uzat"
                          className="bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          +10 Dk
                        </button>
                        <button
                          onClick={() => forceEndAuction(item.id)}
                          title="Müzayedeyi şimdi sonlandır"
                          className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          Sonlandır
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => extendAuctionTime(item.id, 300)}
                        className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        Yeniden Başlat (+5 Dk)
                      </button>
                    )}

                    <button
                      onClick={() => deleteListing(item.id)}
                      className="text-gray-400 hover:text-rose-600 p-2 rounded-xl transition cursor-pointer"
                      title="İlanı Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
