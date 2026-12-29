import { describe, expect, it } from "vitest";

import { GREETINGS, greetingPeriod, pickGreeting } from "@/components/home/greetings";

describe("time-based greeting", () => {
  it("is a morning greeting before 12:00 PM", () => {
    expect(greetingPeriod(0)).toBe("morning");
    expect(greetingPeriod(11)).toBe("morning");
  });

  it("is an afternoon greeting from 12:00 PM to 5:59 PM", () => {
    expect(greetingPeriod(12)).toBe("afternoon");
    expect(greetingPeriod(17)).toBe("afternoon");
  });

  it("is an evening greeting from 6:00 PM to 11:59 PM", () => {
    expect(greetingPeriod(18)).toBe("evening");
    expect(greetingPeriod(23)).toBe("evening");
  });

  it("never calls the visitor Gemini", () => {
    for (const period of ["morning", "afternoon", "evening"] as const) {
      expect(GREETINGS[period]).toContain(pickGreeting(period));
      for (const line of GREETINGS[period]) expect(line).not.toMatch(/gemini/i);
    }
  });
});
