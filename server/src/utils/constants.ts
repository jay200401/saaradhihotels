export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  KITCHEN_STAFF: 'KITCHEN_STAFF',
  FRONT_DESK: 'FRONT_DESK',
  DELIVERY_STAFF: 'DELIVERY_STAFF',
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const STAFF_ROLES: Role[] = [
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.KITCHEN_STAFF,
  ROLES.FRONT_DESK,
  ROLES.DELIVERY_STAFF,
];

export const ORDER_TYPES = ['DELIVERY', 'PICKUP', 'DINE_IN'] as const;
export type OrderType = (typeof ORDER_TYPES)[number];

export const ORDER_STATUSES = [
  'PLACED',
  'ACCEPTED',
  'IN_KITCHEN',
  'READY',
  'OUT_FOR_DELIVERY',
  'COMPLETED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const RESERVATION_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const WAITLIST_STATUSES = ['WAITING', 'CALLED', 'SEATED', 'CANCELLED'] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];

export const BANQUET_BOOKING_STATUSES = [
  'ENQUIRED',
  'PROPOSAL_SENT',
  'HOLD',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
] as const;
export type BanquetBookingStatus = (typeof BANQUET_BOOKING_STATUSES)[number];

export const BANQUET_PAYMENT_STATUSES = [
  'PENDING',
  'PARTIALLY_PAID',
  'PAID',
  'FAILED',
  'REFUNDED',
] as const;
export type BanquetPaymentStatus = (typeof BANQUET_PAYMENT_STATUSES)[number];

export const BANQUET_INQUIRY_STATUSES = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'CONVERTED',
  'LOST',
] as const;
export type BanquetInquiryStatus = (typeof BANQUET_INQUIRY_STATUSES)[number];

export const PAYMENT_REFERENCE_TYPES = ['ORDER', 'BANQUET'] as const;
export type PaymentReferenceType = (typeof PAYMENT_REFERENCE_TYPES)[number];

export const PAYMENT_LOG_STATUSES = ['CREATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'] as const;
export type PaymentLogStatus = (typeof PAYMENT_LOG_STATUSES)[number];

export const COUPON_TYPES = ['PERCENT', 'FLAT'] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export const LOYALTY_TIERS = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'] as const;
export type LoyaltyTier = (typeof LOYALTY_TIERS)[number];
