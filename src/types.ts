export interface Restaurant {
  id: string;
  name: string;
  type: string;
  description: string | null;
  address: string;
  latitude: number;
  longitude: number;
  coverPhotoUrl: string | null;
  phone: string | null;
  website?: string;
  socialLinks?: string; // JSON string like {"instagram":"url","facebook":"url"}
  loyaltyEnabled: boolean;
  active: boolean;
  createdAt: string;
}

export interface Holiday {
  id: string;
  occasion: string;
  date: string;
  openTime?: string;
  closeTime?: string;
  closed: boolean;
}

export interface WorkingHoursEntry {
  id?: string;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
}

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
}

export interface Dish {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  photoUrl: string | null;
  tags: string[];
  allergens: string[];
  ingredients: string | null;
  calories: number | null;
  weight: number | null;
  weightUnit: string | null;
  active: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Discount {
  id: string;
  name: string;
  description: string | null;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_ITEM';
  value: number | null;
  cardTypes: string[];
  startAt: string;
  endAt: string | null;
  recurring: boolean;
  recurringDays: number[];
  recurringStartTime: string | null;
  recurringEndTime: string | null;
  active: boolean;
  dishIds: string[];
  createdAt: string;
}

export interface Milestone {
  id: string;
  visitNumber: number;
  rewardType: 'FREE_DISH' | 'PERCENTAGE' | 'CUSTOM';
  rewardDescription: string;
  rewardDishId: string | null;
  rewardValue: number | null;
}

export interface ScanResult {
  visitNumber: number;
  appliedDiscount: { id: string; name: string; discountType: string; value: number | null; cardTypes: string[] } | null;
  milestoneReached: { description: string; rewardType: string; rewardValue: number | null } | null;
  message: string;
}

export interface OperatorStatus {
  registered: boolean;
  active: boolean;
  restaurantId: string | null;
}

export interface OperatorRegistration {
  ownerName: string;
  restaurantName: string;
  phone: string;
  email: string;
}

export interface DailyStat {
  date: string;
  profileViews: number;
  menuOpens: number;
  qrScans: number;
}

export interface AnalyticsDashboard {
  totalProfileViews: number;
  totalMenuOpens: number;
  totalQrScans: number;
  dailyStats: DailyStat[];
}
