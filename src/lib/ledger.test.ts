import { describe, expect, it } from "vitest";

import { summarizeLedger } from "~/lib/ledger";

const me = "me";

const need = (
  patch: Partial<Parameters<typeof summarizeLedger>[1][number]>,
) => ({
  createdById: me,
  credits: 4,
  escrowed: true,
  fulfilled: false,
  cancelled: false,
  ...patch,
});

describe("summarizeLedger", () => {
  it("counts only earned rows as earned", () => {
    const result = summarizeLedger(
      [
        { amount: 5, reason: "Welcome bonus" },
        { amount: 7, reason: "Earned: helped with notes" },
        { amount: 4, reason: "Refunded: Calc help" },
      ],
      [],
      me,
    );
    expect(result.earned).toBe(7);
  });

  it("separates credits still held from credits spent", () => {
    const result = summarizeLedger(
      [
        { amount: -4, reason: "Held for: open need" },
        { amount: -6, reason: "Held for: done need" },
      ],
      [need({ credits: 4 }), need({ credits: 6, fulfilled: true })],
      me,
    );
    expect(result.held).toBe(4);
    expect(result.spent).toBe(6);
  });

  it("does not treat a refund as money earned or spent", () => {
    const result = summarizeLedger(
      [
        { amount: -5, reason: "Held for: cancelled need" },
        { amount: 5, reason: "Refunded: cancelled need" },
      ],
      [need({ credits: 5, cancelled: true })],
      me,
    );
    expect(result).toEqual({ earned: 0, held: 0, spent: 0 });
  });

  it("ignores needs posted by someone else", () => {
    const result = summarizeLedger([], [need({ createdById: "other" })], me);
    expect(result.held).toBe(0);
  });
});
