import { createHash } from "node:crypto";
import { CATALOG_TREE, flattenCatalogTree } from "./catalog-tree";
import {
  CATALOG_CLASSIFICATION_VERSION,
  canonicalizeCatalogGroupSlug,
  catalogTextMatchesPhrase,
  classifyCatalogProduct,
  isCatalogIndexRecord,
  type CatalogClassification
} from "./catalog-classifier";

export {
  CATALOG_TREE,
  flattenCatalogTree,
  type CatalogTreeCategory,
  type CatalogTreeColumn,
  type CatalogTreeLeaf
} from "./catalog-tree";
export {
  CATALOG_CLASSIFICATION_VERSION,
  canonicalizeCatalogGroupSlug,
  catalogTextMatchesPhrase,
  classifyCatalogProduct,
  isCatalogIndexRecord,
  normalizeCatalogText,
  type CatalogClassification,
  type CatalogClassificationMethod,
  type ClassifiableCatalogProduct
} from "./catalog-classifier";
export {
  EUROMIX_BUYING_DISCOUNT_RATE,
  EUROMIX_PORTAL_PRICE_MULTIPLIER,
  EUROMIX_PROFIT_RATE,
  EUROMIX_VAT_RATE,
  calculateEuromixPortalSalePrice
} from "./euromix-pricing";

export type ProductStatus = "DRAFT" | "ACTIVE" | "PASSIVE";
export type PriceApprovalStatus = "APPROVED" | "NO_PRICE" | "NEEDS_REVIEW";
export type PriceDisplayMode = "HIDDEN_UNTIL_DEALER" | "CONTACT_REP";
export type StockStatus = "in_stock" | "low_stock" | "incoming" | "out_of_stock";

const PRODUCT_IMAGE_RENDER_VERSION = "square-v1";

export interface ImportedSupplierProduct {
  sourceKey: string;
  sourceName: string;
  externalId: string;
  sku: string;
  barcode?: string;
  manufacturerCode?: string;
  productName: string;
  brandName: string;
  categoryPath: string[];
  categoryName?: string;
  unitType: string;
  taxRate: string;
  currency: string;
  listPrice: string;
  stockQuantity: number;
  stockStatus: StockStatus;
  stockQuantityKnown?: boolean;
  expectedStockAt?: string;
  warehouseStocks?: Array<{ warehouse: string; quantity: number }>;
  description?: string;
  technicalSpecs?: Array<{ label: string; value: string }>;
  minOrder?: number;
  packageQuantity?: number;
  cartonQuantity?: number;
  palletQuantity?: number;
  warrantyMonths?: number;
  imageUrl?: string;
  galleryImages?: string[];
  sourceUrl?: string;
  quoteOnly?: boolean;
  priceVisibleToPublic: false;
}

export interface CatalogProductRecord {
  id: string;
  sourceKey: string;
  sourceName: string;
  externalId: string;
  sku: string;
  slug: string;
  barcode?: string;
  manufacturerCode?: string;
  name: string;
  brand: string;
  categoryPath: string[];
  category: string;
  catalogClassification?: CatalogClassification;
  unitType: string;
  taxRate: string;
  currency: string;
  listPrice: string;
  stockQuantity: number;
  stockStatus: StockStatus;
  stockQuantityKnown?: boolean;
  expectedStockAt?: string;
  warehouseStocks?: Array<{ warehouse: string; quantity: number }>;
  description?: string;
  technicalSpecs?: Array<{ label: string; value: string }>;
  minOrder?: number;
  packageQuantity?: number;
  cartonQuantity?: number;
  palletQuantity?: number;
  warrantyMonths?: number;
  imageUrl?: string;
  galleryImages?: string[];
  sourceUrl?: string;
  quoteOnly?: boolean;
  status: ProductStatus;
  isVisible: boolean;
  priceApprovalStatus: PriceApprovalStatus;
  priceDisplayMode: PriceDisplayMode;
  importedAt: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  publishedBy?: string;
}

export interface CatalogSummary {
  importedRows: number;
  active: number;
  draft: number;
  passive: number;
  inStock: number;
  lowStock: number;
  incoming: number;
  outOfStock: number;
  priced: number;
  zeroPrice: number;
  sources: Record<string, number>;
}

export interface CatalogStore {
  version: 1;
  updatedAt: string;
  products: CatalogProductRecord[];
  importSummary: CatalogSummary;
}

export type AuditAction =
  | "IMPORT_SYNC"
  | "PRODUCT_BULK_PUBLISH"
  | "PRODUCT_PUBLISH"
  | "PRODUCT_UNPUBLISH"
  | "PRODUCT_BULK_PRICE"
  | "PRODUCT_BULK_STATUS"
  | "PRODUCT_BULK_DELETE";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: AuditAction;
  entityType: "catalog" | "product";
  entityId?: string;
  message: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface PublicCatalogProduct {
  slug: string;
  brand: string;
  name: string;
  sku: string;
  barcode?: string;
  manufacturerCode?: string;
  category: string;
  categoryPath: string[];
  categoryGroupSlug: string;
  categorySlug: string;
  description?: string;
  image: string;
  galleryImages?: string[];
  stockTone: StockStatus;
  stockLabel: string;
  stockQuantityKnown: boolean;
  stockRange: string;
  deliveryEstimate: string;
  warehouseAvailability: string;
  expectedStockAt?: string;
  badges: string[];
  unitType: string;
  minOrder: number;
  packageQuantity: number;
  cartonQuantity: number;
  palletQuantity: number;
  warrantyMonths: number;
  taxRate: number;
  quoteOnly?: boolean;
  priceDisplayMode: PriceDisplayMode;
  specs: Array<{ label: string; value: string }>;
}

export interface AdminCatalogProduct extends PublicCatalogProduct {
  id: string;
  sourceKey: string;
  sourceName: string;
  externalId: string;
  status: ProductStatus;
  isVisible: boolean;
  listPrice: string;
  currency: string;
  stockQuantity: number;
  priceApprovalStatus: PriceApprovalStatus;
  importedAt: string;
  updatedAt: string;
  sourceCategory: string;
  sourceCategoryPath: string[];
  catalogClassification: CatalogClassification;
  publishedAt?: string;
  publishedBy?: string;
}

export interface CatalogSearchFilters {
  q?: string;
  skuPrefix?: string;
  category?: string;
  categoryGroup?: string;
  view?: string;
  brand?: string;
  sourceKey?: string;
  /** Teknik filtreler serbest metin veya katalog teknik ozellik degerleriyle eslesir. */
  size?: string;
  diameter?: string;
  connection?: string;
  material?: string;
  usage?: string;
  stockStatus?: StockStatus | "all";
  status?: ProductStatus | "all";
  /** Veri kalitesi suzgeci: fiyati girilmemis urunleri bulmak icin. */
  priceState?: "all" | "priced" | "zero";
  /** Veri kalitesi suzgeci: gorseli olmayan urunleri bulmak icin. */
  imageState?: "all" | "with" | "without";
  publicOnly?: boolean;
  allowCategoryFallback?: boolean;
  limit?: number;
  offset?: number;
}

export interface CatalogSearchFallback {
  requested: string;
  effective: string;
  message: string;
  reason: "category_alias" | "category_conflict" | "empty_category" | "show_all";
}

export interface CatalogSearchResult<T> {
  total: number;
  limit: number;
  offset: number;
  items: T[];
  fallback?: CatalogSearchFallback;
  appliedCategoryLabel?: string;
  searchMode?: "exact" | "synonym" | "fuzzy";
}

const FALLBACK_IMAGE = "/images/industrial-hero.png";

export interface CatalogGroupDefinition {
  slug: string;
  label: string;
  aliases: string[];
  keywords: string[];
  fallbackKeywords?: string[];
}

export const CATALOG_GROUPS: CatalogGroupDefinition[] = [
  {
    slug: "tum-urunler",
    label: "Tüm Ürünler",
    aliases: ["ana katalog", "tum urunler", "tüm ürünler", "all"],
    keywords: ["*"]
  },
  {
    slug: "tesisat-baglanti-elemanlari",
    label: "Hırdavat ve Bağlantı Elemanları",
    aliases: ["hirdavat", "hırdavat", "baglanti elemanlari", "bağlantı elemanları", "fittings", "fitting"],
    keywords: ["fitting", "fittings", "fitings", "fiting", "kaplin", "kelepce", "kelepçe", "rekor", "conta", "hirdavat", "hırdavat", "galveniz", "galvaniz", "pprc", "pvc", "siyah fitting", "sari fitting", "sarı fitting"]
  },
  {
    slug: "musluk-batarya",
    label: "Musluklar ve Bataryalar",
    aliases: ["musluk", "musluklar", "batarya", "bataryalar"],
    keywords: ["musluk", "batarya", "tahrat", "aritma muslugu", "arıtma musluğu", "mix kol", "salmastra", "volan"]
  },
  {
    slug: "dus-banyo",
    label: "Duş, Banyo ve Vitrifiye",
    aliases: ["dus", "duş", "banyo", "vitrifiye", "banyo aksesuarlari", "banyo aksesuarları"],
    keywords: ["dus", "duş", "banyo", "vitrifiye", "klozet", "rezervuar", "sifon", "yer sifonu", "gomme rezervuar", "gömme rezervuar"]
  },
  {
    slug: "pompa-su-sistemleri",
    label: "Pompa ve Su Sistemleri",
    aliases: ["pompa", "pompalar", "su sistemleri", "bahce pompasi", "bahçe pompası"],
    keywords: ["pompa", "dalgic", "dalgıç", "hidrofor", "vortex", "santrifuj", "santrifüj", "su pompasi", "su pompası"]
  },
  {
    slug: "hortum-flex",
    label: "Hortum ve Flex",
    aliases: ["hortum", "hortumlar", "flex", "fleks"],
    keywords: ["hortum", "flex", "fleks", "gaz flex", "su flex", "dus hortumu", "duş hortumu"]
  },
  {
    slug: "aksesuar-yedek-parca",
    label: "Aksesuar ve Yedek Parça",
    aliases: ["aksesuar", "aksesuarlar", "yedek parca", "yedek parça"],
    keywords: ["aksesuar", "yedek parca", "yedek parça", "aparat", "kapak", "kol", "conta", "ic takim", "iç takım", "uzatma"]
  },
  {
    slug: "el-aletleri",
    label: "El Aletleri",
    aliases: ["el aletleri", "alet", "aletler"],
    keywords: ["el aleti", "alet", "anahtar", "hirdavat", "hırdavat", "kriko"],
    fallbackKeywords: ["hirdavat", "hırdavat", "aksesuar"]
  },
  {
    slug: "oto-servis-ekipmanlari",
    label: "Oto Servis Ekipmanları",
    aliases: ["oto servis", "oto servis ekipmanlari", "oto servis ekipmanları", "kriko"],
    keywords: ["kriko", "kompresor", "kompresör", "aku", "akü", "timsah", "sise kriko", "şişe kriko"],
    fallbackKeywords: ["hirdavat", "hırdavat"]
  },
  {
    slug: "bahce-tarim",
    label: "Bahçe ve Tarım",
    aliases: ["bahce", "bahçe", "tarim", "tarım"],
    keywords: ["bahce", "bahçe", "tarim", "tarım", "pompa", "hortum"],
    fallbackKeywords: ["pompa", "hortum"]
  },
  {
    slug: "elektrikli-el-aletleri",
    label: "Elektrikli El Aletleri",
    aliases: ["elektrikli el aletleri", "matkap", "taslama", "taşlama", "spiral"],
    keywords: ["matkap", "taslama", "taşlama", "spiral", "dekupaj", "vidalama", "freze", "delici", "kirici", "kırıcı"],
    fallbackKeywords: ["hirdavat", "hırdavat"]
  },
  {
    slug: "is-guvenligi",
    label: "İş Güvenliği",
    aliases: ["is guvenligi", "iş güvenliği", "guvenlik", "güvenlik"],
    keywords: ["eldiven", "maske", "baret", "gozluk", "gözlük", "guvenlik", "güvenlik"],
    fallbackKeywords: ["hirdavat", "hırdavat"]
  },
  {
    slug: "kampanyali-urunler",
    label: "Kampanyalı Ürünler",
    aliases: ["kampanya", "kampanyalar", "kampanyali urunler", "kampanyalı ürünler"],
    keywords: ["*"]
  },
  {
    slug: "yeni-urunler",
    label: "Yeni Ürünler",
    aliases: ["yeni", "yeni urunler", "yeni ürünler"],
    keywords: ["*"]
  },
  {
    slug: "cok-satanlar",
    label: "Çok Satanlar",
    aliases: ["cok satan", "çok satan", "cok satanlar", "çok satanlar"],
    keywords: ["*"]
  }
];

export function createEmptyCatalogStore(now = new Date().toISOString()): CatalogStore {
  return {
    version: 1,
    updatedAt: now,
    products: [],
    importSummary: createSummary([])
  };
}

export function mergeImportedProducts(store: CatalogStore, importedProducts: ImportedSupplierProduct[], now = new Date().toISOString()): CatalogStore {
  const existingByKey = new Map(store.products.map((product) => [recordImportKey(product), product]));
  const nextProducts: CatalogProductRecord[] = [];
  const seenKeys = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const product of store.products) {
    seenSlugs.add(product.slug);
  }

  for (const imported of importedProducts) {
    const key = importedKey(imported);
    const existing = existingByKey.get(key);
    const slug = existing?.slug ?? uniqueSlug(slugify(`${imported.productName}-${imported.sku}`), seenSlugs);
    seenKeys.add(key);
    nextProducts.push(toCatalogRecord(imported, now, slug, existing));
  }

  for (const product of store.products) {
    if (!seenKeys.has(recordImportKey(product))) {
      nextProducts.push(withCatalogClassification({ ...product, updatedAt: now }));
    }
  }

  const repaired = ensureUniqueCatalogProductIds(nextProducts);
  return {
    version: 1,
    updatedAt: now,
    products: repaired.products,
    importSummary: createSummary(repaired.products)
  };
}

export function ensureUniqueCatalogProductIds(products: CatalogProductRecord[]): { products: CatalogProductRecord[]; changed: boolean } {
  const counts = new Map<string, number>();
  for (const product of products) counts.set(product.id, (counts.get(product.id) ?? 0) + 1);
  const seen = new Set<string>();
  let changed = false;
  const repaired = products.map((product) => {
    let id = product.id;
    if ((counts.get(id) ?? 0) > 1 || seen.has(id)) {
      const identity = `${product.sourceKey}\0${product.externalId || product.sku}\0${product.slug}`;
      const suffix = createHash("sha256").update(identity).digest("hex").slice(0, 16);
      id = `supplier:${slugify(product.sourceKey)}:${slugify(product.externalId || product.sku)}-${suffix}`;
      let collision = 2;
      while (seen.has(id)) {
        id = `supplier:${slugify(product.sourceKey)}:${slugify(product.externalId || product.sku)}-${suffix}-${collision}`;
        collision += 1;
      }
    }
    seen.add(id);
    if (id === product.id) return product;
    changed = true;
    return { ...product, id };
  });
  return { products: repaired, changed };
}

export function publishProducts(store: CatalogStore, ids: string[], actor: string, now = new Date().toISOString()): { store: CatalogStore; auditLogs: AuditLogEntry[] } {
  const idSet = new Set(ids);
  let changed = 0;

  const products = store.products.map((product) => {
    if (isCatalogIndexRecord(product)) {
      return { ...product, status: "PASSIVE" as const, isVisible: false };
    }

    if (!idSet.has(product.id)) {
      return product;
    }

    changed += product.status === "ACTIVE" && product.isVisible ? 0 : 1;

    return stripUndefined({
      ...product,
      status: "ACTIVE" as const,
      isVisible: true,
      updatedAt: now,
      publishedAt: product.publishedAt ?? now,
      publishedBy: product.publishedBy ?? actor
    }) as CatalogProductRecord;
  });

  const nextStore: CatalogStore = {
    version: 1,
    updatedAt: now,
    products,
    importSummary: createSummary(products)
  };

  if (changed === 0) {
    return { store: nextStore, auditLogs: [] };
  }

  return {
    store: nextStore,
    auditLogs: [
      {
        id: auditId("publish", now, ids.length),
        timestamp: now,
        actor,
        action: ids.length === 1 ? "PRODUCT_PUBLISH" : "PRODUCT_BULK_PUBLISH",
        entityType: ids.length === 1 ? "product" : "catalog",
        ...(ids.length === 1 && ids[0] ? { entityId: ids[0] } : {}),
        message: `${changed.toLocaleString("tr-TR")} ürün yayına alındı.`,
        metadata: { requestedCount: ids.length, changedCount: changed }
      }
    ]
  };
}

export type PriceRounding = "none" | "integer";

/**
 * Toplu fiyat islemi turleri.
 *
 * - percent: yuzde zam (+30) veya iskonto (-16)
 * - amount:  sabit tutar ekle (+50) veya dus (-50)
 * - set:     tum secime ayni fiyati yaz
 * - clear:   fiyati kaldir (0 yazilir; urun "fiyat sorunuz" olarak gorunur)
 */
export type PriceOperation =
  | { mode: "percent"; value: number }
  | { mode: "amount"; value: number }
  | { mode: "set"; value: number }
  | { mode: "clear" };

export interface BulkPriceResult {
  store: CatalogStore;
  auditLogs: AuditLogEntry[];
  /** Fiyati gercekten degisen urun sayisi. */
  updated: number;
  /** Fiyati 0 oldugu icin atlanan urun sayisi (0 x carpan = 0). */
  skippedZeroPrice: number;
  /** Sonuc negatife duseceği icin atlanan urun sayisi. */
  skippedNegative: number;
  /** Secimde bulunan para birimleri; sabit tutar islemlerinde tek olmali. */
  currencies: string[];
}

/**
 * Secili urunlere kar carpani uygular.
 *
 * Fiyati 0 olan urunler kapsam disidir: carpan onlarda etkisiz kalir, ama
 * "guncellendi" sayilirsa admin yanlis geri bildirim alir. Bu yuzden ayrica
 * raporlanir.
 *
 * DIKKAT: Bu islem depoya dogrudan yazar. `mergeImportedProducts` ice aktarilan
 * `listPrice` degerini kosulsuz uyguladigi icin, XML'den senkronize olan
 * kaynaklarda (ornegin euromix-stock) bir sonraki senkron bu zammi siler.
 * Cagiran taraf kullaniciyi uyarmalidir.
 */
export function applyPriceOperation(
  store: CatalogStore,
  ids: string[],
  operation: PriceOperation,
  options: { rounding?: PriceRounding } = {},
  actor: string = "admin",
  now = new Date().toISOString()
): BulkPriceResult {
  validatePriceOperation(operation);

  const idSet = new Set(ids);
  const rounding = options.rounding ?? "none";
  const targeted = store.products.filter((product) => idSet.has(product.id));
  const currencies = [...new Set(targeted.map((product) => product.currency).filter(Boolean))].sort();

  // Sabit tutarli islemler para birimine baglidir: ayni secimde hem TRY hem USD
  // varsa "50 dus" komutu birinden 50 TL digerinden 50 USD duser ve sessizce
  // yanlis fiyat uretir. Bu yuzden tek para birimi sart kosulur.
  if ((operation.mode === "amount" || operation.mode === "set") && currencies.length > 1) {
    throw new Error(
      `Sabit tutar işlemi için seçimde tek para birimi olmalı. Şu an ${currencies.join(", ")} birlikte var; önce para birimi filtresiyle daraltın.`
    );
  }

  let updated = 0;
  let skippedZeroPrice = 0;
  let skippedNegative = 0;

  const products = store.products.map((product) => {
    if (!idSet.has(product.id)) return product;

    if (operation.mode === "clear") {
      if (toNumber(product.listPrice) <= 0) return product;
      updated += 1;
      return { ...product, listPrice: "0", ...priceStateFields(0), updatedAt: now };
    }

    const current = toNumber(product.listPrice);

    // Fiyati olmayan urun bilincli olarak "fiyat sorunuz" durumundadir; yuzde ve
    // tutar islemleri onu sessizce fiyatlandirmamali. Sabit fiyat atama haric.
    if (current <= 0 && operation.mode !== "set") {
      skippedZeroPrice += 1;
      return product;
    }

    const raw =
      operation.mode === "percent"
        ? current * (1 + operation.value / 100)
        : operation.mode === "amount"
          ? current + operation.value
          : operation.value;

    if (raw < 0) {
      skippedNegative += 1;
      return product;
    }

    const next = rounding === "integer" ? String(Math.round(raw)) : raw.toFixed(2);
    if (next === product.listPrice) return product;

    updated += 1;
    // Fiyat sifir sinirini gectiginde onay/gosterim alanlari yeniden turetilir;
    // aksi halde fiyati kaldirilan urun vitrinde "bayi girisi yapin" olarak
    // kalir, "fiyat sorunuz" olmaz.
    return { ...product, listPrice: next, ...priceStateFields(toNumber(next)), updatedAt: now };
  });

  const nextStore: CatalogStore = {
    version: 1,
    updatedAt: now,
    products,
    importSummary: createSummary(products)
  };

  if (updated === 0) {
    return { store: nextStore, auditLogs: [], updated, skippedZeroPrice, skippedNegative, currencies };
  }

  return {
    store: nextStore,
    auditLogs: [
      {
        id: auditId("price", now, ids.length),
        timestamp: now,
        actor,
        action: "PRODUCT_BULK_PRICE",
        entityType: "catalog",
        message: `${updated.toLocaleString("tr-TR")} ürüne ${priceOperationLabel(operation, currencies[0])} uygulandı.`,
        metadata: {
          requestedCount: ids.length,
          changedCount: updated,
          mode: operation.mode,
          value: operation.mode === "clear" ? 0 : operation.value,
          rounding,
          skippedZeroPrice,
          skippedNegative
        }
      }
    ],
    updated,
    skippedZeroPrice,
    skippedNegative,
    currencies
  };
}

/** Fiyat/gosterim alanlari ice aktarimdaki ayni kurala gore turetilir (bkz. toCatalogRecord). */
function priceStateFields(price: number): Pick<CatalogProductRecord, "priceApprovalStatus" | "priceDisplayMode"> {
  const hasPrice = price > 0;
  return {
    priceApprovalStatus: hasPrice ? "APPROVED" : "NO_PRICE",
    priceDisplayMode: hasPrice ? "HIDDEN_UNTIL_DEALER" : "CONTACT_REP"
  };
}

function validatePriceOperation(operation: PriceOperation): void {
  if (operation.mode === "clear") return;

  const value = Number(operation.value);
  if (!Number.isFinite(value)) throw new Error("Geçerli bir sayı girin.");

  if (operation.mode === "percent") {
    if (value === 0) throw new Error("Yüzde değeri 0 olamaz.");
    // -100 fiyati sifirlar (bu "fiyatı kaldır" islemidir), altina inmek anlamsiz.
    if (value <= -100 || value > 900) throw new Error("Yüzde -100 ile 900 arasında olmalıdır.");
    return;
  }

  if (operation.mode === "amount") {
    if (value === 0) throw new Error("Tutar 0 olamaz.");
    if (Math.abs(value) > 1_000_000) throw new Error("Tutar 1.000.000'dan büyük olamaz.");
    return;
  }

  if (value < 0 || value > 1_000_000_000) throw new Error("Sabit fiyat 0 ile 1.000.000.000 arasında olmalıdır.");
}

export function priceOperationLabel(operation: PriceOperation, currency = ""): string {
  const suffix = currency ? ` ${currency}` : "";
  if (operation.mode === "clear") return "fiyat kaldırma";
  if (operation.mode === "percent") {
    const sign = operation.value > 0 ? "+" : "";
    return `${sign}%${String(operation.value).replace(".", ",")} ${operation.value > 0 ? "zam" : "iskonto"}`;
  }
  if (operation.mode === "amount") {
    const sign = operation.value > 0 ? "+" : "";
    return `${sign}${operation.value}${suffix} tutar değişimi`;
  }
  return `sabit ${operation.value}${suffix} fiyat`;
}

/** Secili urunleri PASSIVE/ACTIVE yapar; pasife alinan urun vitrinden de kaldirilir. */
export function setProductsStatus(
  store: CatalogStore,
  ids: string[],
  status: ProductStatus,
  actor: string,
  now = new Date().toISOString()
): { store: CatalogStore; auditLogs: AuditLogEntry[]; changed: number } {
  const idSet = new Set(ids);
  const isVisible = status === "ACTIVE";
  let changed = 0;

  const products = store.products.map((product) => {
    if (!idSet.has(product.id)) return product;
    if (product.status === status && product.isVisible === isVisible) return product;
    changed += 1;
    return { ...product, status, isVisible, updatedAt: now };
  });

  const nextStore: CatalogStore = { version: 1, updatedAt: now, products, importSummary: createSummary(products) };
  if (changed === 0) return { store: nextStore, auditLogs: [], changed };

  return {
    store: nextStore,
    auditLogs: [
      {
        id: auditId("status", now, ids.length),
        timestamp: now,
        actor,
        action: "PRODUCT_BULK_STATUS",
        entityType: "catalog",
        message: `${changed.toLocaleString("tr-TR")} ürün ${status} durumuna alındı.`,
        metadata: { requestedCount: ids.length, changedCount: changed, status }
      }
    ],
    changed
  };
}

/**
 * Secili urunleri katalog deposundan kalici olarak siler.
 *
 * Gecmis siparis/teklif satirlari urun bilgisini olusturulma aninda kopyaladigi
 * icin silme onlari bozmaz. Geri alma yolu ilgili kaynagi yeniden ice aktarmaktir.
 */
export function deleteProducts(
  store: CatalogStore,
  ids: string[],
  actor: string,
  now = new Date().toISOString()
): { store: CatalogStore; auditLogs: AuditLogEntry[]; deleted: number } {
  const idSet = new Set(ids);
  const products = store.products.filter((product) => !idSet.has(product.id));
  const deleted = store.products.length - products.length;

  const nextStore: CatalogStore = { version: 1, updatedAt: now, products, importSummary: createSummary(products) };
  if (deleted === 0) return { store: nextStore, auditLogs: [], deleted };

  return {
    store: nextStore,
    auditLogs: [
      {
        id: auditId("delete", now, ids.length),
        timestamp: now,
        actor,
        action: "PRODUCT_BULK_DELETE",
        entityType: "catalog",
        message: `${deleted.toLocaleString("tr-TR")} ürün katalogdan kalıcı olarak silindi.`,
        metadata: { requestedCount: ids.length, deletedCount: deleted }
      }
    ],
    deleted
  };
}

export function searchCatalogRecords(store: CatalogStore, filters: CatalogSearchFilters = {}): CatalogSearchResult<CatalogProductRecord> {
  const requestedOffset = Math.max(0, filters.offset ?? 0);
  const limit = Math.min(Math.max(1, filters.limit ?? 24), 200);
  const term = normalizeSearch(filters.q ?? "");
  const skuPrefix = filters.skuPrefix?.trim().toUpperCase();
  const category = normalizeSearch(filters.category ?? "");
  const categoryGroup = resolveCatalogGroup(filters.categoryGroup ?? filters.view ?? "");
  const brand = normalizeSearch(filters.brand ?? "");
  const sourceKey = normalizeSearch(filters.sourceKey ?? "");
  const technicalFilters = {
    size: normalizeSearch(filters.size ?? ""),
    diameter: normalizeSearch(filters.diameter ?? ""),
    connection: normalizeSearch(filters.connection ?? ""),
    material: normalizeSearch(filters.material ?? ""),
    usage: normalizeSearch(filters.usage ?? "")
  };

  const candidates = store.products.filter((product) => {
    if (filters.publicOnly && (product.status !== "ACTIVE" || !product.isVisible)) {
      return false;
    }

    if (filters.status && filters.status !== "all" && product.status !== filters.status) {
      return false;
    }

    if (filters.stockStatus && filters.stockStatus !== "all" && product.stockStatus !== filters.stockStatus) {
      return false;
    }

    if (sourceKey && normalizeSearch(product.sourceKey) !== sourceKey) {
      return false;
    }

    if (brand && normalizeSearch(product.brand) !== brand) {
      return false;
    }

    if (skuPrefix && !product.sku.toUpperCase().startsWith(skuPrefix)) {
      return false;
    }

    if (filters.priceState && filters.priceState !== "all") {
      const hasPrice = toNumber(product.listPrice) > 0;
      if (filters.priceState === "priced" && !hasPrice) return false;
      if (filters.priceState === "zero" && hasPrice) return false;
    }

    if (filters.imageState && filters.imageState !== "all") {
      const hasImage = Boolean(product.imageUrl && product.imageUrl.trim());
      if (filters.imageState === "with" && !hasImage) return false;
      if (filters.imageState === "without" && hasImage) return false;
    }

    return productMatchesTechnicalFilters(product, technicalFilters);
  });

  const scored = term
    ? candidates
        .map((product) => ({ product, ...smartProductSearchScore(product, term) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name, "tr"))
    : candidates.map((product) => ({ product, score: 0, mode: "exact" as const }));
  const withoutCategory = scored.map((entry) => entry.product);

  const categoryFiltered = applyCategoryFilters(withoutCategory, category, categoryGroup);
  const filtered = categoryFiltered.items;
  const fallback = categoryFiltered.fallback;
  const visibleIds = new Set(filtered.map((product) => product.id));
  const visibleSearchModes = scored.filter((entry) => visibleIds.has(entry.product.id)).map((entry) => entry.mode);
  const searchMode = term
    ? visibleSearchModes.includes("exact")
      ? "exact"
      : visibleSearchModes.includes("synonym")
        ? "synonym"
        : visibleSearchModes.includes("fuzzy")
          ? "fuzzy"
          : undefined
    : undefined;

  const offset = requestedOffset >= filtered.length && filtered.length > 0 ? 0 : requestedOffset;

  return {
    total: filtered.length,
    limit,
    offset,
    items: filtered.slice(offset, offset + limit),
    ...(fallback ? { fallback } : {}),
    ...(searchMode ? { searchMode } : {}),
    ...(categoryGroup ? { appliedCategoryLabel: categoryGroup.label } : category ? { appliedCategoryLabel: filters.category } : {})
  };
}

type TechnicalSearchFilters = Record<"size" | "diameter" | "connection" | "material" | "usage", string>;

const TECHNICAL_LABELS: Record<keyof TechnicalSearchFilters, string[]> = {
  size: ["olcu", "ebat", "boyut", "uzunluk", "genislik", "yukseklik"],
  diameter: ["cap", "diameter", "dn", "inc"],
  connection: ["baglanti", "dis", "ic dis", "rekor", "soket", "flans"],
  material: ["malzeme", "materyal", "govde", "hammadde"],
  usage: ["kullanim", "uygulama", "alan", "uygunluk"]
};

const SEARCH_SYNONYM_GROUPS = [
  ["spiral", "fleks", "flex", "flex hortum", "fleks hortum", "baglanti hortumu"],
  ["batarya", "musluk", "mix", "armatür", "armatur"],
  ["dirsek", "elbow"],
  ["vana", "valf", "valve"],
  ["conta", "oring", "o ring", "sızdırmazlık", "sizdirmazlik"],
  ["dalgic", "dalgıç", "submersible"],
  ["hidrofor", "basinc pompasi", "basınç pompası"],
  ["klozet", "wc", "tuvalet"],
  ["dus", "duş", "shower"],
  ["cap", "çap", "diameter", "dn"]
].map((group) => group.map(normalizeSearch));

function productMatchesTechnicalFilters(product: CatalogProductRecord, filters: TechnicalSearchFilters): boolean {
  const entries = product.technicalSpecs ?? [];
  const broadText = normalizeSearch([
    product.name,
    product.description ?? "",
    product.category,
    ...product.categoryPath,
    ...entries.flatMap((entry) => [entry.label, entry.value])
  ].join(" "));

  return (Object.entries(filters) as Array<[keyof TechnicalSearchFilters, string]>).every(([key, requested]) => {
    if (!requested) return true;
    const labels = TECHNICAL_LABELS[key];
    const scopedValues = entries
      .filter((entry) => labels.some((label) => normalizeSearch(entry.label).includes(label)))
      .map((entry) => normalizeSearch(entry.value));
    return scopedValues.some((value) => value.includes(requested)) || broadText.includes(requested);
  });
}

function smartProductSearchScore(
  product: CatalogProductRecord,
  term: string
): { score: number; mode: "exact" | "synonym" | "fuzzy" } {
  const identifiers = [product.sku, product.barcode ?? "", product.manufacturerCode ?? ""].map(normalizeSearch).filter(Boolean);
  if (identifiers.some((value) => value === term)) return { score: 1_500, mode: "exact" };
  if (identifiers.some((value) => value.startsWith(term))) return { score: 1_250, mode: "exact" };
  if (identifiers.some((value) => value.includes(term))) return { score: 1_050, mode: "exact" };

  const name = normalizeSearch(product.name);
  const brand = normalizeSearch(product.brand);
  const category = normalizeSearch([product.category, ...product.categoryPath].join(" "));
  const specs = normalizeSearch((product.technicalSpecs ?? []).flatMap((entry) => [entry.label, entry.value]).join(" "));
  const description = normalizeSearch(product.description ?? "");
  const searchable = `${name} ${brand} ${category} ${specs} ${description}`.trim();

  if (name === term) return { score: 1_000, mode: "exact" };
  if (name.startsWith(term)) return { score: 900, mode: "exact" };
  if (name.includes(term)) return { score: 820, mode: "exact" };
  if (brand.includes(term)) return { score: 720, mode: "exact" };
  if (category.includes(term)) return { score: 620, mode: "exact" };
  if (specs.includes(term) || description.includes(term)) return { score: 520, mode: "exact" };

  const queryTokens = term.split(" ").filter(Boolean);
  if (queryTokens.length > 1 && queryTokens.every((token) => searchable.includes(token))) {
    return { score: 470, mode: "exact" };
  }

  const synonymPhrases = expandSynonymPhrases(term);
  const matchingSynonyms = synonymPhrases.filter((phrase) => phrase !== term);
  const synonymFields: Array<[string, number]> = [
    [name, 490],
    [category, 460],
    [brand, 440],
    [specs, 420],
    [description, 400]
  ];
  for (const [field, baseScore] of synonymFields) {
    const matchingSynonym = matchingSynonyms.find((phrase) => field.includes(phrase));
    if (matchingSynonym) {
      return { score: baseScore + Math.min(30, matchingSynonym.length), mode: "synonym" };
    }
  }

  const fuzzyFields: Array<[string, number]> = [
    [name, 380],
    [category, 340],
    [brand, 320],
    [specs, 280],
    [description, 260]
  ];
  for (const [field, score] of fuzzyFields) {
    if (fuzzyTokensMatch(queryTokens, field)) return { score, mode: "fuzzy" };
  }

  return { score: 0, mode: "exact" };
}

function fuzzyTokensMatch(queryTokens: string[], field: string): boolean {
  if (queryTokens.length === 0 || !field) return false;
  const words = Array.from(new Set(field.split(" ").filter((word) => word.length >= 2))).slice(0, 180);
  return queryTokens.every((token) => words.some((word) => isFuzzyTokenMatch(token, word)));
}

function expandSynonymPhrases(term: string): string[] {
  const phrases = new Set([term]);
  for (const group of SEARCH_SYNONYM_GROUPS) {
    if (group.some((entry) => term.includes(entry) || entry.includes(term))) {
      group.forEach((entry) => phrases.add(entry));
    }
  }
  return [...phrases];
}

function isFuzzyTokenMatch(query: string, candidate: string): boolean {
  if (candidate.includes(query)) return true;
  if (query.length < 4 || candidate.length < 4) return false;
  if (query[0] !== candidate[0]) return false;
  const maxDistance = Math.max(query.length, candidate.length) >= 8 ? 2 : 1;
  if (query.includes(candidate) && query.length - candidate.length <= maxDistance) return true;
  const candidateForms = new Set([candidate]);
  // Uzun urun kelimelerinde (bataryasi gibi) kullanicinin yazdigi kok kadar
  // on eki de karsilastir. Boylece "batrya" -> "batarya" tek hatayla bulunur.
  for (let length = Math.max(4, query.length - maxDistance); length <= Math.min(candidate.length, query.length + maxDistance); length += 1) {
    candidateForms.add(candidate.slice(0, length));
  }
  return [...candidateForms].some((form) =>
    Math.abs(query.length - form.length) <= maxDistance && boundedLevenshtein(query, form, maxDistance) <= maxDistance
  );
}

function boundedLevenshtein(left: string, right: string, maxDistance: number): number {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    let rowMinimum = row;
    for (let column = 1; column <= right.length; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1;
      const value = Math.min(
        (current[column - 1] ?? maxDistance + 1) + 1,
        (previous[column] ?? maxDistance + 1) + 1,
        (previous[column - 1] ?? maxDistance + 1) + cost
      );
      current[column] = value;
      rowMinimum = Math.min(rowMinimum, value);
    }
    if (rowMinimum > maxDistance) return maxDistance + 1;
    previous = current;
  }
  return previous[right.length] ?? maxDistance + 1;
}

export function toPublicProduct(product: CatalogProductRecord): PublicCatalogProduct {
  const classification = classifyCatalogProduct(product);
  const image = versionProductImageUrl(product.imageUrl ?? FALLBACK_IMAGE);
  const galleryImages = [...new Set(product.galleryImages?.filter(Boolean).map(versionProductImageUrl))]
    .filter((url) => url !== image);
  const publicCategoryPath = classification.categoryLabel === classification.groupLabel
    ? [classification.groupLabel]
    : [classification.groupLabel, classification.categoryLabel];
  const specs = stripEmptySpecs([
    ...(product.technicalSpecs ?? []),
    { label: "Birim", value: product.unitType },
    { label: "Kategori", value: classification.categoryLabel },
    { label: "Marka", value: product.brand },
    { label: "Barkod", value: product.barcode ?? "" },
    { label: "Üretici kodu", value: product.manufacturerCode ?? "" }
  ]);

  return stripUndefined({
    slug: product.slug,
    brand: product.brand,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode,
    manufacturerCode: product.manufacturerCode,
    category: classification.categoryLabel,
    categoryPath: publicCategoryPath,
    categoryGroupSlug: classification.groupSlug,
    categorySlug: classification.categorySlug,
    description: product.description,
    image,
    galleryImages: galleryImages.length ? galleryImages : undefined,
    stockTone: product.stockStatus,
    stockLabel: stockLabel(product.stockStatus, product.stockQuantityKnown !== false),
    stockQuantityKnown: product.stockQuantityKnown !== false,
    stockRange: stockRange(product.stockStatus, product.stockQuantity, product.stockQuantityKnown !== false),
    deliveryEstimate: deliveryEstimate(product.stockStatus, product.stockQuantityKnown !== false, product.expectedStockAt),
    warehouseAvailability: warehouseAvailability(product),
    expectedStockAt: product.expectedStockAt,
    badges: product.quoteOnly ? [] : product.priceDisplayMode === "CONTACT_REP" ? [product.sourceName, "Temsilci fiyatı"] : [product.sourceName],
    unitType: product.unitType,
    minOrder: positiveInteger(product.minOrder, 1),
    packageQuantity: positiveInteger(product.packageQuantity, 1),
    cartonQuantity: positiveInteger(product.cartonQuantity, 1),
    palletQuantity: positiveInteger(product.palletQuantity, 1),
    warrantyMonths: nonNegativeInteger(product.warrantyMonths, 0),
    taxRate: toNumber(product.taxRate),
    quoteOnly: product.quoteOnly,
    priceDisplayMode: product.quoteOnly ? "CONTACT_REP" : product.priceDisplayMode,
    specs
  }) as PublicCatalogProduct;
}

function versionProductImageUrl(imageUrl: string): string {
  if (!imageUrl.startsWith("/uploads/catalog-imports/")) return imageUrl;
  const separator = imageUrl.includes("?") ? "&" : "?";
  return `${imageUrl}${separator}iv=${PRODUCT_IMAGE_RENDER_VERSION}`;
}

export function toAdminProduct(product: CatalogProductRecord): AdminCatalogProduct {
  const classification = classifyCatalogProduct(product);
  return stripUndefined({
    ...toPublicProduct(product),
    id: product.id,
    sourceKey: product.sourceKey,
    sourceName: product.sourceName,
    externalId: product.externalId,
    status: product.status,
    isVisible: product.isVisible,
    listPrice: product.listPrice,
    currency: product.currency,
    stockQuantity: product.stockQuantity,
    priceApprovalStatus: product.priceApprovalStatus,
    importedAt: product.importedAt,
    updatedAt: product.updatedAt,
    sourceCategory: product.category,
    sourceCategoryPath: product.categoryPath,
    catalogClassification: classification,
    publishedAt: product.publishedAt,
    publishedBy: product.publishedBy
  }) as AdminCatalogProduct;
}

export function categoriesFromStore(store: CatalogStore): string[] {
  return uniqueSorted(store.products.map((product) => classifyCatalogProduct(product).categoryLabel).filter(Boolean));
}

export function brandsFromStore(store: CatalogStore): string[] {
  return uniqueSorted(store.products.map((product) => product.brand).filter(Boolean));
}

export function sourcesFromStore(store: CatalogStore): Array<{ key: string; name: string; count: number }> {
  const byKey = new Map<string, { key: string; name: string; count: number }>();

  for (const product of store.products) {
    const existing = byKey.get(product.sourceKey);
    if (existing) {
      existing.count += 1;
    } else {
      byKey.set(product.sourceKey, { key: product.sourceKey, name: product.sourceName, count: 1 });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

let treeGroupCache: CatalogGroupDefinition[] | undefined;

export function catalogTreeGroups(): CatalogGroupDefinition[] {
  if (!treeGroupCache) {
    treeGroupCache = flattenCatalogTree().map((leaf) => ({
      slug: leaf.slug,
      label: leaf.label,
      aliases: [],
      keywords: leaf.keywords
    }));
  }
  return treeGroupCache;
}

export function resolveCatalogGroup(value: string): CatalogGroupDefinition | undefined {
  const normalized = normalizeSearch(value);
  if (!normalized) {
    return undefined;
  }

  // Ağaç düğümleri önce gelir: çakışan slug'larda (ör. musluk-batarya) ağaç kazanır.
  const groupCandidates = [...catalogTreeGroups(), ...CATALOG_GROUPS].map((group) => ({
    group,
    candidates: [group.slug, group.label, ...group.aliases].map(normalizeSearch)
  }));

  const exact = groupCandidates.find(({ candidates }) => candidates.includes(normalized));
  if (exact) {
    return exact.group;
  }

  return groupCandidates.find(({ candidates }) => candidates.some((candidate) => candidate && normalized.includes(candidate)))?.group;
}

export function productMatchesCatalogGroup(product: CatalogProductRecord, group: CatalogGroupDefinition, includeFallback = false): boolean {
  if (group.keywords.includes("*")) {
    return true;
  }

  const classification = classifyCatalogProduct(product);
  const requestedSlug = canonicalizeCatalogGroupSlug(group.slug);
  if (CATALOG_TREE.some((category) => category.slug === requestedSlug)) {
    return classification.groupSlug === requestedSlug;
  }

  if (CATALOG_TREE.some((category) => category.columns.some((column) => column.items.some((item) => item.slug === requestedSlug)))) {
    return classification.categorySlug === requestedSlug;
  }

  const keywords = includeFallback ? [...group.keywords, ...(group.fallbackKeywords ?? [])] : group.keywords;
  return productMatchesKeywords(product, keywords);
}

export function catalogGroupCount(store: CatalogStore, group: CatalogGroupDefinition, publicOnly = true): number {
  return store.products.filter((product) => {
    if (publicOnly && (product.status !== "ACTIVE" || !product.isVisible)) {
      return false;
    }

    return productMatchesCatalogGroup(product, group, true);
  }).length;
}

export function uncategorizedProductCount(store: CatalogStore): number {
  return store.products.filter((product) => product.category.trim() === "" || product.categoryPath.length === 0).length;
}

export function createImportAudit(productCount: number, actor: string, now = new Date().toISOString()): AuditLogEntry {
  return {
    id: auditId("sync", now, productCount),
    timestamp: now,
    actor,
    action: "IMPORT_SYNC",
    entityType: "catalog",
    message: `${productCount.toLocaleString("tr-TR")} ithal ürün katalog deposuna senkronize edildi.`,
    metadata: { productCount }
  };
}

export function slugify(value: string): string {
  const turkishMap: Record<string, string> = {
    ç: "c",
    Ç: "c",
    ğ: "g",
    Ğ: "g",
    ı: "i",
    I: "i",
    İ: "i",
    ö: "o",
    Ö: "o",
    ş: "s",
    Ş: "s",
    ü: "u",
    Ü: "u"
  };

  const normalized = value
    .split("")
    .map((char) => turkishMap[char] ?? char)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "urun";
}

function toCatalogRecord(imported: ImportedSupplierProduct, now: string, slug: string, existing?: CatalogProductRecord): CatalogProductRecord {
  const quoteOnly = imported.quoteOnly ?? existing?.quoteOnly;
  const hasPrice = !quoteOnly && toNumber(imported.listPrice) > 0;
  const category = imported.categoryName ?? imported.categoryPath.at(-1) ?? "Genel";

  const record = stripUndefined({
    id: existing?.id ?? `supplier:${slugify(imported.sourceKey)}:${slugify(imported.externalId || imported.sku)}`,
    sourceKey: imported.sourceKey,
    sourceName: imported.sourceName,
    externalId: imported.externalId,
    sku: imported.sku,
    slug,
    barcode: imported.barcode,
    manufacturerCode: imported.manufacturerCode,
    name: imported.productName,
    brand: imported.brandName,
    categoryPath: imported.categoryPath.length ? imported.categoryPath : [category],
    category,
    unitType: imported.unitType,
    taxRate: imported.taxRate,
    currency: imported.currency,
    listPrice: imported.listPrice,
    stockQuantity: imported.stockQuantity,
    stockStatus: imported.stockStatus,
    stockQuantityKnown: imported.stockQuantityKnown,
    expectedStockAt: imported.expectedStockAt ?? existing?.expectedStockAt,
    warehouseStocks: imported.warehouseStocks ?? existing?.warehouseStocks,
    description: imported.description,
    technicalSpecs: imported.technicalSpecs,
    minOrder: imported.minOrder,
    packageQuantity: imported.packageQuantity,
    cartonQuantity: imported.cartonQuantity,
    palletQuantity: imported.palletQuantity,
    warrantyMonths: imported.warrantyMonths,
    imageUrl: imported.imageUrl,
    galleryImages: imported.galleryImages ?? existing?.galleryImages,
    sourceUrl: imported.sourceUrl,
    quoteOnly,
    status: isCatalogIndexRecord(imported) ? "PASSIVE" : existing?.status ?? "DRAFT",
    isVisible: isCatalogIndexRecord(imported) ? false : existing?.isVisible ?? false,
    priceApprovalStatus: hasPrice ? "APPROVED" : "NO_PRICE",
    priceDisplayMode: hasPrice ? "HIDDEN_UNTIL_DEALER" : "CONTACT_REP",
    importedAt: now,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt: existing?.publishedAt,
    publishedBy: existing?.publishedBy
  }) as CatalogProductRecord;

  return withCatalogClassification(record, true);
}

function withCatalogClassification(product: CatalogProductRecord, force = false): CatalogProductRecord {
  const { catalogClassification: _existingClassification, ...unclassifiedProduct } = product;
  const input = force ? unclassifiedProduct : product;
  return {
    ...product,
    ...(isCatalogIndexRecord(product) ? { status: "PASSIVE" as const, isVisible: false } : {}),
    catalogClassification: classifyCatalogProduct(input)
  };
}

export function summarizeCatalogProducts(products: CatalogProductRecord[]): CatalogSummary {
  return createSummary(products);
}

function createSummary(products: CatalogProductRecord[]): CatalogSummary {
  const sources: Record<string, number> = {};

  for (const product of products) {
    sources[product.sourceKey] = (sources[product.sourceKey] ?? 0) + 1;
  }

  return {
    importedRows: products.length,
    active: products.filter((product) => product.status === "ACTIVE" && product.isVisible).length,
    draft: products.filter((product) => product.status === "DRAFT").length,
    passive: products.filter((product) => product.status === "PASSIVE").length,
    inStock: products.filter((product) => product.stockStatus === "in_stock").length,
    lowStock: products.filter((product) => product.stockStatus === "low_stock").length,
    incoming: products.filter((product) => product.stockStatus === "incoming").length,
    outOfStock: products.filter((product) => product.stockStatus === "out_of_stock").length,
    priced: products.filter((product) => toNumber(product.listPrice) > 0).length,
    zeroPrice: products.filter((product) => toNumber(product.listPrice) <= 0).length,
    sources
  };
}

function stockLabel(status: StockStatus, quantityKnown = true): string {
  if (!quantityKnown) {
    return "Stok teyidi gerekli";
  }
  if (status === "in_stock") {
    return "Stokta";
  }

  if (status === "low_stock") {
    return "Az stok";
  }

  if (status === "incoming") {
    return "Tedarik sürecinde";
  }

  return "Stok yok";
}

function stockRange(status: StockStatus, quantity: number, quantityKnown = true): string {
  if (!quantityKnown) return "Teyit gerekli";
  if (status === "out_of_stock") return "0";
  if (status === "incoming") return "Yolda";
  if (quantity <= 4) return "1–4 adet";
  if (quantity <= 10) return "5–10 adet";
  if (quantity <= 25) return "11–25 adet";
  if (quantity <= 50) return "26–50 adet";
  return "50+ adet";
}

function deliveryEstimate(status: StockStatus, quantityKnown = true, expectedStockAt?: string): string {
  if (!quantityKnown) return "Stok teyidi sonrası";
  if (status === "in_stock" || status === "low_stock") return "Bugün kargoda";
  if (status === "incoming" && expectedStockAt && Number.isFinite(Date.parse(expectedStockAt))) return `${new Date(expectedStockAt).toLocaleDateString("tr-TR")} tarihinde stokta`;
  if (status === "incoming") return "3–5 iş günü";
  return "Termin için temsilcinize sorun";
}

function warehouseAvailability(product: CatalogProductRecord): string {
  if (product.stockQuantityKnown === false) return "Depo teyidi gerekli";
  const available = (product.warehouseStocks ?? []).filter((entry) => entry.quantity > 0).map((entry) => entry.warehouse.trim()).filter(Boolean);
  if (available.length === 0) return product.stockStatus === "out_of_stock" ? "Depolarda stok yok" : "Ana Depo";
  return available.slice(0, 3).join(" · ");
}

function importedKey(product: ImportedSupplierProduct): string {
  return `${product.sourceKey}:${product.externalId || product.sku}`;
}

function recordImportKey(product: CatalogProductRecord): string {
  return `${product.sourceKey}:${product.externalId || product.sku}`;
}

function uniqueSlug(base: string, seen: Set<string>): string {
  let candidate = base;
  let index = 2;

  while (seen.has(candidate)) {
    candidate = `${base}-${index}`;
    index += 1;
  }

  seen.add(candidate);
  return candidate;
}

function normalizeSearch(value: string): string {
  return value.trim() === "" ? "" : slugify(value).replace(/-/g, " ");
}

function applyCategoryFilters(
  products: CatalogProductRecord[],
  category: string,
  categoryGroup: CatalogGroupDefinition | undefined
): { items: CatalogProductRecord[]; fallback?: CatalogSearchFallback } {
  if (categoryGroup) {
    if (categoryGroup.keywords.includes("*")) {
      return { items: products };
    }

    return { items: products.filter((product) => productMatchesCatalogGroup(product, categoryGroup)) };
  }

  if (!category) {
    return { items: products };
  }

  const directMatches = products.filter((product) => productMatchesCategory(product, category));
  if (directMatches.length > 0) {
    return { items: directMatches };
  }

  const aliasGroup = resolveCatalogGroup(category);
  if (!aliasGroup) {
    return { items: [] };
  }

  const aliasMatches = products.filter((product) => productMatchesCatalogGroup(product, aliasGroup));
  if (aliasMatches.length === 0) {
    return { items: aliasMatches };
  }

  return {
    items: aliasMatches,
    fallback: {
      requested: category,
      effective: aliasGroup.slug,
      message: "Bu kategoride doğrudan ürün bulunamadı, ilgili ürünleri gösteriyoruz.",
      reason: "category_alias"
    }
  };
}

function productMatchesCategory(product: CatalogProductRecord, category: string): boolean {
  const classification = classifyCatalogProduct(product);
  const normalizedCategories = [
    classification.groupSlug,
    classification.groupLabel,
    classification.categorySlug,
    classification.categoryLabel,
    product.category,
    ...product.categoryPath
  ].map(normalizeSearch);
  return normalizedCategories.some((entry) => entry === category);
}

function productMatchesKeywords(product: CatalogProductRecord, keywords: string[]): boolean {
  const fields = [product.category, ...product.categoryPath, product.name, product.brand, product.sku, product.manufacturerCode ?? ""];
  return keywords.filter(Boolean).some((keyword) => fields.some((field) => catalogTextMatchesPhrase(field, keyword)));
}

function toNumber(value: string): number {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function positiveInteger(value: number | undefined, fallback: number): number {
  return Number.isFinite(value) && Number(value) > 0 ? Math.max(1, Math.round(Number(value))) : fallback;
}

function nonNegativeInteger(value: number | undefined, fallback: number): number {
  return Number.isFinite(value) && Number(value) >= 0 ? Math.max(0, Math.round(Number(value))) : fallback;
}

function stripEmptySpecs(specs: Array<{ label: string; value: string }>): Array<{ label: string; value: string }> {
  return specs.filter((spec) => spec.value.trim() !== "");
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, "tr"));
}

function auditId(prefix: string, now: string, count: number): string {
  return `${prefix}-${slugify(now)}-${count}`;
}

function stripUndefined<T extends Record<string, unknown>>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as Partial<T>;
}
