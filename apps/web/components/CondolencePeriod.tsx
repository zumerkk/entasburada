"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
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
  if (!active || pathname.startsWith("/admin")) return null;

  return (
    <aside className={styles.band} aria-label="Başsağlığı duyurusu">
      <a href="/#taziye"><span>Başımız sağ olsun.</span> Kamil UYAN’ı rahmetle anıyoruz.<span className={styles.bandLink}>Taziye mesajı →</span></a>
    </aside>
  );
}

export function HomeAnnouncement({ children }: { children: React.ReactNode }) {
  const active = useCondolencePeriod();
  if (!active) return children;

  return (
    <section id="taziye" className={styles.announcement} aria-labelledby="condolence-name">
      <div className={styles.frame}>
        <p className={styles.verse}>“Biz Allah’a aidiz ve şüphesiz O’na döneceğiz.” <span>(Bakara, 156)</span></p>
        <p className={styles.eyebrow}>Vefat ve başsağlığı</p>
        <p className={styles.introduction}>Kırıkkale Delice Belediye Başkanımız<br /><strong>Sayın Yılmaz UYAN’ın</strong> kıymetli babası</p>
        <h1 id="condolence-name">Kamil UYAN</h1>
        <span className={styles.rule} aria-hidden="true" />
        <p className={styles.message}>bir süredir gördüğü tedavinin ardından<br className={styles.desktopBreak} /> Hakk’ın rahmetine kavuşmuştur.</p>
        <p className={styles.message}>Merhuma Allah’tan rahmet; başta Sayın Başkanımız olmak üzere kederli ailesine, yakınlarına ve sevenlerine sabır ve başsağlığı dileriz.</p>
        <p className={styles.prayer}>Mekânı cennet olsun.</p>
        <div className={styles.signature}><strong>ENTAŞ</strong><span>Türkiye’nin yapı marketi</span></div>
        <a className={styles.posterLink} href={CONDOLENCE.posterUrl} target="_blank" rel="noopener noreferrer">Taziye görselini görüntüle <span className="srOnly">(yeni sekmede açılır)</span><span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
