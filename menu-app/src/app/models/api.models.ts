// ── API Response Wrapper ──
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

// ── Auth ──
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterTenantRequest {
  restaurantName: string;
  address?: string;
  phone?: string;
  adminEmail: string;
  adminPassword: string;
  adminName: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  tenantId: string;
  email: string;
  fullName: string;
  role: string;
  expiresAt: string;
}

// ── Menu ──
/** Dish/category text in another language. */
export interface MenuText { name?: string; description?: string; }
/** { hi: {...}, gu: {...} } — English is the base name/description. */
export type MenuTranslations = Partial<Record<'hi' | 'gu', MenuText>>;

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  translations?: MenuTranslations;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
  items: MenuItem[];
}

// ── Excel import (menu, staff, inventory) ──
export type ImportAction = 'Create' | 'Update' | 'Unchanged' | 'Skip' | 'Error';

export interface ImportRow {
  rowNumber: number;
  action: ImportAction;
  errors: string[];
  changes: string[];
}

export interface ImportResult<T extends ImportRow> {
  rows: T[];
  createCount: number;
  updateCount: number;
  unchangedCount: number;
  skipCount: number;
  errorCount: number;
  applied: boolean;
}

export interface MenuImportRow extends ImportRow {
  category: string;
  name: string;
  price?: number;
  description?: string;
  isVeg: boolean;
  isAvailable: boolean;
  preparationTimeMinutes: number;
  imageUrl?: string;
}

export interface MenuImportResult extends ImportResult<MenuImportRow> {
  newCategories: string[];
}

export interface StaffImportRow extends ImportRow {
  fullName: string;
  role?: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  monthlySalary?: number;
  hasPassword: boolean;
}

export interface InventoryImportRow extends ImportRow {
  name: string;
  unit?: string;
  currentQuantity?: number;
  minimumQuantity?: number;
  costPerUnit?: number;
  category?: string;
  supplier?: string;
  supplierContact?: string;
  description?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  /** Packing charge per unit when ordered as parcel/takeaway. */
  packagingCharge?: number;
  translations?: MenuTranslations;
  /** The restaurant's own (English) name when `name` is shown in another language. */
  baseName?: string;
  imageUrl?: string;
  isAvailable: boolean;
  isVeg: boolean;
  sortOrder: number;
  arModelUrl?: string;
  preparationTimeMinutes: number;
  categoryId: string;
  categoryName?: string;
  modifiers: MenuModifier[];
}

export interface MenuModifier {
  id: string;
  name: string;
  additionalPrice: number;
  isAvailable: boolean;
}

export interface FullMenuResponse {
  tenantId: string;
  /** Set when opened from a table's QR. */
  tableNumber?: string;
  /** Set when that table is merged into another: only the main table takes orders. */
  mergedIntoTableNumber?: string;
  restaurantName: string;
  logoUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  googleMapsUrl?: string;
  /** Customers may order takeaway from the counter QR. */
  takeawayEnabled?: boolean;
  takeawayPackingFee?: number;
  /** False outside opening hours when QR ordering is locked: browse only. */
  orderingOpen?: boolean;
  closedMessage?: string;
  opensAt?: string;
  /** Orders need the phone's location (only accepted from inside the restaurant). */
  locationRequired?: boolean;
  categories: MenuCategory[];
}

// ── Cart ──
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  modifiers?: string;
  notes?: string;
  /** Pack to take away (dine-in customer ordering for home). */
  isParcel?: boolean;
}

// ── Order ──
export interface CreateOrderRequest {
  /** Empty for takeaway. */
  tableId?: string;
  type?: 'DineIn' | 'Takeaway' | 'RoomService';
  /** Room service: the room ordering, the guest's PIN and whether it goes on the room bill. */
  roomId?: string;
  roomPin?: string;
  chargeToRoom?: boolean;
  customerName?: string;
  customerMobile?: string;
  /** Phone location, when the restaurant only takes QR orders from inside. */
  latitude?: number;
  longitude?: number;
  locationAccuracy?: number;
  specialInstructions?: string;
  items: CreateOrderItemRequest[];
}

export interface CreateOrderItemRequest {
  menuItemId: string;
  quantity: number;
  modifiers?: string;
  notes?: string;
  isParcel?: boolean;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  /** Table number; the pickup token for takeaway. */
  tableNumber: string;
  tableId?: string;
  status: string;
  /** 'DineIn' | 'Takeaway' | 'RoomService' */
  type: string;
  subTotal: number;
  packagingCharge?: number;
  /** Loyalty points redeemed (₹), before tax. */
  loyaltyDiscount?: number;
  /** Takeaway pickup token, e.g. T-012. */
  tokenNumber?: string;
  customerName?: string;
  customerMobile?: string;
  pickedUpAt?: string;
  roomId?: string;
  stayId?: string;
  /** Room service on the room bill (paid at checkout). */
  chargeToRoom?: boolean;
  dispatchedAt?: string;
  deliveredAt?: string;
  /** Phone (QR session) or waiter-assigned party that placed it: one bill per party at shared tables. */
  customerSessionId?: string;
  tax: number;
  discountAmount: number;
  totalAmount: number;
  specialInstructions?: string;
  estimatedMinutes: number;
  createdAt: string;
  acceptedAt?: string;
  preparedAt?: string;
  servedAt?: string;
  completedAt?: string;
  billNumber?: string;
  items: OrderItemResponse[];
  payment?: PaymentSummary;
}

export interface OrderItemResponse {
  id: string;
  menuItemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  modifiers?: string;
  notes?: string;
  isParcel?: boolean;
  /** Per unit. */
  packagingCharge?: number;
}

export interface PaymentSummary {
  method: string;
  status: string;
  paidAt?: string;
}

export interface LiveOrdersResponse {
  totalPending: number;
  totalPreparing: number;
  totalReady: number;
  orders: OrderResponse[];
}

/** Loyalty result of settling a bill. */
export interface LoyaltyOutcome { pointsRedeemed: number; redeemedValue: number; pointsEarned: number; bonusPoints: number; balance: number; }

export interface TableSessionSummary {
  /** Set on a just-settled bill when the customer is in the loyalty program. */
  loyalty?: LoyaltyOutcome;
  tableId?: string;
  tableNumber: string;
  tableLabel?: string;
  activeOrderCount: number;
  grandSubTotal: number;
  grandPackaging?: number;
  /** Loyalty points redeemed (₹), before tax. */
  grandLoyaltyDiscount?: number;
  grandTax: number;
  grandDiscount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  orders: OrderResponse[];
}

// ── Bills ──
export interface BillResponse {
  billNumber: string;
  tableNumber: string;
  tableLabel?: string;
  orderCount: number;
  totalItems: number;
  subTotal: number;
  packagingCharge?: number;
  loyaltyDiscount?: number;
  pointsEarned?: number;
  pointsRedeemed?: number;
  tax: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  customerName?: string;
  customerMobile?: string;
  completedAt: string;
  orders: OrderResponse[];
  /** Changes made after printing, newest first. */
  adjustments: BillAdjustment[];
}

export interface BillAdjustment {
  itemName: string;
  quantityRemoved: number;
  amountRemoved: number;
  reason?: string;
  changedBy?: string;
  changedAt: string;
}

export interface RemoveBillItemsResponse {
  bill: BillResponse;
  previousTotal: number;
  /** Money to give back: the customer already paid more than the new total. */
  refundAmount: number;
}

export interface PaginatedBillsResponse {
  bills: BillResponse[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  totalRevenue: number;
}

// ── Table ──
export interface TableResponse {
  id: string;
  tableNumber: string;
  label?: string;
  capacity: number;
  isActive: boolean;
  isOccupied: boolean;
  activeOrderCount: number;
  isCallingWaiter: boolean;
  waiterCalledAt?: string;
  /** Waiter marked the table ready for its bill. */
  billRequestedAt?: string;
  billRequestedBy?: string;
  qrCodeUrl?: string;
  qrData?: string;
  assignedWaiterIds?: string[];
  assignedWaiterNames?: string[];
  // Set while a waitlist party is seated here
  waitlistEntryId?: string;
  waitlistCustomerName?: string;
  waitlistCustomerMobile?: string;
  waitlistPartySize?: number;
  isPrimaryWaitlistTable?: boolean;
  mergedWithTableNumbers?: string[];
  /** Set when merged into another table (the main table holds the bill). */
  mergedIntoTableId?: string;
  mergedIntoTableNumber?: string;
  /** On a main table: tables merged into it. */
  mergedTableNumbers?: string[];
  /** Seats including merged tables. */
  combinedCapacity: number;
  /** Confirmed booking starting within the hour (or running late). */
  reservationId?: string;
  reservationCustomerName?: string;
  reservationPartySize?: number;
  reservationTime?: string;
}

export interface WaiterAssignmentResponse {
  waiterId: string;
  waiterName: string;
  assignedTableIds: string[];
}

// ── Waitlist ──
export type WaitlistStatus = 'Waiting' | 'Notified' | 'Seated' | 'Completed' | 'Cancelled' | 'NoShow';

export interface WaitlistTableInfo {
  tableId: string;
  tableNumber: string;
  capacity: number;
  isPrimary: boolean;
}

export interface WaitlistEntryResponse {
  id: string;
  tokenNumber: number;
  customerName: string;
  customerMobile?: string;
  partySize: number;
  notes?: string;
  quotedWaitMinutes?: number;
  status: WaitlistStatus;
  source: 'Staff' | 'SelfCheckIn' | 'Reservation';
  /** Estimated minutes until a table, for parties still waiting. */
  estimatedWaitMinutes?: number;
  createdAt: string;
  notifiedAt?: string;
  seatedAt?: string;
  closedAt?: string;
  tables: WaitlistTableInfo[];
}

export interface WaitlistEntryRequest {
  customerName: string;
  customerMobile?: string;
  partySize: number;
  notes?: string;
  quotedWaitMinutes?: number;
}

export interface WaitlistStatsResponse {
  waiting: number;
  peopleWaiting: number;
  seatedToday: number;
  cancelledToday: number;
  noShowToday: number;
  averageWaitMinutesToday?: number;
  estimatedWaitForNewParty: number;
}

export interface WaitlistSettings {
  selfCheckInEnabled: boolean;
  noShowMinutes: number;
  /** Waiting customers see a live board of table numbers and their status. */
  showTableStatus: boolean;
}

/** One table on the customer-facing board (no customer details). */
export interface PublicTableStatus {
  tableNumber: string;
  capacity: number;
  status: 'Free' | 'Occupied' | 'Reserved';
  reservedAt?: string;
}

export interface WaitlistAnalytics {
  from: string;
  to: string;
  totalParties: number;
  totalGuests: number;
  seated: number;
  cancelled: number;
  noShows: number;
  selfCheckIns: number;
  averageWaitMinutes?: number;
  medianWaitMinutes?: number;
  noShowRate: number;
  walkAwayRate: number;
  busiestHour?: number;
  byHour: { hour: number; parties: number; averageWaitMinutes?: number }[];
  byPartySize: { label: string; parties: number; seated: number; averageWaitMinutes?: number }[];
  byDay: { date: string; parties: number; seated: number; averageWaitMinutes?: number }[];
}

export interface PublicWaitlistInfo {
  restaurantName: string;
  logoUrl?: string;
  selfCheckInEnabled: boolean;
  onlineReservationsEnabled: boolean;
  partiesWaiting: number;
  estimatedWaitMinutes: number;
  tables?: PublicTableStatus[];
}

export interface PublicWaitlistStatus {
  id: string;
  tenantId: string;
  restaurantName: string;
  logoUrl?: string;
  tokenNumber: number;
  customerName: string;
  partySize: number;
  status: WaitlistStatus;
  position?: number;
  estimatedWaitMinutes?: number;
  createdAt: string;
  notifiedAt?: string;
  tableNumbers: string[];
  tables?: PublicTableStatus[];
}

// ── Reservations ──
export type ReservationStatus = 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Seated' | 'Completed' | 'NoShow';

export interface ReservationResponse {
  id: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  partySize: number;
  reservedFor: string;
  durationMinutes: number;
  notes?: string;
  status: ReservationStatus;
  source: 'Staff' | 'Website';
  responseMessage?: string;
  createdAt: string;
  respondedAt?: string;
  seatedAt?: string;
  closedAt?: string;
  tables: { tableId: string; tableNumber: string; capacity: number }[];
}

export interface ReservationRequest {
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  partySize: number;
  /** ISO 8601 (UTC). */
  reservedFor: string;
  durationMinutes: number;
  notes?: string;
  tableIds?: string[];
}

export interface ReservationSettings {
  onlineReservationsEnabled: boolean;
  graceMinutes: number;
}

export interface PublicReservationInfo {
  restaurantName: string;
  logoUrl?: string;
  onlineReservationsEnabled: boolean;
  phone?: string;
}

export interface PublicReservationStatus {
  id: string;
  tenantId: string;
  restaurantName: string;
  logoUrl?: string;
  restaurantPhone?: string;
  customerName: string;
  partySize: number;
  reservedFor: string;
  status: ReservationStatus;
  responseMessage?: string;
  canCancel: boolean;
}

// ── Analytics ──
export interface DashboardSummary {
  todaySales: number;
  todayOrderCount: number;
  liveOrderCount: number;
  avgOrderValue: number;
  totalUnsettledDues: number;
  unsettledDueCount: number;
  todayDiscountGiven: number;
  topItems: TopItem[];
}

export interface TopItem {
  menuItemId: string;
  itemName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface SalesData {
  date: string;
  orderCount: number;
  totalSales: number;
}

export interface PeakHour {
  hour: number;
  orderCount: number;
  totalSales: number;
}

// ── Business Settings ──
export interface BusinessSettings {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  googleMapsUrl?: string;
  currencyCode?: string;
  upiQrCodeUrl?: string;
  /** UPI ID (VPA). When set, bills print a QR with the bill amount filled in. */
  upiId?: string;
  upiPayeeName?: string;
  printerWidth?: string;
  directPrint?: boolean;
  cgstPercent?: number;
  sgstPercent?: number;
  serviceChargePercent?: number;
  maxDiscountPercent?: number;
  spinWheelEnabled?: boolean;
  /** Print a KOT at the Print Station automatically. */
  autoPrintKot?: boolean;
  /** 'OnOrder' (as soon as it is placed) or 'OnAccept' (when the kitchen accepts it). */
  kotPrintTrigger?: 'OnOrder' | 'OnAccept';
  kotCopies?: number;
  /** Customers may order takeaway from the counter QR. */
  takeawayEnabled?: boolean;
  /** Flat packing fee per takeaway order. */
  takeawayPackingFee?: number;
  /** QR ordering only during the website's opening hours. */
  qrOrderingHoursEnabled?: boolean;
  /** Stop QR orders this many minutes before closing. */
  lastOrderMinutes?: number;
  /** "Open now" override: QR ordering open until this time. */
  orderingOpenUntil?: string;
  latitude?: number;
  longitude?: number;
  /** QR orders only from phones within this distance (metres). 0 = off. */
  geofenceRadiusMeters?: number;
  /** Hotel features: rooms, check-in/out, room service. */
  hotelModeEnabled?: boolean;
  // Loyalty program
  loyaltyEnabled?: boolean;
  /** Points per ₹100 paid (before tax). */
  loyaltyPointsPer100?: number;
  /** ₹ value of one point. */
  loyaltyPointValue?: number;
  loyaltyMinRedeemPoints?: number;
  /** Most of a bill (before tax, %) points can pay. */
  loyaltyMaxRedeemPercent?: number;
  /** 0 = never expire. */
  loyaltyExpiryMonths?: number;
  loyaltyWelcomeBonus?: number;
  loyaltyBirthdayBonus?: number;
  /** Most points one number can earn per day; 0 = no limit. */
  loyaltyDailyEarnCap?: number;
}

// ── Website Content ──
export interface GalleryImage {
  url: string;
  caption?: string;
}

export interface Testimonial {
  name: string;
  text?: string;
  rating: number;
  avatarUrl?: string;
}

export interface OperatingHour {
  day: string;
  openTime?: string;
  closeTime?: string;
  isClosed: boolean;
}

export interface Specialty {
  title?: string;
  description?: string;
  icon?: string;
}

export interface MenuCategoryWeb {
  id: string;
  name: string;
  imageUrl?: string;
  items: MenuItemWeb[];
}

export interface MenuItemWeb {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isVeg: boolean;
  isAvailable: boolean;
}

export interface WebsiteContent {
  restaurantName: string;
  logoUrl?: string;
  phone?: string;
  email?: string;
  address?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  googleMapsUrl?: string;
  currencyCode?: string;

  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  heroCtaText?: string;
  heroCtaLink?: string;

  aboutTitle?: string;
  aboutDescription?: string;
  aboutImageUrl?: string;
  chefName?: string;
  chefImageUrl?: string;
  chefQuote?: string;

  specialties: Specialty[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
  operatingHours: OperatingHour[];

  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: string;

  metaTitle?: string;
  metaDescription?: string;
  announcementText?: string;
  showAnnouncement: boolean;
  isPublished: boolean;

  menuHighlights?: MenuCategoryWeb[];
}

export interface UpdateWebsiteContent {
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  heroCtaText?: string;
  heroCtaLink?: string;
  aboutTitle?: string;
  aboutDescription?: string;
  aboutImageUrl?: string;
  chefName?: string;
  chefImageUrl?: string;
  chefQuote?: string;
  specialties?: Specialty[];
  galleryImages?: GalleryImage[];
  testimonials?: Testimonial[];
  operatingHours?: OperatingHour[];
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  metaTitle?: string;
  metaDescription?: string;
  announcementText?: string;
  showAnnouncement?: boolean;
  isPublished?: boolean;
}

// ── Forgot Password ──
export interface ForgotPasswordResponse {
  message: string;
  tempPassword?: string;
}

// ── Staff Management ──
export interface RegisterUserRequest {
  fullName: string;
  email?: string;      // not needed for payroll-only staff (role 'Helper')
  password?: string;   // not needed for payroll-only staff (role 'Helper')
  phone?: string;
  jobTitle?: string;
  role: string;
  tenantId: string;
}

export interface StaffResponse {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: string;
  jobTitle?: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

// ── Staff Attendance & Payroll ──
export type AttendanceStatus = 'Present' | 'Absent' | 'HalfDay' | 'Leave';

export interface DailyAttendance {
  userId: string;
  fullName: string;
  role: string;
  jobTitle?: string;
  status?: AttendanceStatus;
  notes?: string;
  markedBy?: string;
}

export interface MonthlySalary {
  userId: string;
  fullName: string;
  role: string;
  jobTitle?: string;
  isActive: boolean;
  monthlySalary: number;
  daysInMonth: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  leaveDays: number;
  unmarkedDays: number;
  deduction: number;
  earned: number;
  advancePaid: number;
  salaryPaid: number;
  bonusPaid: number;
  balance: number;
}

export type StaffPaymentType = 'Salary' | 'Advance' | 'Bonus';
export type StaffPaymentMode = 'Cash' | 'Upi' | 'BankTransfer';

export interface StaffPayment {
  id: string;
  userId: string;
  fullName: string;
  year: number;
  month: number;
  type: StaffPaymentType;
  amount: number;
  mode: StaffPaymentMode;
  paidOn: string;
  notes?: string;
  recordedBy?: string;
  createdAt: string;
}

export interface CreateStaffPaymentRequest {
  userId: string;
  year: number;
  month: number;
  type: StaffPaymentType;
  amount: number;
  mode: StaffPaymentMode;
  paidOn?: string;
  notes?: string;
}

// ── Subdomain Management ──
export interface SubdomainSuggestion {
  subdomain: string;
  fullDomain: string;
  isAvailable: boolean;
}

export interface SubdomainSuggestionsResponse {
  suggestions: SubdomainSuggestion[];
}

export interface CheckSubdomainResponse {
  subdomain: string;
  fullDomain: string;
  isAvailable: boolean;
  message: string;
}

export interface SubdomainResponse {
  subdomain?: string;
  fullDomain?: string;
  isActive: boolean;
  dnsStatus?: string;
  message?: string;
}

export type WebsiteState =
  'not_started' | 'published_no_domain' | 'unpublished' | 'dns_not_configured' |
  'dns_failed' | 'connecting' | 'unreachable' | 'live';

export interface WebsiteStatusStep {
  key: 'address' | 'dns' | 'reachable' | 'published';
  label: string;
  status: 'done' | 'pending' | 'failed' | 'todo';
  detail?: string;
}

/** Honest website status from the server: stored DNS outcome + live checks. */
export interface WebsiteStatus {
  state: WebsiteState;
  title: string;
  message: string;
  subdomain?: string;
  url?: string;
  previewPath: string;
  isPublished: boolean;
  steps: WebsiteStatusStep[];
  canRetryDns: boolean;
  shouldRecheck: boolean;
  checkedAt: string;
}

/** A DNS record the owner adds at their registrar, with its live check. */
export interface DnsRecordInstruction {
  purpose: 'ownership' | 'pointing' | 'hosting';
  type: 'TXT' | 'CNAME' | 'A';
  host: string;
  fullName: string;
  value: string;
  status: 'ok' | 'missing' | 'wrong';
  found?: string;
  description: string;
}

export interface CustomDomainStatus {
  state: 'none' | 'dns_pending' | 'activating' | 'unpublished' | 'live';
  title: string;
  message: string;
  domain?: string;
  url?: string;
  isApex: boolean;
  rootDomain?: string;
  records: DnsRecordInstruction[];
  steps: WebsiteStatusStep[];
  shouldRecheck: boolean;
  checkedAt: string;
}

export interface ClaimSubdomainRequest {
  subdomain: string;
}

// ── Clear Table / Discount / Dues ──
export interface ClearTableRequest {
  /** Bill only these orders (one party, or takeaway orders). Empty = the whole table. */
  orderIds?: string[];
  /** Loyalty points the customer uses on this bill (taken off before tax). */
  redeemPoints?: number;
  /** How the paid part was paid (cash/UPI/card…, several for a split). Their total is what's paid now. */
  payments?: PaymentSplit[];
  /** yyyy-MM-dd, saved for the birthday bonus. */
  customerDateOfBirth?: string;
  discountAmount: number;
  paidAmount: number;
  customerName?: string;
  customerMobile?: string;
  notes?: string;
}

export interface CreatePastBillRequest {
  billDate: string;
  tableId: string;
  items: PastBillItem[];
  discountAmount: number;
  paidAmount: number;
  customerName?: string;
  customerMobile?: string;
  notes?: string;
}

export interface PastBillItem {
  menuItemId: string;
  quantity: number;
}

export interface CustomerDue {
  id: string;
  customerName: string;
  customerMobile?: string;
  billNumber?: string;
  billAmount: number;
  paidAmount: number;
  dueAmount: number;
  isSettled: boolean;
  settledAt?: string;
  notes?: string;
  createdAt: string;
}

export interface CustomerDueSearchResult {
  dues: CustomerDue[];
  totalDue: number;
}

// ── AI Marketing (post writer) ──
export type PostContentType = 'dish' | 'festival' | 'offer' | 'review' | 'general';
export type PostPlatform = 'instagram' | 'facebook' | 'whatsapp';
export type PostImageMode = 'none' | 'dish-photo' | 'ai';

export interface GeneratePostRequest {
  contentType: PostContentType;
  platform: PostPlatform;
  language: 'en' | 'hi' | 'gu';
  menuItemId?: string;
  festival?: string;
  /** The real offer, typed by the owner. */
  offerDetails?: string;
  /** A real 4–5★ Google review to quote. */
  reviewId?: string;
  customPrompt?: string;
  imageMode: PostImageMode;
}

export interface MarketingPost {
  id: string;
  platform: PostPlatform;
  contentType: PostContentType;
  language?: string;
  contentText: string;
  hashtags: string[];
  imageUrl?: string;
  /** 'dish' (menu photo) or 'ai' (generated). */
  imageSource?: string;
  /** Draft or Posted (marked by the owner after sharing). */
  status: string;
  postedAt?: string;
  createdAt: string;
}

export interface PaginatedPostsResponse {
  posts: MarketingPost[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface MarketingStatus {
  aiConfigured: boolean;
  postsToday: number;
  postLimit: number;
  imagesToday: number;
  imageLimit: number;
  reviews: { id: string; authorName: string; rating: number; reviewText: string }[];
}

// ── Google Reviews ──
export interface GoogleReview {
  id: string;
  googleReviewId: string;
  authorName: string;
  rating: number;
  reviewText?: string;
  reviewCreateTime: string;
  replyText?: string;
  repliedAt?: string;
  sentiment?: string;
  sentimentThemes: string[];
  authorProfileUrl?: string;
  /** The reply is live on Google (false = saved in Tabverse only). */
  replyOnGoogle: boolean;
  replyError?: string;
}

export interface GoogleReviewSettings {
  autoSync: boolean;
  /** Alert for new reviews at or below this many stars (0 = off). */
  alertAtOrBelow: number;
  replySignature?: string;
}

export interface GoogleStatus {
  /** Tabverse's Google keys are set on the server. */
  serverConfigured: boolean;
  aiConfigured: boolean;
  connected: boolean;
  accountName?: string;
  locationId?: string;
  locationName?: string;
  lastSyncedAt?: string;
  lastError?: string;
  redirectUri: string;
  settings: GoogleReviewSettings;
}

export interface GoogleLocation {
  id: string;
  name: string;
  address?: string;
}

export interface PaginatedReviewsResponse {
  reviews: GoogleReview[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ReviewAnalytics {
  avgRating: number;
  totalReviews: number;
  sentiment: SentimentBreakdown;
  ratingDistribution: { [key: number]: number };
  commonThemes: string[];
  trend: ReviewTrend[];
}

export interface SentimentBreakdown {
  positive: number;
  neutral: number;
  negative: number;
}

export interface ReviewTrend {
  period: string;
  avgRating: number;
  reviewCount: number;
}

// ── Inventory ──
export interface InventoryItem {
  id: string;
  name: string;
  description?: string;
  category?: string;
  currentQuantity: number;
  unit: string;
  minimumQuantity: number;
  costPerUnit: number;
  supplier?: string;
  supplierContact?: string;
  lastRestockedAt?: string;
  isActive: boolean;
  isLowStock: boolean;
  totalValue: number;
  createdAt: string;
}

export interface InventoryLog {
  id: string;
  inventoryItemId: string;
  itemName: string;
  quantityChange: number;
  quantityAfter: number;
  changeType: string;
  notes?: string;
  changedBy?: string;
  createdAt: string;
}

export interface MenuItemIngredient {
  id: string;
  inventoryItemId: string;
  inventoryItemName: string;
  unit: string;
  quantityUsed: number;
  currentStock: number;
}

export interface InventorySummary {
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalInventoryValue: number;
  lowStockAlerts: InventoryItem[];
  categoryBreakdown: CategorySummary[];
}

export interface CategorySummary {
  category: string;
  itemCount: number;
  totalValue: number;
}

// ── Subscription ──
export interface SubscriptionStatusResponse {
  isTrialActive: boolean;
  isSubscriptionActive: boolean;
  requiresSubscription: boolean;
  trialDaysRemaining: number;
  plan?: string;
  cycle?: string;
  status?: string;
  expiresAt?: string;
  availableFeatures: string[];
}

export interface SubscriptionPlanDto {
  plan: string;
  cycle: string;
  price: number;
  displayName: string;
  features: string[];
}

export interface CreateRazorpaySubscriptionRequest {
  plan: string;
  cycle: string;
}

export interface CreateRazorpaySubscriptionResponse {
  subscriptionId: string;
  razorpayKeyId: string;
}

export interface VerifyPaymentRequest {
  razorpaySubscriptionId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface CancelSubscriptionRequest {
  cancelAtCycleEnd: boolean;
}

export interface UpdateSubscriptionRequest {
  plan: string;
  cycle: string;
  scheduleAtCycleEnd: boolean;
}

export interface UpdateSubscriptionResponse {
  requiresCheckout: boolean;
  subscriptionId?: string;
  razorpayKeyId?: string;
  status?: SubscriptionStatusResponse;
}

// ── Analytics overview & today dashboard ──
export interface Metric { value: number; previous: number; changePct?: number | null; }

export interface DailyPoint { date: string; revenue: number; orders: number; prevDate?: string; prevRevenue?: number; prevOrders?: number; }
export interface HeatCell { weekday: number; hour: number; orders: number; revenue: number; }
export interface HourPoint { hour: number; orders: number; revenue: number; }
export interface CategoryShare { name: string; revenue: number; quantity: number; sharePct: number; }
export interface ItemPerformance {
  menuItemId: string; name: string; category?: string; quantity: number; revenue: number;
  sharePct: number; prevQuantity: number; changePct?: number | null;
}
export interface KitchenPerformance { medianPrepMinutes: Metric; medianServeMinutes: Metric; onTimePct: Metric; measured: number; }
export interface OrderSources { qrOrders: number; qrRevenue: number; staffOrders: number; staffRevenue: number; }
export interface TablePerformance { table: string; orders: number; revenue: number; avgOrderValue: number; }
export interface DueBucket { label: string; count: number; amount: number; }
export interface Insight { icon: string; text: string; tone: 'good' | 'bad' | 'neutral'; }

export interface AnalyticsOverview {
  from: string; to: string; previousFrom: string; previousTo: string; days: number;
  revenue: Metric; orders: Metric; avgOrderValue: Metric; itemsPerOrder: Metric;
  discounts: Metric; discountRate: Metric; cancelledOrders: Metric; cancelRate: Metric; tax: Metric;
  daily: DailyPoint[]; heatmap: HeatCell[]; hourly: HourPoint[];
  categories: CategoryShare[]; topItems: ItemPerformance[]; rising: ItemPerformance[]; falling: ItemPerformance[];
  notSelling: string[]; notSellingCount: number;
  kitchen: KitchenPerformance; sources: OrderSources; tables: TablePerformance[]; duesAging: DueBucket[];
  insights: Insight[];
}

export interface CumulativePoint { hour: number; today?: number | null; lastWeek: number; }
export interface LiveStatus { pending: number; preparing: number; ready: number; served: number; occupiedTables: number; totalTables: number; oldestWaitMinutes: number; }
export interface RecentOrderRow { id: string; orderNumber: string; table: string; status: string; total: number; items: number; createdAt: string; }

export interface TodayDashboard {
  now: string; date: string; compareDate: string;
  revenue: Metric; orders: Metric; avgOrderValue: Metric; discounts: Metric;
  cumulative: CumulativePoint[]; last7Days: DailyPoint[]; last7Total: number;
  live: LiveStatus; topItems: ItemPerformance[]; recentOrders: RecentOrderRow[];
  lowStockCount: number; outOfStockCount: number; unsettledDues: number; unsettledDueCount: number; oldestDueDays: number;
  insights: Insight[];
}

// ── Inventory analytics ──
export interface InventoryDailyPoint { date: string; usedValue: number; wastedValue: number; restockedValue: number; }
export interface StockRunway { id: string; name: string; unit: string; currentQuantity: number; avgDailyUse: number; daysLeft: number; suggestedOrder: number; supplier?: string; }
export interface InventoryItemMovement { id: string; name: string; category?: string; unit: string; quantity: number; value: number; sharePct: number; }
export interface InventoryAnalytics {
  days: number; from: string; to: string;
  totalItems: number; inStock: number; lowStock: number; outOfStock: number; stockValue: number;
  itemsWithoutCost: number; itemsWithoutMinimum: number;
  usedValue: Metric; wastedValue: Metric; restockedValue: Metric; wasteRate: Metric; autoDeductions: number;
  daily: InventoryDailyPoint[]; runningOut: StockRunway[];
  topUsed: InventoryItemMovement[]; topWasted: InventoryItemMovement[]; topValue: InventoryItemMovement[];
  deadStock: InventoryItemMovement[]; deadStockValue: number;
  valueByCategory: { category: string; itemCount: number; totalValue: number }[];
  insights: Insight[];
}

// ── Notifications ──
export type NotificationSeverity = 'Info' | 'Warning' | 'Critical';
export interface AppNotification {
  id: string;
  /** LowStock, OutOfStock, StockReminder, ReservationRequest */
  type: string;
  severity: NotificationSeverity;
  title: string;
  message?: string;
  /** Admin route that deals with it. */
  link?: string;
  createdAt: string;
  updatedAt?: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
}
export interface NotificationSummary {
  unacknowledgedCount: number;
  /** Unacknowledged Warning/Critical notifications, most severe first. These blink on admin screens. */
  activeAlerts: AppNotification[];
}
export interface PaginatedNotifications { items: AppNotification[]; totalCount: number; page: number; pageSize: number; }

// ── Print Station ──
export interface KotTicketItem { name: string; quantity: number; modifiers?: string; notes?: string; isParcel?: boolean; }
export interface KotTicket {
  jobId: string;
  orderId: string;
  orderNumber: string;
  orderType: 'DineIn' | 'Takeaway' | 'RoomService';
  /** Table number, takeaway token or room number. */
  destination: string;
  specialInstructions?: string;
  createdAt: string;
  copies: number;
  isReprint: boolean;
  items: KotTicketItem[];
}

// ── Hotel ──
export interface StayResponse {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  guestMobile?: string;
  /** Room QR orders need it; tell the guest at check-in. */
  pin?: string;
  status: 'Active' | 'CheckedOut';
  checkInAt: string;
  expectedCheckOutAt?: string;
  checkedOutAt?: string;
  billNumber?: string;
  notes?: string;
}
export interface RoomResponse {
  id: string;
  roomNumber: string;
  floor?: string;
  roomType?: string;
  isActive: boolean;
  stay?: StayResponse;
  /** Unbilled charges of the current stay. */
  openBalance: number;
  openOrderCount: number;
}
export interface RoomRequest { roomNumber: string; floor?: string; roomType?: string; isActive: boolean; }
export interface CheckInRequest { guestName: string; guestMobile?: string; expectedCheckOutAt?: string; requirePin: boolean; notes?: string; }
export interface FolioResponse { stay: StayResponse; orders: OrderResponse[]; openBalance: number; }
export interface CheckOutResponse { stay: StayResponse; bill?: TableSessionSummary; }
export interface PublicRoomResponse {
  roomId: string;
  tenantId: string;
  roomNumber: string;
  checkedIn: boolean;
  pinRequired: boolean;
  guestFirstName?: string;
  roomServiceEnabled: boolean;
}

// ── Loyalty & customers ──
export interface LoyaltyLookup {
  enabled: boolean;
  customerId?: string;
  customerName?: string;
  pointsBalance: number;
  pointValue: number;
  minRedeemPoints: number;
  maxRedeemPercent: number;
  hasDateOfBirth: boolean;
  birthdayBonusOn: boolean;
  visitCount: number;
}
export interface CustomerListItem {
  id: string;
  customerName: string;
  customerMobile: string;
  dateOfBirth?: string;
  pointsBalance: number;
  visitCount: number;
  totalSpent: number;
  lastVisitAt?: string;
  createdAt: string;
}
export interface CustomerList {
  items: CustomerListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  members: number;
  pointsOutstanding: number;
  outstandingValue: number;
  pointsRedeemedThisMonth: number;
  repeatCustomerPercent: number;
}
export interface LoyaltyTransaction {
  id: string;
  /** Earn, Redeem, Expire, Bonus, Adjust, Reverse */
  type: string;
  points: number;
  balanceAfter: number;
  billNumber?: string;
  note?: string;
  createdBy?: string;
  createdAt: string;
}

// ── Walkie-talkie ──
export type WalkieChannel = 'All' | 'Kitchen' | 'Floor' | 'Counter' | 'Hotel' | 'Direct';
export interface WalkieMessage {
  id: string;
  senderUserId: string;
  senderName: string;
  senderRole: string;
  channel: WalkieChannel;
  recipientUserId?: string;
  recipientName?: string;
  /** Quick call key; each device reads it aloud in its own language. */
  quickKey?: string;
  quickTable?: string;
  hasAudio: boolean;
  durationMs: number;
  createdAt: string;
}
export interface WalkieContact { id: string; name: string; role: string; }

// ── Accounting (Tally) ──
export type PaymentAccountKind = 'Cash' | 'Upi' | 'Card' | 'Bank';
/** Where money goes: cash drawer, a UPI/bank account, a card machine. */
export interface PaymentAccount { key: string; label: string; kind: PaymentAccountKind; ledger: string; }
/** Amount paid into one account; several for a split payment. */
export interface PaymentSplit { accountKey: string; amount: number; }
export interface AccountingLedgers {
  sales: string; packing: string; cgst: string; sgst: string; serviceCharge: string; discount: string;
  loyaltyDiscount: string; roundOff: string; salary: string; purchases: string; inputCgst: string; inputSgst: string; inputIgst: string;
}
export interface AccountingSettings {
  gstin?: string;
  stateName?: string;
  paymentAccounts: PaymentAccount[];
  ledgers: AccountingLedgers;
  /** Account salaries paid by UPI/bank come from. */
  salaryBankAccountKey?: string;
}
export interface AccountingDay {
  date: string; bills: number; sales: number; packing: number; cgst: number; sgst: number; serviceCharge: number;
  discounts: number; loyaltyDiscount: number; billTotal: number;
  /** Money in at billing, by payment account label. */
  received: Record<string, number>;
  udhaarGiven: number; udhaarReceived: number; refunds: number; salaries: number; purchases: number; supplierPayments: number;
  /** Sales voucher difference booked to Round Off (should be paise). */
  roundOff: number;
}
export interface AccountingSummary { days: AccountingDay[]; total: AccountingDay; warnings: string[]; }
export interface PurchaseBillRequest {
  supplierName: string; supplierGstin?: string; invoiceNumber: string;
  /** yyyy-MM-dd */
  invoiceDate: string;
  description?: string; expenseLedger?: string;
  taxableAmount: number; cgst: number; sgst: number; igst: number;
  /** Paid now from this account; empty = on credit. */
  paidAccountKey?: string;
}
export interface PurchaseBill extends PurchaseBillRequest { id: string; totalAmount: number; paidAt?: string; }

// ── Ask AI (restaurant assistant) ──
export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantAnswer {
  answer: string;
  /** Which data the answer used (e.g. "sales", "inventory"). */
  sources: string[];
  questionsLeftToday: number;
}
