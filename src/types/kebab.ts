export type ReviewItem = {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type KebabItem = {
  id: string;
  osmRef?: string | null;
  source: string;
  name: string;
  address: string;
  city: string;
  region?: string | null;
  price: number;
  priceVerified: boolean;
  imageUrl?: string | null;
  description: string;
  latitude: number;
  longitude: number;
  avgRating: number;
  reviewCount: number;
  isValidated: boolean;
  isFlagged: boolean;
  createdAt: string;
  distanceKm?: number;
  reviews?: ReviewItem[];
};

export type KebabStats = {
  cheapestCities: Array<{ city: string; avgPrice: number; count: number }>;
  topRegions: Array<{ region: string; avgRating: number; count: number }>;
  trending: Array<{
    id: string;
    name: string;
    city: string;
    createdAt: string;
  }>;
  bestRated: Array<{
    id: string;
    name: string;
    city: string;
    avgRating: number;
  }>;
};
