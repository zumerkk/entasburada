import type { Metadata } from "next";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { PresenceBeacon } from "../components/PresenceBeacon";
import { QuoteBasketBar } from "../components/QuoteBasketBar";
import { VideoPopup } from "../components/VideoPopup";
import { EnexAssistant } from "../components/enexai/EnexAssistant";
import { CondolenceBand, CondolencePeriod } from "../components/CondolencePeriod";
import { isCondolenceActive } from "../lib/condolence";
import "./globals.css";

export const metadata: Metadata = {
  title: "ENTAŞBURADA | Profesyonellerin Toptan Hırdavat Platformu",
  description: "Hırdavat, yapı market, endüstriyel ekipman ve teknik sarf ürünleri için B2B bayi ticaret platformu.",
  metadataBase: new URL("https://entasburada.com"),
  openGraph: {
    title: "ENTAŞBURADA",
    description: "Bayi onaylı fiyatlandırma ve profesyonel ürün kataloğu.",
    siteName: "ENTAŞBURADA",
    type: "website"
  },
  icons: {
    icon: "/brand/entas-logo.png",
    apple: "/brand/entas-logo.png"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <CondolencePeriod initialActive={isCondolenceActive()}>
          <Header />
          <CondolenceBand />
          {children}
          <QuoteBasketBar />
          <VideoPopup />
          <PresenceBeacon />
          <EnexAssistant />
          <Footer />
        </CondolencePeriod>
      </body>
    </html>
  );
}
