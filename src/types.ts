/**
 * Shared TypeScript Domain Types
 * ------------------------------
 * Central type definitions for users, waste categories, service areas,
 * recycling centers, collection requests, payments, notifications, and analytics.
 */

export type UserRole = 'ADMIN' | 'OPERATOR' | 'CUSTOMER';

export type RequestStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SCHEDULED'
  | 'COLLECTED'
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED';

export type ProcessingStatus = 'PENDING' | 'PROCESSED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  address?: string;
  avatarUrl?: string;
  active: boolean;
  createdAt: string;
}

export type CategoryArtworkKey =
  | 'plastic'
  | 'paper'
  | 'glass'
  | 'metal'
  | 'ewaste'
  | 'organic'
  | 'textile'
  | 'general';

export interface WasteCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  examples: string[];
  pricePerKg: number;
  imageUrl?: string;
  artworkKey: CategoryArtworkKey;
  active: boolean;
  createdAt: string;
  usageCount?: number;
}

export interface ServiceArea {
  id: string;
  name: string;
  city: string;
  description: string;
  active: boolean;
  createdAt: string;
  requestCount?: number;
}

export interface RecyclingCenter {
  id: string;
  name: string;
  city: string;
  address: string;
  acceptedTypes: string[];
  active: boolean;
  createdAt: string;
}

export interface RequestCategoryItem {
  categoryId: string;
  categoryName: string;
  unitPrice: number;
  estimatedWeightKg: number;
  description?: string;
  imageUrl?: string;
  actualWeightKg?: number;
  recyclableWeightKg?: number;
  nonRecyclableWeightKg?: number;
  recyclingCenterId?: string;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
}

export interface StatusEvent {
  status: RequestStatus;
  timestamp: string;
  note: string;
  actorName: string;
}

export interface CollectionRequest {
  id: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  operatorId?: string;
  operatorName?: string;
  operatorPhone?: string;
  items: RequestCategoryItem[];
  pickupAddress: string;
  areaId: string;
  areaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  collectedDate?: string;
  proofImageUrl?: string;
  collectionNotes?: string;
  rejectionReason?: string;
  estimatedFee: number;
  finalFee?: number;
  requestStatus: RequestStatus;
  paymentStatus: PaymentStatus;
  timeline: StatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  requestId: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  currency: string;
  method: string;
  gateway: string;
  sessionId: string;
  transactionId: string;
  status: PaymentStatus;
  verifiedAt?: string;
  failureReason?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  requestId?: string;
  read: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminAnalytics {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedKg: number;
    totalRecycledWasteKg: number;
    totalNonRecycledWasteKg: number;
    totalRevenue: number;
  };
  monthlyRequests: Array<{ month: string; requests: number; collectedKg: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  categoryDistribution: Array<{ name: string; weightKg: number; recyclableKg: number }>;
  recycledSplit: Array<{ name: string; value: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
  areaStats: Array<{ area: string; requests: number; weightKg: number; revenue: number }>;
  centerPerformance: Array<{ center: string; city: string; processedKg: number; recyclableKg: number; rate: number }>;
}

export interface OperatorAnalytics {
  summary: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeightKg: number;
    totalRecycledWeightKg: number;
  };
  monthlyCollections: Array<{ month: string; count: number; weightKg: number }>;
  categoryDistribution: Array<{ name: string; weightKg: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
}

export interface CustomerAnalytics {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollectedKg: number;
    totalRecycledKg: number;
    totalAmountPaid: number;
  };
  statusOverview: Array<{ status: string; count: number }>;
  recentRequests: CollectionRequest[];
}
