import type { PhotoAsset } from "@/types";

const DB_NAME = "frameyourpics_hd_vault";
const STORE_NAME = "hd_originals";

function openHdVault(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveOriginalBlobLocally(key: string, file: Blob): Promise<void> {
  try {
    const db = await openHdVault();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(file, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback if private browsing restricts IndexedDB
  }
}

export async function getOriginalBlobLocally(key: string): Promise<Blob | null> {
  try {
    const db = await openHdVault();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

/**
 * Generates a lightweight compressed UI preview DataURL (<= 1000px) so previews stay 60fps
 * and persist across browser sessions, while keeping the RAW File 100% untouched for HD printing!
 */
function buildFastUiPreview(file: File): Promise<{
  previewUrl: string;
  widthPx: number;
  heightPx: number;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const widthPx = img.naturalWidth;
      const heightPx = img.naturalHeight;

      try {
        const maxDim = 1000;
        const scale = Math.min(1, maxDim / Math.max(widthPx, heightPx));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(widthPx * scale));
        canvas.height = Math.max(1, Math.round(heightPx * scale));
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/webp", 0.85);
          URL.revokeObjectURL(objectUrl);
          resolve({ previewUrl: dataUrl, widthPx, heightPx });
          return;
        }
      } catch {
        // Fallback to objectUrl
      }
      resolve({ previewUrl: objectUrl, widthPx, heightPx });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image dimensions. Please upload a valid JPG, PNG, or WebP photo."));
    };
    img.src = objectUrl;
  });
}

/**
 * Dual-stream HD Upload:
 * 1) Uploads the UNTOUCHED, bit-for-bit original HD File directly to private Cloudflare R2 (when configured)
 *    and vaults the exact untouched binary Blob in IndexedDB for instant local HD verification.
 * 2) Returns a fast lightweight preview URL for smooth UI framing across all product pages.
 */
export async function uploadCustomerHdPhoto(file: File): Promise<PhotoAsset> {
  if (file.size > 50 * 1024 * 1024) {
    throw new Error("File exceeds 50 MB limit. Please upload an image under 50 MB.");
  }

  const { previewUrl, widthPx, heightPx } = await buildFastUiPreview(file);

  let storageKey = `originals/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  let isCloudR2 = false;

  try {
    const res = await fetch("/api/storage/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || "image/jpeg",
        fileSizeBytes: file.size,
        folder: "originals",
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.key) storageKey = data.key;
      if (!data.isMock && data.uploadUrl) {
        const putRes = await fetch(data.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "image/jpeg" },
          body: file, // Untouched original HD bytes!
        });
        if (putRes.ok) isCloudR2 = true;
      }
    }
  } catch {
    // Local HD IndexedDB vault remains available
  }

  await saveOriginalBlobLocally(storageKey, file);

  return {
    id: `ph-${Date.now()}`,
    storageKey,
    previewUrl,
    originalFilename: file.name,
    widthPx,
    heightPx,
    mimeType: file.type || "image/jpeg",
    fileSizeBytes: file.size,
    isCloudR2,
    createdAt: new Date().toISOString(),
  };
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "HD Original";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

/**
 * Downloads the untouched original HD print file for operator QC or vendor fulfilment.
 */
export async function triggerOriginalHdDownload(params: {
  storageKey?: string;
  filename?: string;
}): Promise<{ url: string | null; source: "r2" | "vault" | "unavailable" }> {
  const filename = params.filename || "FrameYourPics-Original-HD.jpg";
  if (!params.storageKey) return { url: null, source: "unavailable" };

  // 1. Try private Cloudflare R2 7-day signed URL first
  try {
    const res = await fetch(
      `/api/storage/download?key=${encodeURIComponent(params.storageKey)}&filename=${encodeURIComponent(filename)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (!data.isMock && data.downloadUrl) {
        window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
        return { url: data.downloadUrl, source: "r2" };
      }
    }
  } catch {
    // Fall back to local IndexedDB HD vault
  }

  // 2. Local IndexedDB untouched binary Blob fallback
  const localBlob = await getOriginalBlobLocally(params.storageKey);
  if (localBlob) {
    const blobUrl = URL.createObjectURL(localBlob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    return { url: blobUrl, source: "vault" };
  }

  return { url: null, source: "unavailable" };
}
