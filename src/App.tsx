import React, { useState, useMemo } from 'react';
import { AuctionProvider, useAuction } from './context/AuctionContext';
import { AuctionCategory, Listing } from './types';
import { Navbar } from './components/Navbar';
import { AuctionCard } from './components/AuctionCard';
import { AuctionDetailModal } from './components/AuctionDetailModal';
import { CreateListingModal } from './components/CreateListingModal';
import { DemoPaymentModal } from './components/DemoPaymentModal';
import { AdminPanel } from './components/AdminPanel';
import { AntiSnipeLiveBanner } from './components/AntiSnipeLiveBanner';
import { AuctionTimer } from './components/AuctionTimer';
import { BidPanel } from './components/BidPanel';
import {
  Gavel,
  Zap,
  TrendingUp,
  ShieldCheck,
  Award,
  Sparkles,
  SlidersHorizontal,
  Flame,
  Clock,
  CheckCircle2,
  HelpCircle,
  Radio,
  Layers,
  ArrowRight,
  CreditCard,
} from 'lucide-react';

const CATEGORIES: AuctionCategory[] = [
  'Tümü',
  'Saat & Mücevher',
  'Klasik Otomobil',
  'Sanat & Antika',
  'Teknoloji & Koleksiyon',
  'Lüks Gayrimenkul',
];

function MainApp() {
  const { listings, currentUser } = useAuction();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AuctionCategory>('Tümü');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'ending_soon' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'ending_soon' | 'bids_desc' | 'price_desc' | 'price_asc' | 'newest'>('ending_soon');

  // Modals state
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [paymentListing, setPaymentListing] = useState<Listing | null>(null);

  // Spot item for the Hero Live Spotlight (item ending in nearest future that is active)
  const spotlightItem = useMemo(() => {
    const activeItems = listings.filter((i) => i.status === 'active' && i.endTime > Date.now());
    if (activeItems.length === 0) return listings[0];
    return [...activeItems].sort((a, b) => a.endTime - b.endTime)[0];
  }, [listings]);

  // Filtered and sorted listings
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesDesc = item.description.toLowerCase().includes(q);
          const matchesCat = item.category.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc && !matchesCat) return false;
        }

        // Category
        if (selectedCategory !== 'Tümü' && item.category !== selectedCategory) {
          return false;
        }

        // Status filter
        const isClosed = item.status !== 'active' || Date.now() >= item.endTime;
        const timeLeftMs = item.endTime - Date.now();

        if (statusFilter === 'active' && isClosed) return false;
        if (statusFilter === 'completed' && !isClosed) return false;
        if (statusFilter === 'ending_soon') {
          if (isClosed || timeLeftMs > 10 * 60 * 1000) return false; // Ending in < 10 mins
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'ending_soon') {
          const aActive = a.status === 'active' && a.endTime > Date.now();
          const bActive = b.status === 'active' && b.endTime > Date.now();
          if (aActive && !bActive) return -1;
          if (!aActive && bActive) return 1;
          return a.endTime - b.endTime;
        }
        if (sortBy === 'bids_desc') {
          return b.bidCount - a.bidCount;
        }
        if (sortBy === 'price_desc') {
          return b.currentPrice - a.currentPrice;
        }
        if (sortBy === 'price_asc') {
          return a.currentPrice - b.currentPrice;
        }
        if (sortBy === 'newest') {
          return b.startTime - a.startTime;
        }
        return 0;
      });
  }, [listings, searchQuery, selectedCategory, statusFilter, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white">
      
      {/* Dynamic Anti-Snipe global alert */}
      <AntiSnipeLiveBanner onSelectListing={(id) => setSelectedListingId(id)} />

      {/* Navbar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCreate={() => setIsCreateOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onSelectListing={(id) => setSelectedListingId(id)}
      />

      {/* Hero Section with Live Spotlight Auction */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-white pt-8 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top Banner Tag */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 px-3.5 py-1.5 rounded-full text-xs text-blue-700 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-Time Canlı Müzayede & Anti-Snipe Koruması</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Ekspertiz Onaylı Koleksiyonlar & Güvenli Teslimat</span>
            </div>
          </div>

          {/* Spotlight Hero Grid */}
          {spotlightItem && (
            <div className="bg-gray-50 border border-gray-200 rounded-[32px] p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left Media Column (6 cols) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-gray-200 h-64 sm:h-80 group shadow-sm">
                    <img
                      src={spotlightItem.images[0]}
                      alt={spotlightItem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

                    {/* Live Indicator */}
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="bg-emerald-500 text-slate-950 text-xs font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
                        <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
                        Günün Öne Çıkan Canlı Müzayedesi
                      </span>
                    </div>

                    {/* Category */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs">
                      <span className="bg-white/95 backdrop-blur-md text-slate-900 font-bold px-3 py-1 rounded-xl shadow-xs border border-gray-200">
                        {spotlightItem.category}
                      </span>
                      <span className="bg-white/95 backdrop-blur-md text-gray-700 font-semibold px-3 py-1 rounded-xl shadow-xs border border-gray-200">
                        {spotlightItem.location || 'İstanbul'}
                      </span>
                    </div>
                  </div>

                  {/* Highlights Bar */}
                  <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                    <div className="bg-white border border-gray-200/80 p-3 rounded-2xl shadow-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold tracking-wider">Toplam Teklif</span>
                      <span className="font-extrabold text-slate-900 text-sm mt-0.5 block">{spotlightItem.bidCount} Adet</span>
                    </div>
                    <div className="bg-white border border-gray-200/80 p-3 rounded-2xl shadow-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold tracking-wider">Min. Artış</span>
                      <span className="font-extrabold text-blue-600 text-sm mt-0.5 block">+{spotlightItem.minIncrement.toLocaleString('tr-TR')} TL</span>
                    </div>
                    <div className="bg-white border border-gray-200/80 p-3 rounded-2xl shadow-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold tracking-wider">Anti-Snipe</span>
                      <span className="font-extrabold text-emerald-600 text-sm mt-0.5 block">Devrede</span>
                    </div>
                  </div>
                </div>

                {/* Right Interactive Bid Column (6 cols) */}
                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <h2
                      onClick={() => setSelectedListingId(spotlightItem.id)}
                      className="text-2xl sm:text-3xl font-black text-slate-900 hover:text-blue-600 transition cursor-pointer leading-tight"
                    >
                      {spotlightItem.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {spotlightItem.description}
                    </p>
                  </div>

                  {/* Countdown Timer */}
                  <AuctionTimer endTime={spotlightItem.endTime} status={spotlightItem.status} />

                  {/* Live Bid Panel */}
                  <BidPanel
                    item={spotlightItem}
                    onBidSuccess={() => {
                      // Handled reactively
                    }}
                  />

                  {/* Room Entry button */}
                  <div className="text-right">
                    <button
                      onClick={() => setSelectedListingId(spotlightItem.id)}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Müzayede Odasını & Canlı Geçmişi Aç</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </section>

      {/* Main Catalog & Filter Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        
        {/* Category Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 custom-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                  : 'bg-white text-gray-600 hover:text-slate-900 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filter & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-gray-200 p-4 rounded-3xl shadow-xs mb-8">
          
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'text-gray-500 hover:text-slate-900 hover:bg-gray-100'
              }`}
            >
              Tüm Müzayedeler ({listings.length})
            </button>

            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'text-gray-500 hover:text-slate-900 hover:bg-gray-100'
              }`}
            >
              <Radio className="w-3 h-3 text-emerald-600" />
              <span>Canlı & Aktif</span>
            </button>

            <button
              onClick={() => setStatusFilter('ending_soon')}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'ending_soon'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'text-gray-500 hover:text-slate-900 hover:bg-gray-100'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Son Dakikalar (&lt;10 Dk)</span>
            </button>

            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'completed'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'text-gray-500 hover:text-slate-900 hover:bg-gray-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-rose-500" />
              <span>Tamamlananlar / Ödeme Demo</span>
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 text-xs text-gray-500 ml-auto">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
            <span>Sırala:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-gray-50 border border-gray-200 text-slate-900 rounded-xl px-2.5 py-1.5 outline-none text-xs font-semibold cursor-pointer focus:border-blue-600"
            >
              <option value="ending_soon">Bitiş Süresi (En Yakın)</option>
              <option value="bids_desc">En Çok Teklif Alan</option>
              <option value="price_desc">Fiyat (En Yüksek)</option>
              <option value="price_asc">Fiyat (En Düşük)</option>
              <option value="newest">En Yeni İlanlar</option>
            </select>
          </div>

        </div>

        {/* Listings Grid */}
        {filteredListings.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-3xl shadow-xs">
            <Gavel className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">Aradığınız kriterde müzayede bulunamadı</h3>
            <p className="text-gray-500 text-xs mt-1">
              Farklı bir arama terimi veya kategori seçmeyi deneyin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((item) => (
              <AuctionCard
                key={item.id}
                listing={item}
                onSelect={(selected) => setSelectedListingId(selected.id)}
                onPay={(selected) => setPaymentListing(selected)}
              />
            ))}
          </div>
        )}

        {/* How Anti-Snipe & Real-Time Engine Works Feature Cards */}
        <section className="mt-16 pt-12 border-t border-gray-200">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-blue-600 text-xs font-bold uppercase tracking-wider">
              BidMaster Müzayede Protokolü
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Nasıl Çalışır & Anti-Snipe Koruması
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-2">
              Son saniye botlarını engelleyen, gerçek zamanlı açık ve adil teklif mimarisi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 p-6 rounded-[28px] shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">⚡ Anti-Snipe (+2 Dk Uzatma)</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Müzayedenin bitimine 2 dakikadan az süre kaldığında herhangi bir kullanıcı teklif verirse, bitiş süresi otomatik olarak 2 dakika uzatılır. Bu sayede tüm koleksiyonerler son karşı teklifi verecek zamana sahip olur.
              </p>
            </div>

            <div className="bg-white border border-gray-200 p-6 rounded-[28px] shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-4">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">📡 Anlık Socket & Senkronizasyon</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Fiyat güncellemeleri, lider değişiklikleri ve teklif akışları sayfa yenilenmeden anında tüm pencerelere ve bağlı kullanıcılara yansır.
              </p>
            </div>

            <div className="bg-white border border-gray-200 p-6 rounded-[28px] shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">💳 Demo Güvenli Ödeme</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Müzayede kapandığında en yüksek teklifi veren lider kullanıcı, sanal ödeme ekranı ile işlemi simüle edebilir, faturasını görüntüleyebilir ve kargo durumunu takip edebilir.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-10 mt-16 text-gray-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xs">
              BM
            </div>
            <span className="font-bold text-slate-900">BidMaster</span>
            <span>— Canlı Açık Artırma & Müzayede Sistemi</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-gray-500 text-[11px]">
            <span>Anti-Snipe Koruma: Aktif</span>
            <span>•</span>
            <span>JWT & MongoDB Entegrasyonu</span>
            <span>•</span>
            <span>Yerel Multer Depolama</span>
            <span>•</span>
            <span>Demo Ödeme Simülasyonu</span>
          </div>
        </div>
      </footer>

      {/* Live Auction Detail Room Modal */}
      {selectedListingId && (
        <AuctionDetailModal
          listingId={selectedListingId}
          onClose={() => setSelectedListingId(null)}
          onOpenPayment={(listing) => {
            setSelectedListingId(null);
            setPaymentListing(listing);
          }}
        />
      )}

      {/* Create New Listing Modal */}
      {isCreateOpen && (
        <CreateListingModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={(newListing) => {
            setIsCreateOpen(false);
            setSelectedListingId(newListing.id);
          }}
        />
      )}

      {/* Admin Panel Modal */}
      {isAdminOpen && (
        <AdminPanel
          onClose={() => setIsAdminOpen(false)}
          onOpenListing={(id) => {
            setIsAdminOpen(false);
            setSelectedListingId(id);
          }}
        />
      )}

      {/* Demo Payment Modal */}
      {paymentListing && (
        <DemoPaymentModal
          listing={paymentListing}
          onClose={() => setPaymentListing(null)}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuctionProvider>
      <MainApp />
    </AuctionProvider>
  );
}
