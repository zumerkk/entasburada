import { describe, expect, it } from "vitest";
import { CONDOLENCE, isCondolenceActive } from "./condolence";

describe("condolence publication window", () => {
  const start = Date.parse(CONDOLENCE.startsAt);
  const end = Date.parse(CONDOLENCE.endsAt);

  it("lasts exactly 24 hours", () => {
    expect(end - start).toBe(24 * 60 * 60 * 1000);
  });

  it.each([
    ["before publication", start - 1, false],
    ["at publication", start, true],
    ["just before expiry", end - 1, true],
    ["at expiry", end, false],
    ["after expiry", end + 1, false]
  ])("handles %s", (_label, now, expected) => {
    expect(isCondolenceActive(now)).toBe(expected);
  });
});
