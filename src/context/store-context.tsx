"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  AuditLogEntry,
  CartItem,
  CustomerReview,
  DeliveryZone,
  FrameProduct,
  FulfilmentRoute,
  GlassOption,
  IssueRecord,
  MatOption,
  OrderRecord,
  OrderStatus,
  PhotoAsset,
  SavedDesign,
  StaffAccount,
  StoreSettings,
  Supplier,
  SupplierPaymentRecord,
  UserRole,
} from "@/types";
import {
  CUSTOMER_REVIEWS,
  DEFAULT_STORE_SETTINGS,
  DELIVERY_ZONES,
  FRAME_PRODUCTS,
  GLASS_OPTIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_ISSUES,
  INITIAL_ORDERS,
  INITIAL_STAFF,
  INTERNAL_SUPPLIERS,
  MAT_OPTIONS,
  SUPPLIER_PAYMENTS,
} from "@/lib/mock-data";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
}

interface StoreContextValue {
  user: AuthUser | null;
  loginDemo: (email: string, fullName: string, role?: UserRole) => void;
  logout: () => void;
  products: FrameProduct[];
  setProducts: React.Dispatch<React.SetStateAction<FrameProduct[]>>;
  matOptions: MatOption[];
  setMatOptions: React.Dispatch<React.SetStateAction<MatOption[]>>;
  glassOptions: GlassOption[];
  setGlassOptions: React.Dispatch<React.SetStateAction<GlassOption[]>>;
  deliveryZones: DeliveryZone[];
  setDeliveryZones: React.Dispatch<React.SetStateAction<DeliveryZone[]>>;
  settings: StoreSettings;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  cart: CartItem[];
  addToCart: (design: SavedDesign, quantity?: number) => void;
  updateCartQty: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  savedPhotos: PhotoAsset[];
  activePhoto: PhotoAsset | null;
  setActivePhoto: (photo: PhotoAsset | null) => void;
  addSavedPhoto: (photo: PhotoAsset) => void;
  removeSavedPhoto: (photoId: string) => void;
  savedDesigns: SavedDesign[];
  saveDesign: (design: SavedDesign) => void;
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  updateOrderShipment: (
    orderId: string,
    patch: {
      fulfilmentRoute?: FulfilmentRoute;
      courier?: string;
      trackingRef?: string;
      proofOfDeliveryUrl?: string;
    }
  ) => void;
  assignOrderSupplier: (orderId: string, supplierId: string, supplierName: string) => void;
  markOrderDispatched: (orderId: string, expectedReadyAt?: string, notes?: string) => void;
  suppliers: Supplier[];
  addSupplier: (supplier: Supplier) => void;
  supplierPayments: SupplierPaymentRecord[];
  markSupplierPaymentPaid: (paymentId: string, reference: string) => void;
  issues: IssueRecord[];
  addIssue: (issue: IssueRecord) => void;
  updateIssueStatus: (issueId: string, status: IssueRecord["status"], refundAmountNgn?: number) => void;
  reviews: CustomerReview[];
  addReview: (review: CustomerReview) => void;
  staffAccounts: StaffAccount[];
  setStaffAccounts: React.Dispatch<React.SetStateAction<StaffAccount[]>>;
  auditLogs: AuditLogEntry[];
  logAudit: (action: string, entity: string, detail: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

// Bumped to v4 to apply verified support email and cleaned defaults
const STORAGE_KEY = "frameyourpics_state_v4";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [products, setProducts] = useState<FrameProduct[]>(FRAME_PRODUCTS);
  const [matOptions, setMatOptions] = useState<MatOption[]>(MAT_OPTIONS);
  const [glassOptions, setGlassOptions] = useState<GlassOption[]>(GLASS_OPTIONS);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(DELIVERY_ZONES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedPhotos, setSavedPhotos] = useState<PhotoAsset[]>([]);
  const [activePhoto, setActivePhoto] = useState<PhotoAsset | null>(null);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INTERNAL_SUPPLIERS);
  const [supplierPayments, setSupplierPayments] =
    useState<SupplierPaymentRecord[]>(SUPPLIER_PAYMENTS);
  const [issues, setIssues] = useState<IssueRecord[]>(INITIAL_ISSUES);
  const [reviews, setReviews] = useState<CustomerReview[]>(CUSTOMER_REVIEWS);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(INITIAL_STAFF);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) setUser(parsed.user);
        if (Array.isArray(parsed.products) && parsed.products.length >= 33) {
          setProducts(parsed.products);
        }
        if (Array.isArray(parsed.matOptions)) setMatOptions(parsed.matOptions);
        if (Array.isArray(parsed.glassOptions)) setGlassOptions(parsed.glassOptions);
        if (Array.isArray(parsed.deliveryZones)) setDeliveryZones(parsed.deliveryZones);
        if (parsed.settings) setSettings(parsed.settings);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.savedPhotos)) {
          setSavedPhotos(parsed.savedPhotos);
          if (parsed.activePhoto) {
            setActivePhoto(parsed.activePhoto);
          } else if (parsed.savedPhotos.length > 0) {
            setActivePhoto(parsed.savedPhotos[0]);
          }
        }
        if (Array.isArray(parsed.savedDesigns)) setSavedDesigns(parsed.savedDesigns);
        if (Array.isArray(parsed.orders) && parsed.orders.length > 0) setOrders(parsed.orders);
        if (Array.isArray(parsed.suppliers) && parsed.suppliers.length > 0) {
          setSuppliers(parsed.suppliers);
        }
        if (Array.isArray(parsed.supplierPayments)) setSupplierPayments(parsed.supplierPayments);
        if (Array.isArray(parsed.issues)) setIssues(parsed.issues);
        if (Array.isArray(parsed.reviews)) setReviews(parsed.reviews);
        if (Array.isArray(parsed.staffAccounts)) setStaffAccounts(parsed.staffAccounts);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const mapSessionUser = (sbUser: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    }): AuthUser => {
      const email = sbUser.email || "";
      const metaName =
        (sbUser.user_metadata?.full_name as string) ||
        (sbUser.user_metadata?.name as string) ||
        email.split("@")[0] ||
        "Customer";
      const matchedStaff = INITIAL_STAFF.find(
        (s) => s.email.toLowerCase() === email.toLowerCase() && s.active
      );
      return {
        id: sbUser.id,
        email,
        fullName: metaName,
        phone: (sbUser.user_metadata?.phone as string) || "",
        role: matchedStaff?.role || "customer",
      };
    };

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(mapSessionUser(data.user));
      } else {
        setUser((prev) => (prev?.role === "admin" || prev?.role === "staff" ? prev : null));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(mapSessionUser(session.user));
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          products,
          matOptions,
          glassOptions,
          deliveryZones,
          settings,
          cart,
          savedPhotos,
          activePhoto,
          savedDesigns,
          orders,
          suppliers,
          supplierPayments,
          issues,
          reviews,
          staffAccounts,
          auditLogs,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    user,
    products,
    matOptions,
    glassOptions,
    deliveryZones,
    settings,
    cart,
    savedPhotos,
    activePhoto,
    savedDesigns,
    orders,
    suppliers,
    supplierPayments,
    issues,
    reviews,
    staffAccounts,
    auditLogs,
  ]);

  const logAudit = (action: string, entity: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actorName: user?.fullName || "System",
        action,
        entity,
        detail,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const loginDemo = (email: string, fullName: string, role: UserRole = "customer") => {
    setUser({
      id: `usr-${Date.now()}`,
      email,
      fullName,
      phone: "+234 803 000 0000",
      role,
    });
  };

  const logout = () => {
    setUser(null);
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      supabase?.auth.signOut().catch(() => {});
    }
  };

  const updateSettings = (patch: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    logAudit("SETTINGS_UPDATED", "store_settings", `Updated settings: ${Object.keys(patch).join(", ")}`);
    fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const addToCart = (design: SavedDesign, quantity = 1) => {
    setCart((prev) => [
      ...prev,
      { id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, design, quantity },
    ]);
  };

  const updateCartQty = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const addSavedPhoto = (photo: PhotoAsset) => {
    setSavedPhotos((prev) => [photo, ...prev]);
    setActivePhoto(photo);
  };

  const removeSavedPhoto = (photoId: string) => {
    setSavedPhotos((prev) => prev.filter((p) => p.id !== photoId));
    setActivePhoto((prev) => (prev?.id === photoId ? null : prev));
  };

  const saveDesign = (design: SavedDesign) => {
    setSavedDesigns((prev) => {
      const exists = prev.some((d) => d.id === design.id);
      return exists
        ? prev.map((d) => (d.id === design.id ? design : d))
        : [design, ...prev];
    });
  };

  const addOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    logAudit("ORDER_CREATED", `orders/${order.orderNumber}`, `Order ${order.orderNumber} placed by ${order.customerName}`);
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        address: order.address,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        vatRateSnapshot: order.vatRateSnapshot,
        vatAmount: order.vatAmount,
        discount: order.discount,
        total: order.total,
        estimatedDelivery: order.estimatedDelivery,
        paymentStatus: order.paymentStatus === "paid" ? "paid" : "pending",
        items: order.items,
      }),
    }).catch(() => {});
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    const labels: Record<OrderStatus, string> = {
      pending_payment: "Awaiting payment",
      order_received: "Order received & verified",
      confirmed: "Order confirmed & assigned to artisan workshop",
      in_production: "Handcrafting in progress at partner workshop",
      quality_check: "Undergoing FrameYourPics alignment & glass quality check",
      out_for_delivery: "Dispatched via courier — out for delivery",
      delivered: "Delivered to customer",
      cancelled: "Order cancelled",
      refunded: "Order refunded via Paystack",
    };

    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status,
          events: [
            ...order.events,
            {
              id: `ev-${Date.now()}`,
              status,
              title: note || labels[status],
              createdAt: new Date().toISOString(),
            },
          ],
        };
      })
    );
    logAudit("ORDER_STATUS", `orders/${orderId}`, `Changed order status to ${status}`);
    fetch(`/api/orders/${encodeURIComponent(targetOrder?.orderNumber || orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note: note || labels[status] }),
    }).catch(() => {});
  };

  const updateOrderShipment = (
    orderId: string,
    patch: {
      fulfilmentRoute?: FulfilmentRoute;
      courier?: string;
      trackingRef?: string;
      proofOfDeliveryUrl?: string;
    }
  ) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o))
    );
    logAudit(
      "SHIPMENT_UPDATED",
      `orders/${orderId}`,
      `Updated shipment route/tracking (${patch.courier || ""} ${patch.trackingRef || ""})`
    );
    fetch(`/api/orders/${encodeURIComponent(targetOrder?.orderNumber || orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const assignOrderSupplier = (
    orderId: string,
    supplierId: string,
    supplierName: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, supplierId, supplierName } : o))
    );
    logAudit("SUPPLIER_ASSIGNED", `orders/${orderId}`, `Assigned workshop: ${supplierName}`);
  };

  const markOrderDispatched = (
    orderId: string,
    expectedReadyAt?: string,
    notes?: string
  ) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: o.status === "order_received" ? "confirmed" : o.status,
              fulfilmentStatus: "dispatched",
              dispatchedAt: now,
              expectedReadyAt: expectedReadyAt || o.expectedReadyAt,
              internalNotes: notes ?? o.internalNotes,
              events: [
                ...o.events,
                {
                  id: `ev-${Date.now()}`,
                  status: "confirmed",
                  title: `Order sheet dispatched to ${o.supplierName || "partner workshop"}`,
                  createdAt: now,
                },
              ],
            }
          : o
      )
    );
    logAudit("ORDER_DISPATCHED", `orders/${orderId}`, `Dispatched order sheet to workshop`);
  };

  const addSupplier = (supplier: Supplier) => {
    setSuppliers((prev) => [supplier, ...prev]);
    logAudit("SUPPLIER_ADDED", `suppliers/${supplier.id}`, `Added supplier ${supplier.name}`);
  };

  const markSupplierPaymentPaid = (paymentId: string, reference: string) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    setSupplierPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? { ...p, status: "paid", paymentDateLabel: today, paymentReference: reference }
          : p
      )
    );
    logAudit("SUPPLIER_PAID", `supplier_payments/${paymentId}`, `Settled payment ref ${reference}`);
  };

  const addIssue = (issue: IssueRecord) => {
    setIssues((prev) => [issue, ...prev]);
    logAudit("ISSUE_REPORTED", `issues/${issue.id}`, `Issue reported on ${issue.orderNumber}`);
  };

  const updateIssueStatus = (
    issueId: string,
    status: IssueRecord["status"],
    refundAmountNgn?: number
  ) => {
    setIssues((prev) =>
      prev.map((i) =>
        i.id === issueId
          ? {
              ...i,
              status,
              refundAmountNgn: refundAmountNgn ?? i.refundAmountNgn,
            }
          : i
      )
    );
    logAudit("ISSUE_UPDATED", `issues/${issueId}`, `Updated issue resolution to ${status}`);
  };

  const addReview = (review: CustomerReview) => {
    setReviews((prev) => [review, ...prev]);
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        loginDemo,
        logout,
        products,
        setProducts,
        matOptions,
        setMatOptions,
        glassOptions,
        setGlassOptions,
        deliveryZones,
        setDeliveryZones,
        settings,
        updateSettings,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        savedPhotos,
        activePhoto,
        setActivePhoto,
        addSavedPhoto,
        removeSavedPhoto,
        savedDesigns,
        saveDesign,
        orders,
        addOrder,
        updateOrderStatus,
        updateOrderShipment,
        assignOrderSupplier,
        markOrderDispatched,
        suppliers,
        addSupplier,
        supplierPayments,
        markSupplierPaymentPaid,
        issues,
        addIssue,
        updateIssueStatus,
        reviews,
        addReview,
        staffAccounts,
        setStaffAccounts,
        auditLogs,
        logAudit,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
