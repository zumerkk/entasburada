import { ArrowRight, FileText, Gauge, PackageSearch, Truck } from "lucide-react";
import { ProductCard, TrustStrip } from "@entas/ui";
import { AddToCartControl } from "../components/AddToCartControl";
import { BulkQuoteCampaign } from "../components/BulkQuoteCampaign";
import { HomeHeroSlider } from "../components/HomeHeroSlider";
import { HomeAnnouncement } from "../components/CondolencePeriod";
import { getCatalogNavigation, getCatalogOverview, getFeaturedPublicProducts, getPricedPublicProducts } from "../lib/catalog-repository";
import { getCurrentCustomer } from "../lib/customer-auth";
import { sectors } from "../data/catalog";

const levnyBrand = "Levny Home";
const levnyCatalogUrl = `/catalog?brand=${encodeURIComponent(levnyBrand)}`;
const levnyCollections = [
  { series: "LINE", sku: "LH-LINE-E80-SET", sizes: "55 · 65 · 80 cm" },
  { series: "LUMA", sku: "LH-LUMA-80-SET", sizes: "55 · 65 · 80 · 100 cm" }
];

const trustItems = [
  { title: "Herkese aynı fiyat", body: "Onaylı hesaplarda ortak marka fiyatları uygulanır." },
  { title: "Hızlı sipariş", body: "SKU, barkod veya Excel ile toplu sipariş altyapısı." },
  { title: "Teknik destek", body: "Ürün, alternatif ve doküman desteği tek merkezde." },
  { title: "Kargo bizden", body: "10.000 TL ve üzeri sepetlerde ücretsiz kargo." }
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const customer = await getCurrentCustomer();
  const [featuredProducts, overview, categoryCards, levnyProducts] = await Promise.all([
    getFeaturedPublicProducts(8, customer),
    getCatalogOverview(),
    getCatalogNavigation(),
    getPricedPublicProducts({ brand: levnyBrand, limit: 20 }, customer)
  ]);
  const quickCards = categoryCards.slice(0, 12);
  const levnyCovers = levnyCollections.flatMap((collection) => {
    const cover = levnyProducts.items.find((product) => product.sku === collection.sku);
    return cover ? [{ ...collection, cover }] : [];
  });

  return (
    <main>
      <HomeAnnouncement>
        <HomeHeroSlider
          metrics={{
            activeProducts: formatCount(overview.store.importSummary.active),
            pricedProducts: formatCount(overview.store.importSummary.priced),
            stockedProducts: formatCount(overview.store.products.filter(
              (product) => product.status === "ACTIVE" && ["in_stock", "low_stock"].includes(product.stockStatus)
            ).length)
          }}
        />
        <BulkQuoteCampaign variant="home" />
      </HomeAnnouncement>

      <section className="shell quickCategories" aria-labelledby="quick-categories-title">
        <div className="sectionHeader">
          <div>
            <span className="eyebrow dark">Hızlı kategori</span>
            <h2 id="quick-categories-title">En çok kullanılan satın alma yolları</h2>
          </div>
          <a className="textLink" href="/catalog">
            Ana Katalog
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="categoryGrid">
          {quickCards.map((family) => (
            <a className="categoryCard" href={family.href} key={family.slug}>
              <span className="categoryCardMedia">
                <img src={family.imageUrl || "/images/hero-tools-v2.webp"} alt="" loading="lazy" decoding="async" />
                <span className="categoryCardIcon"><PackageSearch size={20} aria-hidden="true" /></span>
              </span>
              <span className="categoryCardBody">
                <strong>{family.label}</strong>
                <span>{formatCount(family.count)} ürün</span>
              </span>
              <ArrowRight className="categoryCardArrow" size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      {levnyCovers.length > 0 ? (
        <section className="shell levnyHomeSection" aria-labelledby="levny-home-title">
          <div className="sectionHeader">
            <h2 id="levny-home-title">Levny Home Banyo Dolapları</h2>
            <a className="textLink" href={levnyCatalogUrl}>
              Tüm Modeller
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="levnyCollectionGrid">
            {levnyCovers.map(({ series, sizes, cover }) => (
              <a key={series} className="levnyCollectionCard" href={`${levnyCatalogUrl}&q=${series}`}>
                <img src={cover.image} alt="" width={1122} height={1402} loading="lazy" decoding="async" />
                <span className="levnyCollectionText">
                  <strong>{series}</strong>
                  <span>{sizes}</span>
                  <span className="textLink">Seriyi İncele <ArrowRight size={16} aria-hidden="true" /></span>
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="shell campaignBand">
        <div>
          <span className="eyebrow dark">Bayi kampanyaları</span>
          <h2>Koli, palet ve proje bazlı teklif akışları hazır</h2>
          <p>
            Ürün fiyatı görünmeden de teknik detay, stok durumu ve teklif talebi çalışır. Ortak marka fiyatları
            onaylı bayi hesabında açılır ve KDV dahildir.
          </p>
        </div>
        <a className="btn btnPrimary" href="/quote">
          <FileText size={18} aria-hidden="true" />
          Toplu Teklif Talep Et
        </a>
      </section>

      <section className="shell productSection" aria-labelledby="featured-products-title">
        <div className="sectionHeader">
          <div>
            <span className="eyebrow dark">Öne çıkan ürünler</span>
            <h2 id="featured-products-title">Gerçek ithal katalog, fiyat kilitli gösterim</h2>
          </div>
          <a className="textLink" href="/catalog">
            Kataloğa git
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="productGrid">
          {featuredProducts.items.map((product) => (
            <ProductCard
              key={product.slug}
              href={`/products/${product.slug}`}
              productSlug={product.slug}
              unit={product.unitType}
              brand={product.brand}
              name={product.name}
              sku={product.sku}
              category={product.category}
              image={product.image}
              stockTone={product.stockTone}
              stockLabel={product.stockLabel}
              badges={product.badges}
              isApprovedDealer={Boolean(customer)}
              price={product.price}
              listPrice={product.listPrice}
              discountRate={product.discountRate}
              priceLabel={product.priceLabel}
              priceUnavailableMessage={product.priceUnavailableMessage}
              quoteOnly={product.quoteOnly}
              cartAction={
                <AddToCartControl
                  slug={product.slug}
                  sku={product.sku}
                  name={product.name}
                  unit={product.unitType}
                  minOrder={product.minOrder}
                  isAuthenticated={Boolean(customer)}
                />
              }
            />
          ))}
        </div>
      </section>

      <section className="sectorBand">
        <div className="shell">
          <div className="sectionHeader">
            <div>
              <span className="eyebrow">Sektöre göre çözümler</span>
              <h2>Satın alma alışkanlığınıza göre katalog yolları</h2>
            </div>
          </div>
          <div className="sectorGrid">
            {sectors.map((sector) => (
              <a href={sector.href} key={sector.label}>
                {sector.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="shell trustSection">
        <TrustStrip items={trustItems} />
      </section>

      <section className="shell operationalBand">
        <div className="opItem">
          <Gauge size={22} aria-hidden="true" />
          <strong>Fiyat motoru</strong>
          <span>Bütün müşterilerde aynı marka kuralı uygulanır; müşteriye özel iskonto yoktur.</span>
        </div>
        <div className="opItem">
          <Truck size={22} aria-hidden="true" />
          <strong>Stok görünürlüğü</strong>
          <span>Gerçek stok durumu, güvenli stok aralığı, depo ve tahmini teslim süresi gösterilir.</span>
        </div>
        <div className="opItem">
          <FileText size={22} aria-hidden="true" />
          <strong>Import altyapısı</strong>
          <span>Mirsan ve EuroMix XML kaynakları katalog deposuna senkronize edilir.</span>
        </div>
      </section>
    </main>
  );
}

function formatCount(value: number): string {
  return value.toLocaleString("tr-TR");
}
