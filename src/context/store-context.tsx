"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  CartItem,
  FrameProduct,
  IssueRecord,
  OrderRecord,
  OrderStatus,
  PhotoAsset,
  SavedDesign,
  StoreSettings,
  Supplier,
  SupplierPaymentRecord,
  UserRole,
} from "@/types";
import {
  DEFAULT_STORE_SETTINGS,
  FRAME_PRODUCTS,
  INITIAL_ISSUES,
  INITIAL_ORDERS,
  INTERNAL_SUPPLIERS,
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
  settings: StoreSettings;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  cart: CartItem[];
  addToCart: (design: SavedDesign, quantity?: number) => void;
  updateCartQty: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  savedPhotos: PhotoAsset[];
  addSavedPhoto: (photo: PhotoAsset) => void;
  removeSavedPhoto: (photoId: string) => void;
  savedDesigns: SavedDesign[];
  saveDesign: (design: SavedDesign) => void;
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  assignOrderSupplier: (orderId: string, supplierId: string, supplierName: string) => void;
  markOrderDispatched: (orderId: string, expectedReadyAt?: string, notes?: string) => void;
  suppliers: Supplier[];
  addSupplier: (supplier: Supplier) => void;
  supplierPayments: SupplierPaymentRecord[];
  markSupplierPaymentPaid: (paymentId: string, reference: string) => void;
  issues: IssueRecord[];
  addIssue: (issue: IssueRecord) => void;
  updateIssueStatus: (issueId: string, status: IssueRecord["status"]) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = "frameyourpics_state_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>({
    id: "usr-demo-admin",
    email: "michael@frameyourpics.com",
    fullName: "Michael",
    phone: "+234 803 123 4567",
    role: "admin",
  });
  const [products, setProducts] = useState<FrameProduct[]>(FRAME_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedPhotos, setSavedPhotos] = useState<PhotoAsset[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INTERNAL_SUPPLIERS);
  const [supplierPayments, setSupplierPayments] =
    useState<SupplierPaymentRecord[]>(SUPPLIER_PAYMENTS);
  const [issues, setIssues] = useState<IssueRecord[]>(INITIAL_ISSUES);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.settings) setSettings(parsed.settings);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.savedPhotos)) setSavedPhotos(parsed.savedPhotos);
        if (Array.isArray(parsed.savedDesigns)) setSavedDesigns(parsed.savedDesigns);
        if (Array.isArray(parsed.orders) && parsed.orders.length > 0) {
          setOrders(parsed.orders);
        }
        if (Array.isArray(parsed.suppliers) && parsed.suppliers.length > 0) {
          setSuppliers(parsed.suppliers);
        }
        if (Array.isArray(parsed.supplierPayments)) {
          setSupplierPayments(parsed.supplierPayments);
        }
        if (Array.isArray(parsed.issues)) setIssues(parsed.issues);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings,
          cart,
          savedPhotos,
          savedDesigns,
          orders,
          suppliers,
          supplierPayments,
          issues,
        })
      );
    } catch {
      // Ignore quota errors (e.g., very large data URLs)
    }
  }, [
    hydrated,
    settings,
    cart,
    savedPhotos,
    savedDesigns,
    orders,
    suppliers,
    supplierPayments,
    issues,
  ]);

  const loginDemo = (email: string, fullName: string, role: UserRole = "customer") => {
    setUser({
      id: `usr-${Date.now()}`,
      email,
      fullName,
      phone: "+234 803 000 0000",
      role,
    });
  };

  const logout = () => setUser(null);

  const updateSettings = (patch: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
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
  };

  const removeSavedPhoto = (photoId: string) => {
    setSavedPhotos((prev) => prev.filter((p) => p.id !== photoId));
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
  };

  const assignOrderSupplier = (
    orderId: string,
    supplierId: string,
    supplierName: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, supplierId, supplierName } : o))
    );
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
  };

  const addSupplier = (supplier: Supplier) => {
    setSuppliers((prev) => [supplier, ...prev]);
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
  };

  const addIssue = (issue: IssueRecord) => {
    setIssues((prev) => [issue, ...prev]);
  };

  const updateIssueStatus = (issueId: string, status: IssueRecord["status"]) => {
    setIssues((prev) =>
      prev.map((i) => (i.id === issueId ? { ...i, status } : i))
    );
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        loginDemo,
        logout,
        products,
        setProducts,
        settings,
        updateSettings,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        savedPhotos,
        addSavedPhoto,
        removeSavedPhoto,
        savedDesigns,
        saveDesign,
        orders,
        addOrder,
        updateOrderStatus,
        assignOrderSupplier,
        markOrderDispatched,
        suppliers,
        addSupplier,
        supplierPayments,
        markSupplierPaymentPaid,
        issues,
        addIssue,
        updateIssueStatus,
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
