export type AuctionCategory = 
  | 'Tümü'
  | 'Saat & Mücevher'
  | 'Klasik Otomobil'
  | 'Sanat & Antika'
  | 'Teknoloji & Koleksiyon'
  | 'Lüks Gayrimenkul'
  | 'Nadir İçecek & Gurme';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  balance: number;
  phone?: string;
}

export interface Bid {
  id: string;
  listingId: string;
  bidderId: string;
  bidderName: string;
  bidderAvatar?: string;
  amount: number;
  createdAt: number; // timestamp
  isAntiSnipeTriggered?: boolean;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: AuctionCategory;
  images: string[];
  startPrice: number;
  currentPrice: number;
  minIncrement: number;
  reservePrice?: number;
  startTime: number;
  endTime: number; // timestamp
  status: 'active' | 'completed' | 'cancelled';
  sellerId: string;
  sellerName: string;
  sellerRating?: number;
  lastBidderId?: string;
  lastBidderName?: string;
  lastBidderAvatar?: string;
  bidCount: number;
  bids: Bid[];
  isPaid?: boolean;
  paymentDetails?: {
    paidAt: number;
    amount: number;
    transactionId: string;
    shippingAddress: string;
  };
  features?: { label: string; value: string }[];
  location?: string;
  estimatedValue?: string;
  antiSnipeCount: number; // count of times 2-min extension was applied
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  type: 'bid' | 'outbid' | 'antisnipe' | 'won' | 'system';
  listingId?: string;
  read: boolean;
}
