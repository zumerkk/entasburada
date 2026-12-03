"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Ribbon, X } from "lucide-react";
import { CONDOLENCE, isCondolenceActive } from "../lib/condolence";
import styles from "./Condolence.module.css";

const CondolenceContext = createContext(false);

export function CondolencePeriod({ initialActive, children }: { initialActive: boolean; children: React.ReactNode }) {
  const [active, setActive] = useState(initialActive);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      const now = Date.now();
      setActive(isCondolenceActive(now));
      const nextBoundary = [Date.parse(CONDOLENCE.startsAt), Date.parse(CONDOLENCE.endsAt)].find((time) => time > now);
      if (nextBoundary !== undefined) {
        timer = setTimeout(refresh, Math.min(nextBoundary - now, 2_147_483_647));
      }
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <CondolenceContext.Provider value={active}>{children}</CondolenceContext.Provider>;
}

export function useCondolencePeriod() {
  return useContext(CondolenceContext);
}

export function CondolenceBand() {
  const active = useCondolencePeriod();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  if (!active || dismissed || pathname.startsWith("/admin")) return null;

  return (
    <aside id="taziye" className={styles.band} aria-label="Başsağlığı duyurusu">
      <div className={styles.inner}>
        <details className={styles.notice}>
          <summary className={styles.summary}>
            <Ribbon className={styles.ribbon} size={25} strokeWidth={1.5} aria-hidden="true" />
            <span className={styles.summaryText}>
              <strong>Başımız sağ olsun</strong>
              <span>Kamil UYAN<span className={styles.remembrance}>’ı rahmetle anıyoruz.</span></span>
            </span>
            <span className={styles.readMore}><span>Mesajı oku</span><ChevronDown size={16} aria-hidden="true" /></span>
          </summary>
          <div className={styles.panel}>
            <div className={styles.heading}>
              <p className={styles.eyebrow}>Vefat ve başsağlığı</p>
              <h2>Kamil UYAN</h2>
              <p className={styles.verse}>“Biz Allah’a aidiz ve şüphesiz O’na döneceğiz.” <span>(Bakara, 156)</span></p>
              <span className={styles.signature}>ENTAŞ ailesi</span>
            </div>
            <div className={styles.message}>
              <p>Kırıkkale Delice Belediye Başkanımız <strong>Sayın Yılmaz UYAN’ın</strong> kıymetli babası <strong>Kamil UYAN</strong>, bir süredir gördüğü tedavinin ardından Hakk’ın rahmetine kavuşmuştur.</p>
              <p>Merhuma Allah’tan rahmet; başta Sayın Başkanımız olmak üzere kederli ailesine, yakınlarına ve sevenlerine sabır ve başsağlığı dileriz. <span className={styles.prayer}>Mekânı cennet olsun.</span></p>
              <a className={styles.posterLink} href={CONDOLENCE.posterUrl} target="_blank" rel="noopener noreferrer">Taziye görselini görüntüle <span className="srOnly">(yeni sekmede açılır)</span><span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </details>
        <button
          className={styles.dismiss}
          type="button"
          aria-label="Başsağlığı duyurusunu gizle"
          onClick={() => {
            setDismissed(true);
            const destination = Array.from(document.querySelectorAll<HTMLElement>("header a[href], main a[href], main button"))
              .find((element) => element.getClientRects().length > 0);
            destination?.focus({ preventScroll: true });
          }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
