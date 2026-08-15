import React, { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import { AuctionCategory, Listing } from '../types';
import { X, Upload, Plus, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';

interface CreateListingModalProps {
  onClose: () => void;
  onCreated: (listing: Listing) => void;
}

const CATEGORIES: AuctionCategory[] = [
  'Saat & Mücevher',
  'Klasik Otomobil',
  'Sanat & Antika',
  'Teknoloji & Koleksiyon',
  'Lüks Gayrimenkul',
  'Nadir İçecek & Gurme',
];

const PRESET_IMAGES = [
  { label: 'Vintage Saat', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Klasik Araba', url: 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Yağlı Boya Tablo', url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Retro Teknoloji', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Lüks Villa', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Mücevher & Elmas', url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80' },
];

export const CreateListingModal: React.FC<CreateListingModalProps> = ({ onClose, onCreated }) => {
  const { createListing } = useAuction();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AuctionCategory>('Saat & Mücevher');
  const [startPrice, setStartPrice] = useState<string>('50000');
  const [minIncrement, setMinIncrement] = useState<string>('2500');
  const [durationMinutes, setDurationMinutes] = useState<number>(10); // Default 10 minutes for fast live testing
  const [location, setLocation] = useState('İstanbul, Nişantaşı');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Lütfen bir müzayede başlığı girin.');
      return;
    }
    const numStart = Number(startPrice);
    if (!numStart || numStart <= 0) {
      setError('Lütfen geçerli bir başlangıç fiyatı girin.');
      return;
    }
    const numInc = Number(minIncrement) || Math.max(500, Math.floor(numStart * 0.05));

    const newListing = createListing({
      title,
      description: description || 'Detaylı ekspertiz raporu mevcuttur.',
      category,
      startPrice: numStart,
      minIncrement: numInc,
      images: [imageUrl],
      location,
      endTime: durationMinutes * 60 * 1000,
      features: [
        { label: 'Kategori', value: category },
        { label: 'Kondisyon', value: 'Ekspertiz Onaylı A+' },
        { label: 'Teslimat', value: 'Sigortalı Zırhlı Kargo' },
      ],
    });

    onCreated(newListing);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-[32px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-slate-900 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-blue-600 text-xs uppercase font-bold tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Yeni Müzayede Başlat</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900">İlan Oluştur & Satışa Çıkar</h2>
        <p className="text-gray-500 text-xs mt-1 mb-6">
          Koleksiyon veya değerli ürününüzü canlı açık artırmaya sunun. Anti-snipe koruması otomatik uygulanır.
        </p>

        {error && (
          <div className="mb-4 bg-rose-50 border border-rose-200 p-3 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="text-xs text-slate-700 font-bold block mb-1.5">Müzayede Başlığı *</label>
            <input
              type="text"
              placeholder="Örn: 1985 OMEGA Speedmaster Professional Moonwatch"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm text-slate-900 outline-none transition"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-700 font-bold block mb-1.5">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AuctionCategory)}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm text-slate-900 outline-none cursor-pointer transition"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-700 font-bold block mb-1.5">Lokasyon / Şehir</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm text-slate-900 outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-700 font-bold block mb-1.5">Başlangıç Fiyatı (TL) *</label>
              <input
                type="number"
                value={startPrice}
                onChange={(e) => setStartPrice(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm font-mono text-slate-900 outline-none transition"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-700 font-bold block mb-1.5">Min. Artış Tutarı (TL)</label>
              <input
                type="number"
                value={minIncrement}
                onChange={(e) => setMinIncrement(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm font-mono text-slate-900 outline-none transition"
              />
            </div>

            <div>
              <label className="text-xs text-slate-700 font-bold block mb-1.5">Müzayede Süresi</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm text-slate-900 outline-none cursor-pointer transition"
              >
                <option value={2}>⚡ 2 Dakika (Hızlı Test / Anti-Snipe)</option>
                <option value={10}>10 Dakika</option>
                <option value={60}>1 Saat</option>
                <option value={1440}>24 Saat (1 Gün)</option>
                <option value={4320}>3 Gün</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-700 font-bold block mb-1.5">Açıklama & Detaylar</label>
            <textarea
              rows={3}
              placeholder="Ürünün kondisyonu, sertifikası, orijinallik ve tarihçesi..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-2xl py-3 px-4 text-sm text-slate-900 outline-none resize-none transition"
            />
          </div>

          {/* Photo upload / preset selector */}
          <div>
            <label className="text-xs text-slate-700 font-bold block mb-1.5">Ürün Görseli</label>
            
            {/* Presets */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
              {PRESET_IMAGES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`text-xs px-3 py-1.5 rounded-xl border shrink-0 transition cursor-pointer font-medium ${
                    imageUrl === preset.url
                      ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-slate-900 hover:bg-gray-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 bg-gray-50 border border-gray-200 p-4 rounded-2xl">
              <img
                src={imageUrl}
                alt="Önizleme"
                className="w-20 h-20 rounded-xl object-cover border border-gray-200 shrink-0"
              />
              <div className="flex-1 w-full space-y-2">
                <input
                  type="url"
                  placeholder="Görsel URL'si yapıştırın..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-slate-900 outline-none focus:border-blue-600"
                />
                <label className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Veya cihazdan dosya seçin</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-blue-600 text-white py-4 rounded-3xl font-black text-lg shadow-xl shadow-slate-200 transition-all active:scale-[0.98] cursor-pointer"
            >
              Müzayedeyi Başlat & Yayına Al
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
