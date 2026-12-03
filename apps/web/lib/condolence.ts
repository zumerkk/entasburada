/** One shared, absolute publication window for the announcement and intro video. */
export const CONDOLENCE = {
  startsAt: "2026-12-03T20:55:00+03:00",
  endsAt: "2026-12-04T20:55:00+03:00",
  posterUrl: "/duyurular/kamil-uyan-taziye.jpeg"
} as const;

export function isCondolenceActive(now = Date.now()): boolean {
  return now >= Date.parse(CONDOLENCE.startsAt) && now < Date.parse(CONDOLENCE.endsAt);
}
