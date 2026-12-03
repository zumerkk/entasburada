import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONDOLENCE } from "../../../../lib/condolence";

const mocks = vi.hoisted(() => ({ settings: vi.fn(), customer: vi.fn() }));
vi.mock("../../../../lib/brand-settings", () => ({ getPublicVideoPopupSettings: mocks.settings }));
vi.mock("../../../../lib/customer-auth", () => ({ getCurrentCustomer: mocks.customer }));

import { GET } from "./route";

const settings = {
  enabled: true,
  title: "ENTAŞBURADA açılış videosu",
  description: "",
  videoUrl: "/brand/jingle.mp4",
  posterUrl: "",
  ctaText: "",
  ctaHref: "/catalog",
  frequency: "first_visit",
  startsAt: "",
  endsAt: "",
  showToGuests: true,
  showToCustomers: true,
  segmentTargets: [] as string[],
  closeOnOutsideClick: true,
  closeOnEsc: true,
  autoCloseOnEnded: true
};

beforeEach(() => {
  vi.useFakeTimers();
  mocks.customer.mockReset().mockResolvedValue(null);
  mocks.settings.mockReset().mockResolvedValue({ ...settings });
});

afterEach(() => vi.useRealTimers());

describe("public opening video during the condolence announcement", () => {
  it.each([
    ["at publication", Date.parse(CONDOLENCE.startsAt)],
    ["immediately before expiry", Date.parse(CONDOLENCE.endsAt) - 1]
  ])("suppresses the video %s", async (_label, now) => {
    vi.setSystemTime(now);

    const response = await GET();

    expect(await response.json()).toEqual({ ...settings, enabled: false });
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("restores the saved video settings exactly at expiry", async () => {
    vi.setSystemTime(Date.parse(CONDOLENCE.endsAt));

    const response = await GET();

    expect(await response.json()).toEqual(settings);
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("continues to exclude guests when the saved settings exclude them", async () => {
    vi.setSystemTime(Date.parse(CONDOLENCE.endsAt) + 1);
    mocks.settings.mockResolvedValue({ ...settings, showToGuests: false });

    const response = await GET();

    expect((await response.json()).enabled).toBe(false);
  });

  it.each([
    ["approved segment", "dealer", true, true],
    ["different segment", "reseller", true, false],
    ["customer display disabled", "dealer", false, false]
  ])("preserves customer eligibility after expiry: %s", async (_label, segment, showToCustomers, enabled) => {
    vi.setSystemTime(Date.parse(CONDOLENCE.endsAt) + 1);
    mocks.customer.mockResolvedValue({ segment });
    mocks.settings.mockResolvedValue({ ...settings, segmentTargets: ["dealer"], showToCustomers });

    const response = await GET();

    expect((await response.json()).enabled).toBe(enabled);
    expect(mocks.settings).toHaveBeenCalledWith(segment);
  });
});
