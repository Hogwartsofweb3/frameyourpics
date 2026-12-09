export type UserRole = "customer" | "staff" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "order_received"
  | "confirmed"
  | "in_production"
  | "quality_check"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export type FulfilmentRoute = "hub" | "direct" | "hybrid";

export type FulfilmentStatus =
  | "awaiting_dispatch"
  | "dispatched"
  | "vendor_confirmed"
  | "in_production"
  | "ready_for_qc"
  | "completed"
  | "reassigned"
  | "cancelled";

export type DpiRating = "excellent" | "good" | "fair" | "low";

export interface FrameVariant {
  id: string;
  productId: string;
  sku: string;
  sizeLabel: string;
  innerWidthMm: number;
  innerHeightMm: number;
  weightKg: number;
  costPrice: number;
  sellingPrice: number;
  emptyFramePrice: number;
  isAvailable: boolean;
}

export interface FrameAperture {
  /** Normalized 0..1 coordinates of the inner photo window inside the studio frame image */
  x: number;
  y: number;
  w: number;
  h: number;
  imgAspect: number; // width / height of the frame WebP image
}

export interface FrameProduct {
  id: string;
  code: string; // e.g. FYP-01 .. FYP-33 for 1:1 dimension mapping
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  material: "Wood" | "Metal" | "Ornate Hardwood";
  style: "Classic" | "Contemporary" | "Minimalist" | "Ornate" | "Gallery" | "Panoramic";
  colour: string;
  colourHex: string;
  accentHex?: string;
  frameWidthMm: number;
  frameDepthMm: number;
  rebateMm: number;
  images: string[];
  aperture?: FrameAperture;
  primarySupplierId?: string;
  backupSupplierId?: string;
  leadTimeDays: number;
  allowEmptyFrame: boolean;
  isFeatured: boolean;
  status: "active" | "draft" | "archived";
  variants: FrameVariant[];
}

export interface MatOption {
  id: string;
  name: string;
  colourName: string;
  colourHex: string;
  widthMm: number;
  costPrice: number;
  sellingPrice: number;
  isAvailable: boolean;
}

export interface GlassOption {
  id: string;
  name: string;
  description: string;
  isAntiGlare: boolean;
  isAcrylic: boolean;
  costPrice: number;
  sellingPrice: number;
  isAvailable: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  region: string;
  lgas: string[];
  feeNgn: number;
  freeThresholdNgn: number | null;
  estimatedDays: string;
  isPickup: boolean;
  isActive?: boolean;
}

export interface StoreSettings {
  brandName: string;
  vatEnabled: boolean;
  vatRate: number;
  defaultMarginPercent: number;
  supportWhatsapp: string;
  supportEmail: string;
  hubAddress: string;
  lowDpiBlockCheckout: boolean;
}

export interface PhotoAsset {
  id: string;
  storageKey: string;
  previewUrl: string;
  originalFilename: string;
  widthPx: number;
  heightPx: number;
  mimeType: string;
  fileSizeBytes: number;
  isCloudR2?: boolean;
  createdAt: string;
}

export interface CropParams {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface SavedDesign {
  id: string;
  photoUrl: string | null;
  photoStorageKey?: string | null;
  photoFilename: string | null;
  photoWidthPx: number;
  photoHeightPx: number;
  photoFileSizeBytes?: number;
  productId: string;
  productSlug: string;
  productName: string;
  frameImageUrl?: string;
  frameColorHex: string;
  variantId: string;
  sizeLabel: string;
  innerWidthMm: number;
  innerHeightMm: number;
  matId: string | null;
  matName: string;
  matColorHex: string;
  matWidthMm: number;
  glassId: string;
  glassName: string;
  isEmptyFrame: boolean;
  crop: CropParams;
  effectiveDpi: number | null;
  unitPrice: number;
  previewDataUrl?: string;
  createdAt: string;
}

export interface CartItem {
  id: string;
  design: SavedDesign;
  quantity: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  whatsapp: string;
  email: string;
  location: string;
  specialities: string;
  leadTimeDays: number;
  reliabilityScore: number;
  paymentTerms: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  status: "active" | "paused" | "inactive";
}

export interface OrderEvent {
  id: string;
  status: OrderStatus;
  title: string;
  note?: string;
  createdAt: string;
}

export interface OrderItemRecord {
  id: string;
  productName: string;
  productCode?: string;
  productSlug?: string;
  frameImageUrl?: string;
  sizeLabel: string;
  dimensionsMm: string;
  matLabel: string;
  glassLabel: string;
  isEmptyFrame: boolean;
  quantity: number;
  sellingPrice: number;
  costPriceSnapshot: number;
  previewUrl?: string;
  printFileName?: string;
  printFileKey?: string;
  printWidthPx?: number;
  printHeightPx?: number;
  printFileSizeBytes?: number;
  effectiveDpi?: number | null;
  frameColorHex: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: {
    line1: string;
    lgaArea: string;
    city: string;
    state: string;
  };
  subtotal: number;
  deliveryFee: number;
  vatRateSnapshot: number;
  vatAmount: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  estimatedDelivery: string;
  createdAt: string;
  items: OrderItemRecord[];
  events: OrderEvent[];
  supplierId?: string;
  supplierName?: string;
  fulfilmentRoute: FulfilmentRoute;
  fulfilmentStatus: FulfilmentStatus;
  dispatchedAt?: string;
  confirmedAt?: string;
  expectedReadyAt?: string;
  courier?: string;
  trackingRef?: string;
  proofOfDeliveryUrl?: string;
  internalNotes?: string;
}

export interface SupplierPaymentRecord {
  id: string;
  transactionCode: string;
  supplierId: string;
  supplierName: string;
  orderNumber: string;
  amountNgn: number;
  status: "owed" | "paid";
  paymentDateLabel: string;
  paymentReference?: string;
}

export interface CustomerReview {
  id: string;
  productId: string;
  orderNumber?: string;
  reviewerName: string;
  rating: number;
  comment: string;
  dateLabel: string;
  isVerified: boolean;
  photos?: string[];
}

export interface IssueRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  supplierName: string;
  reason: string;
  description: string;
  status: "open" | "under_review" | "remake_ordered" | "refunded" | "resolved";
  refundAmountNgn: number;
  createdAt: string;
}

export interface StaffAccount {
  id: string;
  fullName: string;
  email: string;
  role: "admin" | "staff";
  active: boolean;
  addedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  detail: string;
  createdAt: string;
}
