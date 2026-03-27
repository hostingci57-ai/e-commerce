export const ORDER_STATUSES = {
  PENDING: 1,
  PROCESSING: 2,
  SHIPPED: 3,
  COMPLETE: 5,
  CANCELLED: 7,
  DENIED: 8,
  CANCELLED_REVERSAL: 9,
  FAILED: 10,
  REFUNDED: 11,
  REVERSED: 12,
  CHARGEBACK: 13,
  VOIDED: 16,
} as const

export const STOCK_STATUSES = {
  IN_STOCK: 'in_stock',
  OUT_OF_STOCK: 'out_of_stock',
  PRE_ORDER: 'pre_order',
  COMING_SOON: 'coming_soon',
} as const

export const COUPON_TYPES = {
  PERCENTAGE: 'P',
  FIXED: 'F',
} as const

export const OPTION_TYPES = {
  SELECT: 'select',
  RADIO: 'radio',
  CHECKBOX: 'checkbox',
  TEXT: 'text',
  TEXTAREA: 'textarea',
  FILE: 'file',
  DATE: 'date',
  TIME: 'time',
  DATETIME: 'datetime',
} as const

export const TAX_RATE_TYPES = {
  PERCENTAGE: 'P',
  FIXED: 'F',
} as const

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  ORDER: 'order',
  REVIEW: 'review',
} as const

export const TENANT_PLANS = {
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
} as const
