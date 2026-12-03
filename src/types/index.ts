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
  costPrice: number; // Hidden from customers in public APIs
  sellingPrice: number; // Framed print price (NGN)
  emptyFramePrice: number; // Empty frame only price (NGN)
  isAvailable: boolean;
}

export interface FrameProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  material: "Wood" | "Metal" | "PVC";
  style: "Classic" | "Contemporary" | "Minimalist" | "Floating" | "Gallery";
  colour: string;
  colourHex: string;
  borderGradient?: string;
  frameWidthMm: number;
  frameDepthMm: number;
  rebateMm: number;
  images: string[];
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
}

export interface StoreSettings {
  brandName: string;
  vatEnabled: boolean;
  vatRate: number; // e.g., 7.5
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
  photoFilename: string | null;
  photoWidthPx: number;
  photoHeightPx: number;
  productId: string;
  productSlug: string;
  productName: string;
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
