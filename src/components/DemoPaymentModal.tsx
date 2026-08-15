import React, { useState } from 'react';
import { Listing } from '../types';
import { useAuction } from '../context/AuctionContext';
import { X, CreditCard, ShieldCheck, CheckCircle2, FileText, Truck, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DemoPaymentModalProps {
  listing: Listing;
  onClose: () => void;
}

export const DemoPaymentModal: React.FC<DemoPaymentModalProps> = ({ listing, onClose }) => {
  const { currentUser, processDemoPayment } = useAuction();
  const [cardNumber, setCardNumber] = useState('5421 8890 1234 5678');
  const [cardHolder, setCardHolder] = useState(currentUser.name);
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('342');
  const [address, setAddress] = useState('Bağdat Caddesi No: 142/8, Kadıköy, İstanbul');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(listing.isPaid || false);
  const [receiptId, setReceiptId] = useState(listing.paymentDetails?.transactionId || '');

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const ok = processDemoPayment(listing.id, {
        cardNumber,
        address,
      });

      setIsProcessing(false);
      if (ok) {
        setIsCompleted(true);
        setReceiptId('TXN-' + Math.random().toString(36).substring(2, 9).toUpperCase());
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-[32px] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-slate-900 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Demo Disclaimer Badge */}
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-2xl mb-6 text-xs font-bold flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 shrink-0 text-amber-600" />
          <span>⚠️ DEMO ÖDEME SİSTEMİ - Test amaçlıdır, gerçek kredi kartı veya para transferi yapılmamaktadır.</span>
        </div>

        {!isCompleted ? (
          <div>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-black text-slate-900">Müzayede Ödemesi</h2>
              <p className="text-gray-500 text-xs mt-1">
                Kazandığınız ürün için simüle edilmiş güvenli ödeme ve teslimat adımı.
              </p>
            </div>

            {/* Item summary */}
            <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-2xl mb-6 flex items-center gap-4">
              <img
                src={listing.images[0]}
                alt={listing.title}
                className="w-16 h-16 rounded-xl object-cover border border-gray-200"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 font-medium truncate">{listing.category}</p>
                <h3 className="text-sm font-bold text-slate-900 truncate">{listing.title}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Satıcı: <strong className="text-slate-700">{listing.sellerName}</strong>
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-500">Son Fiyat</p>
                <p className="text-lg font-black text-slate-900 font-mono">
                  {listing.currentPrice.toLocaleString('tr-TR')} TL
                </p>
              </div>
            </div>

            {/* Payment Form */}
            <form onSubmit={handlePay} className="space-y-4">
              <div>
                <label className="text-xs text-slate-700 font-bold block mb-1.5">Kart Sahibi</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl py-2.5 px-3.5 text-sm text-slate-900 outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-700 font-bold block mb-1.5">Kart Numarası</label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl py-2.5 pl-3.5 pr-10 text-sm font-mono text-slate-900 outline-none transition"
                    required
                  />
                  <CreditCard className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-700 font-bold block mb-1.5">Son Kullanma (AA/YY)</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl py-2.5 px-3.5 text-sm font-mono text-slate-900 outline-none transition"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-700 font-bold block mb-1.5">CVV Güvenlik Kodu</label>
                  <input
                    type="password"
                    value={cvv}
                    maxLength={4}
                    onChange={(e) => setCvv(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl py-2.5 px-3.5 text-sm font-mono text-slate-900 outline-none transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-700 font-bold block mb-1.5">Teslimat & Sevkiyat Adresi</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl py-2.5 px-3.5 text-sm text-slate-900 outline-none resize-none transition"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-emerald-100 hover:shadow-emerald-200 transition active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>İşlem Simüle Ediliyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>ÖDEMEYİ SİMÜLE ET ({listing.currentPrice.toLocaleString('tr-TR')} TL)</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-black text-slate-900">Ödeme Başarıyla Tamamlandı!</h3>
            <p className="text-gray-600 text-sm mt-1 max-w-sm mx-auto">
              Tebrikler! Müzayede bedeli tahsil edildi ve ürün sigortalı kargoya hazırlanmak üzere satıcıya bildirildi.
            </p>

            <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 my-6 text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-gray-200/60 pb-2">
                <span className="text-gray-500">İşlem Numarası (TXN):</span>
                <span className="font-mono font-bold text-blue-600">{receiptId || 'TXN-BM-77492'}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200/60 pb-2">
                <span className="text-gray-500">Ürün:</span>
                <span className="font-bold text-slate-900 truncate max-w-[200px]">{listing.title}</span>
              </div>
              <div className="flex justify-between border-b border-gray-200/60 pb-2">
                <span className="text-gray-500">Ödenen Tutar:</span>
                <span className="font-mono font-bold text-emerald-600">
                  {listing.currentPrice.toLocaleString('tr-TR')} TL
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Teslimat Adresi:</span>
                <span className="text-slate-800 text-right truncate max-w-[200px]">{address}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-slate-900 font-bold py-3 rounded-xl text-sm transition cursor-pointer"
              >
                Kapat
              </button>
              <button
                onClick={() => {
                  alert(`🧾 BidMaster Fatura & Teslimat Belgesi\nİşlem No: ${receiptId}\nTutar: ${listing.currentPrice.toLocaleString('tr-TR')} TL\nAlıcı: ${currentUser.name}\nDurum: Ödendi / Kargoya Hazırlanıyor`);
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-blue-100"
              >
                <FileText className="w-4 h-4" />
                <span>Faturayı Gör</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
