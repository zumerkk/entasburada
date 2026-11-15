import { notFound } from "next/navigation";
import { Box, FileText, PackageCheck, Scale, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { PriceGate, StockBadge, StatusPill, productQuoteHref } from "@entas/ui";
import { AddToCartControl } from "../../../components/AddToCartControl";
import { AddToQuoteButton } from "../../../components/AddToQuoteButton";
import { BulkQuoteCampaign } from "../../../components/BulkQuoteCampaign";
import { FavoriteButton } from "../../../components/FavoriteButton";
import { ProductViewTracker } from "../../../components/AnalyticsTracker";
import { ProductGallery } from "../../../components/ProductGallery";
import { FreeShippingBanner } from "../../../components/FreeShippingBanner";
import { StockAlertButton } from "../../../components/StockAlertButton";
import { EnexAskButton } from "../../../components/EnexAskButton";
import { getPricedPublicProductBySlug, getPublicProductBySlug } from "../../../lib/catalog-repository";
import { getCurrentCustomer } from "../../../lib/customer-auth";
import { isFavorite } from "../../../lib/favorites-repository";
import { isSubscribedToStock } from "../../../lib/stock-notify-repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);

  return {
    title: product ? `${product.name} | ENTAŞBURADA` : "Ürün | ENTAŞBURADA",
    description: product?.specs.map((spec) => `${spec.label}: ${spec.value}`).join(", ")
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const customer = await getCurrentCustomer();
  const product = await getPricedPublicProductBySlug(slug, customer);

  if (!product) {
    notFound();
  }

  const [favorited, subscribedToStock] = customer
    ? await Promise.all([
        isFavorite(customer.id, product.sku, product.slug),
        product.quoteOnly ? false : isSubscribedToStock(customer.id, product.sku, product.slug)
      ])
    : [false, false];

  return (
    <main className="productDetailPage">
      <ProductViewTracker
        product={{
          productSlug: product.slug,
          productName: product.name,
          sku: product.sku,
          brand: product.brand,
          category: product.category
        }}
      />
      <section className="shell breadcrumb">
        <a href="/">Ana sayfa</a>
        <span>/</span>
        <a href={`/catalog?category=${encodeURIComponent(product.category)}`}>{product.category}</a>
        <span>/</span>
        <strong>{product.sku}</strong>
      </section>

      <section className="shell productDetailGrid">
        <div className="galleryPanel">
          {product.quoteOnly || product.galleryImages?.length ? (
            <ProductGallery key={product.slug} name={product.name} images={[product.image, ...(product.galleryImages ?? [])]} />
          ) : (
            <>
              <div className="mainProductImage">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="thumbnailRow">
                <button type="button">
                  <img src={product.image} alt="" />
                </button>
                <button type="button">
                  <FileText size={20} aria-hidden="true" />
                  Datasheet
                </button>
                <button type="button">
                  <ShieldCheck size={20} aria-hidden="true" />
                  Garanti
                </button>
              </div>
            </>
          )}
        </div>

        <article className="productInfoPanel">
          <div className="productTitleBlock">
            <div className="brandLine">
              {product.quoteOnly ? <a href={`/catalog?brand=${encodeURIComponent(product.brand)}`}>{product.brand}</a> : <span>{product.brand}</span>}
              <StatusPill tone="neutral">SKU: {product.sku}</StatusPill>
            </div>
            <h1>{product.name}</h1>
            <p>
              {product.barcode ? `Barkod ${product.barcode} · ` : ""}
              {product.manufacturerCode ? `Üretici kodu ${product.manufacturerCode} · ` : ""}
              Kategori {product.category}
            </p>
          </div>

          {!product.quoteOnly ? (
            <div className="detailBadges">
              {product.badges.map((badge) => (
                <span className="campaignBadge" key={badge}>
                  {badge}
                </span>
              ))}
            </div>
          ) : null}

          {product.quoteOnly ? (
            product.description ? <p className="productDescription">{product.description}</p> : null
          ) : (
            <>
              <StockBadge tone={product.stockTone} label={product.stockLabel} />
              {product.stockTone === "out_of_stock" || product.stockTone === "incoming" ? (
                <StockAlertButton
                  sku={product.sku}
                  name={product.name}
                  slug={product.slug}
                  isSubscribed={subscribedToStock}
                  isAuthenticated={Boolean(customer)}
                />
              ) : null}

              <PriceGate
                isApprovedDealer={Boolean(customer)}
                price={product.price}
                listPrice={product.listPrice}
                discountRate={product.discountRate}
                priceLabel={product.priceLabel}
                unavailableMessage={product.priceUnavailableMessage}
              />

              <FreeShippingBanner variant="product" />

              <EnexAskButton
                label={product.stockTone === "out_of_stock" || product.stockTone === "incoming" ? "EnexAI ile alternatifini bul" : "Bu ürünü EnexAI'ye sor"}
                prompt={product.stockTone === "out_of_stock" || product.stockTone === "incoming"
                  ? "Şu an incelediğim ürünün stokta olan alternatiflerini göster."
                  : "Şu an incelediğim ürünün özelliklerini anlat ve yanında gerekebilecek tamamlayıcı ürünleri göster."}
              />

              <div className="purchaseRules">
                <div>
                  <Box size={18} aria-hidden="true" />
                  <span>Minimum teklif miktarı</span>
                  <strong>
                    {product.minOrder} {product.unitType}
                  </strong>
                </div>
                <div>
                  <PackageCheck size={18} aria-hidden="true" />
                  <span>{product.warehouseAvailability}</span>
                  <strong>{product.stockLabel} · {product.stockRange}</strong>
                </div>
                <div>
                  <Truck size={18} aria-hidden="true" />
                  <span>Tahmini termin</span>
                  <strong>{product.deliveryEstimate}</strong>
                </div>
                <div>
                  <Scale size={18} aria-hidden="true" />
                  <span>KDV</span>
                  <strong>Dahil (%{product.taxRate})</strong>
                </div>
              </div>

              <BulkQuoteCampaign
                variant="product"
                product={{ productSlug: product.slug, sku: product.sku, name: product.name, unit: product.unitType }}
              />
            </>
          )}

          <div className="detailActions">
            {product.quoteOnly ? (
              <a className="btn btnPrimary" href={productQuoteHref({ productSlug: product.slug, sku: product.sku, name: product.name, unit: product.unitType })}>
                <FileText size={18} aria-hidden="true" />
                Teklif Al
              </a>
            ) : (
              <>
                <AddToCartControl
                  slug={product.slug}
                  sku={product.sku}
                  name={product.name}
                  unit={product.unitType}
                  minOrder={product.minOrder}
                  isAuthenticated={Boolean(customer)}
                  variant="detail"
                />
                <AddToQuoteButton productSlug={product.slug} sku={product.sku} name={product.name} unit={product.unitType} />
              </>
            )}
            <FavoriteButton
              sku={product.sku}
              slug={product.slug}
              name={product.name}
              isFavorite={favorited}
              isAuthenticated={Boolean(customer)}
              redirectTo={`/products/${product.slug}`}
            />
            {!product.quoteOnly ? (
              <a
                className="btn btnSecondary"
                href={customer ? `/quick-order?productSlug=${encodeURIComponent(product.slug)}&sku=${encodeURIComponent(product.sku)}&name=${encodeURIComponent(product.name)}&unit=${encodeURIComponent(product.unitType)}` : "/login?next=/quick-order"}
              >
                <ShoppingCart size={18} aria-hidden="true" />
                Toplu Sipariş Ekranı
              </a>
            ) : null}
          </div>
        </article>
      </section>

      <section className="shell detailTabs">
        {!product.quoteOnly ? (
          <div className="tabList" role="tablist" aria-label="Ürün detay sekmeleri">
            <button type="button" className="active">
              Açıklama
            </button>
            <button type="button">Teknik özellikler</button>
            <button type="button">Paketleme</button>
            <button type="button">Uyumlu ürünler</button>
            <button type="button">Dokümanlar</button>
            <button type="button">SSS</button>
          </div>
        ) : null}
        <div className={product.quoteOnly ? "tabPanel fullWidth" : "tabPanel"}>
          <div>
            <h2>{product.quoteOnly ? "Teknik özellikler" : "Ürün bilgileri"}</h2>
            {!product.quoteOnly && product.description ? <p className="productDescription">{product.description}</p> : null}
            <div className="specTable">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <span>{spec.label}</span>
                  <strong>{spec.value}</strong>
                </div>
              ))}
              {!product.quoteOnly ? (
                <>
                  <div>
                    <span>Paket içi adet</span>
                    <strong>{product.packageQuantity}</strong>
                  </div>
                  <div>
                    <span>Palet içi koli</span>
                    <strong>{product.palletQuantity}</strong>
                  </div>
                  <div>
                    <span>Garanti</span>
                    <strong>{product.warrantyMonths ? `${product.warrantyMonths} ay` : "Ürün tipine bağlı"}</strong>
                  </div>
                </>
              ) : null}
            </div>
          </div>
          {!product.quoteOnly ? (
            <aside className="documentList">
              <strong>Teknik dokümanlar</strong>
              <a href="/technical-documents">
                <FileText size={17} aria-hidden="true" />
                Ürün datasheet PDF
              </a>
              <a href="/technical-documents">
                <FileText size={17} aria-hidden="true" />
                Garanti belgesi
              </a>
              <a href="/technical-documents">
                <FileText size={17} aria-hidden="true" />
                Kullanım kılavuzu
              </a>
            </aside>
          ) : null}
        </div>
      </section>
    </main>
  );
}
