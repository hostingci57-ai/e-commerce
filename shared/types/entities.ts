// ── Tenant ──
export interface Tenant {
  id: number
  name: string
  slug: string
  email: string
  phone: string | null
  logo: string | null
  favicon: string | null
  status: boolean
  plan: string
  createdAt: Date
  updatedAt: Date
}

export interface TenantDomain {
  id: number
  tenantId: number
  domain: string
  isPrimary: boolean
  sslEnabled: boolean
  createdAt: Date
}

// ── User (Admin Panel) ──
export interface User {
  id: number
  tenantId: number | null
  userGroupId: number
  username: string
  email: string
  passwordHash: string
  firstName: string | null
  lastName: string | null
  avatar: string | null
  isSuperAdmin: boolean
  status: boolean
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface UserGroup {
  id: number
  tenantId: number | null
  name: string
  permissions: Record<string, any>
}

// ── Customer ──
export interface Customer {
  id: number
  tenantId: number
  customerGroupId: number | null
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  phone: string | null
  status: boolean
  emailVerified: boolean
  newsletter: boolean
  ip: string | null
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CustomerGroup {
  id: number
  tenantId: number
  name: string
  description: string | null
  sortOrder: number
}

export interface CustomerAddress {
  id: number
  customerId: number
  tenantId: number
  firstName: string
  lastName: string
  company: string | null
  address1: string
  address2: string | null
  city: string
  postcode: string | null
  countryId: number | null
  zoneId: number | null
  isDefault: boolean
  createdAt: Date
}

// ── Product ──
export interface Product {
  id: number
  tenantId: number
  manufacturerId: number | null
  model: string | null
  sku: string | null
  upc: string | null
  ean: string | null
  price: number
  cost: number
  quantity: number
  stockStatusId: number
  image: string | null
  shipping: boolean
  weight: number
  weightClassId: number | null
  length: number
  width: number
  height: number
  lengthClassId: number | null
  taxClassId: number | null
  minimum: number
  sortOrder: number
  status: boolean
  viewed: number
  dateAvailable: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface ProductDescription {
  id: number
  productId: number
  languageId: number
  name: string
  description: string | null
  metaTitle: string | null
  metaDescription: string | null
  metaKeyword: string | null
  tag: string | null
  slug: string | null
}

export interface ProductImage {
  id: number
  productId: number
  image: string
  sortOrder: number
}

// ── Category ──
export interface Category {
  id: number
  tenantId: number
  parentId: number | null
  image: string | null
  sortOrder: number
  status: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CategoryDescription {
  id: number
  categoryId: number
  languageId: number
  name: string
  description: string | null
  metaTitle: string | null
  metaDescription: string | null
  metaKeyword: string | null
  slug: string | null
}

// ── Manufacturer ──
export interface Manufacturer {
  id: number
  tenantId: number
  name: string
  image: string | null
  sortOrder: number
  status: boolean
}

// ── Order ──
export interface Order {
  id: number
  tenantId: number
  customerId: number | null
  orderStatusId: number
  firstName: string
  lastName: string
  email: string
  phone: string | null
  paymentFirstName: string | null
  paymentLastName: string | null
  paymentAddress1: string | null
  paymentCity: string | null
  paymentPostcode: string | null
  paymentCountry: string | null
  paymentZone: string | null
  paymentMethod: string | null
  paymentCode: string | null
  shippingFirstName: string | null
  shippingLastName: string | null
  shippingAddress1: string | null
  shippingCity: string | null
  shippingPostcode: string | null
  shippingCountry: string | null
  shippingZone: string | null
  shippingMethod: string | null
  shippingCode: string | null
  comment: string | null
  total: number
  currencyCode: string
  currencyValue: number
  ip: string | null
  languageId: number | null
  createdAt: Date
  updatedAt: Date
}

export interface OrderProduct {
  id: number
  orderId: number
  productId: number
  name: string
  model: string | null
  quantity: number
  price: number
  total: number
  tax: number
}

export interface OrderStatus {
  id: number
  tenantId: number | null
  languageId: number
  name: string
}

// ── Cart ──
export interface Cart {
  id: number
  tenantId: number
  customerId: number | null
  sessionId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CartItem {
  id: number
  cartId: number
  productId: number
  quantity: number
  options: any[]
  createdAt: Date
}

// ── Coupon ──
export interface Coupon {
  id: number
  tenantId: number
  name: string
  code: string
  type: string
  discount: number
  total: number
  usesTotal: number
  usesCustomer: number
  status: boolean
  dateStart: Date | null
  dateEnd: Date | null
  createdAt: Date
}

// ── Review ──
export interface Review {
  id: number
  tenantId: number
  productId: number
  customerId: number | null
  author: string
  text: string
  rating: number
  status: boolean
  createdAt: Date
}

// ── CMS ──
export interface Page {
  id: number
  tenantId: number
  sortOrder: number
  status: boolean
}

export interface PageDescription {
  id: number
  pageId: number
  languageId: number
  title: string
  content: string | null
  metaTitle: string | null
  metaDescription: string | null
  slug: string | null
}

export interface Article {
  id: number
  tenantId: number
  topicId: number | null
  image: string | null
  sortOrder: number
  status: boolean
  createdAt: Date
}

// ── Design ──
export interface Banner {
  id: number
  tenantId: number
  name: string
  status: boolean
}

// ── Localisation ──
export interface Language {
  id: number
  name: string
  code: string
  nativeName: string | null
  locale: string | null
  image: string | null
  sortOrder: number
  status: boolean
}

export interface Currency {
  id: number
  title: string
  code: string
  symbolLeft: string | null
  symbolRight: string | null
  decimalPlace: number
  value: number
  status: boolean
  updatedAt: Date
}

export interface Country {
  id: number
  name: string
  isoCode2: string
  isoCode3: string
  addressFormatId: number | null
  postcodeRequired: boolean
  status: boolean
}

export interface Zone {
  id: number
  countryId: number
  name: string
  code: string | null
  status: boolean
}

// ── Notification ──
export interface Notification {
  id: number
  tenantId: number | null
  userId: number | null
  title: string
  message: string | null
  type: string
  read: boolean
  createdAt: Date
}

// ── Setting ──
export interface Setting {
  id: number
  tenantId: number
  group: string
  key: string
  value: string | null
  serialized: boolean
}

// ── Theme ──
export interface ThemeColorsConfig {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  text: string
}

export interface ThemeTypographyConfig {
  headingFont: string
  bodyFont: string
  fontSize: string
}

export interface ThemeLayoutConfig {
  headerStyle: 'standard' | 'centered' | 'minimal' | 'mega'
  footerStyle: 'standard' | 'minimal' | 'columns' | 'dark'
  productCardStyle: 'standard' | 'overlay' | 'minimal' | 'bordered'
  categoryStyle: 'grid' | 'list' | 'sidebar'
  homepageLayout: 'hero' | 'slider' | 'grid' | 'minimal'
}

export interface ThemeComponentsConfig {
  roundedCorners: 'none' | 'sm' | 'md' | 'lg' | 'full'
  buttonStyle: 'solid' | 'outline' | 'ghost'
  cardShadow: 'none' | 'sm' | 'md' | 'lg'
}

export interface ThemeConfig {
  colors: ThemeColorsConfig
  typography: ThemeTypographyConfig
  layout: ThemeLayoutConfig
  components: ThemeComponentsConfig
  custom_css: string
}

export interface Theme {
  id: number
  slug: string
  name: string
  description: string | null
  version: string
  previewImage: string | null
  isDefault: boolean
  config: ThemeConfig
  status: boolean
  createdAt: Date
  updatedAt: Date
}

export interface TenantTheme {
  id: number
  tenantId: number
  themeId: number
  customizations: Partial<ThemeConfig> | null
  customCss: string | null
  createdAt: Date
  updatedAt: Date
}
