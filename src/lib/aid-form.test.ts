import { describe, expect, it } from "vitest";

import { parseAidForm, toDateInput, type AidFormValues } from "~/lib/aid-form";

const today = new Date(2027, 0, 10, 12);

const valid: AidFormValues = {
  disbursementDate: "2027-02-01",
  billAmount: "1500",
  weeklyLiving: "120",
  savings: "300",
  familyIncome: "48000",
  state: "TX",
  collegeId: "228778",
  collegeName: "Example University",
  major: "Computer Science",
};

describe("parseAidForm", () => {
  it("parses a valid form into numbers and a UTC date", () => {
    const result = parseAidForm(valid, today);
    expect(typeof result).toBe("object");
    if (typeof result === "string") return;
    expect(result.billAmount).toBe(1500);
    expect(result.disbursementDate.toISOString()).toBe(
      "2027-02-01T00:00:00.000Z",
    );
  });

  it("accepts today as the disbursement date", () => {
    const result = parseAidForm(
      { ...valid, disbursementDate: "2027-01-10" },
      today,
    );
    expect(typeof result).toBe("object");
  });

  it("rejects a past date", () => {
    expect(
      parseAidForm({ ...valid, disbursementDate: "2027-01-09" }, today),
    ).toMatch(/today or later/);
  });

  it("rejects a malformed or missing date", () => {
    expect(parseAidForm({ ...valid, disbursementDate: "" }, today)).toMatch(
      /Pick the date/,
    );
    expect(
      parseAidForm({ ...valid, disbursementDate: "2027-13-45" }, today),
    ).toMatch(/Pick the date/);
  });

  it("rejects blank, negative and non-finite amounts", () => {
    expect(parseAidForm({ ...valid, savings: "" }, today)).toMatch(/number/);
    expect(parseAidForm({ ...valid, billAmount: "-5" }, today)).toMatch(
      /number/,
    );
    expect(parseAidForm({ ...valid, weeklyLiving: "1e999" }, today)).toMatch(
      /number/,
    );
  });

  it("requires state, college and major", () => {
    expect(parseAidForm({ ...valid, major: "" }, today)).toMatch(/Choose/);
  });
});

describe("toDateInput", () => {
  it("formats a stored date as YYYY-MM-DD", () => {
    expect(toDateInput(new Date("2027-02-01T00:00:00Z"))).toBe("2027-02-01");
  });
});
