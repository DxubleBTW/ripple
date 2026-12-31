import { describe, expect, it } from "vitest";

import {
  assertUnderEarnCap,
  DAILY_EARN_CAP,
  holdCredits,
  refundCredits,
  releaseEscrow,
  transferCredits,
  type CreditStore,
  type LedgerEntry,
} from "~/server/credits";

type Dated = LedgerEntry & { at: Date };

function memoryStore(balances: Record<string, number>) {
  const ledger: Dated[] = [];
  const calls: string[] = [];
  const store: CreditStore = {
    debit(userId, amount) {
      calls.push(`debit:${userId}`);
      const balance = balances[userId] ?? 0;
      if (balance < amount) return Promise.resolve(false);
      balances[userId] = balance - amount;
      return Promise.resolve(true);
    },
    credit(userId, amount) {
      calls.push(`credit:${userId}`);
      balances[userId] = (balances[userId] ?? 0) + amount;
      return Promise.resolve();
    },
    record(entries) {
      for (const entry of entries) ledger.push({ ...entry, at: new Date() });
      return Promise.resolve();
    },
    earnedSince(userId, since) {
      const total = ledger
        .filter((e) => e.userId === userId && e.amount > 0 && e.at >= since)
        .reduce((sum, e) => sum + e.amount, 0);
      return Promise.resolve(total);
    },
  };
  return { store, balances, ledger, calls };
}

const transfer = {
  amount: 5,
  fromReason: "Spent",
  toReason: "Earned",
  insufficientMessage: "not enough",
};

describe("transferCredits", () => {
  it("moves credits and writes two balanced ledger rows", async () => {
    const m = memoryStore({ a: 10, b: 0 });
    await transferCredits(m.store, { ...transfer, from: "a", to: "b" });
    expect(m.balances).toEqual({ a: 5, b: 5 });
    expect(m.ledger.map((e) => e.amount).sort()).toEqual([-5, 5]);
    expect(m.ledger.reduce((s, e) => s + e.amount, 0)).toBe(0);
  });

  it("rejects when the payer cannot afford it and leaves a clean ledger", async () => {
    const m = memoryStore({ a: 2, b: 0 });
    await expect(
      transferCredits(m.store, { ...transfer, from: "a", to: "b" }),
    ).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(m.ledger).toHaveLength(0);
    expect(m.balances.a).toBe(2);
  });

  it("rejects transfers to the same account", async () => {
    const m = memoryStore({ a: 10 });
    await expect(
      transferCredits(m.store, { ...transfer, from: "a", to: "a" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("always touches the lower user id first so concurrent transfers cannot deadlock", async () => {
    const forward = memoryStore({ a: 10, b: 10 });
    await transferCredits(forward.store, { ...transfer, from: "a", to: "b" });
    const backward = memoryStore({ a: 10, b: 10 });
    await transferCredits(backward.store, { ...transfer, from: "b", to: "a" });
    expect(forward.calls).toEqual(["debit:a", "credit:b"]);
    expect(backward.calls).toEqual(["credit:a", "debit:b"]);
  });

  it("keeps the total supply constant across many transfers", async () => {
    const m = memoryStore({ a: 20, b: 20, c: 20 });
    const pairs = [
      ["a", "b"],
      ["b", "c"],
      ["c", "a"],
      ["a", "c"],
    ] as const;
    for (const [from, to] of pairs) {
      await transferCredits(m.store, { ...transfer, from, to });
    }
    const total = Object.values(m.balances).reduce((s, n) => s + n, 0);
    expect(total).toBe(60);
  });
});

describe("escrow", () => {
  it("holds credits at post time and refuses an overdraft", async () => {
    const m = memoryStore({ a: 5 });
    await holdCredits(m.store, "a", 5, "Held");
    expect(m.balances.a).toBe(0);
    await expect(holdCredits(m.store, "a", 1, "Held")).rejects.toMatchObject({
      code: "PRECONDITION_FAILED",
    });
    expect(m.ledger).toHaveLength(1);
  });

  it("releases held credits to the helper without charging the poster again", async () => {
    const m = memoryStore({ poster: 5, helper: 0 });
    await holdCredits(m.store, "poster", 5, "Held");
    await releaseEscrow(m.store, "helper", 5, "Earned");
    expect(m.balances).toEqual({ poster: 0, helper: 5 });
  });

  it("refunds a cancelled post in full", async () => {
    const m = memoryStore({ poster: 5 });
    await holdCredits(m.store, "poster", 5, "Held");
    await refundCredits(m.store, "poster", 5, "Refunded");
    expect(m.balances.poster).toBe(5);
    expect(m.ledger.reduce((s, e) => s + e.amount, 0)).toBe(0);
  });
});

describe("assertUnderEarnCap", () => {
  it("allows earning up to the daily cap", async () => {
    const m = memoryStore({ a: 0 });
    await expect(
      assertUnderEarnCap(m.store, "a", DAILY_EARN_CAP),
    ).resolves.toBeUndefined();
  });

  it("blocks earning past the daily cap", async () => {
    const m = memoryStore({ a: 0 });
    await releaseEscrow(m.store, "a", DAILY_EARN_CAP, "Earned");
    await expect(assertUnderEarnCap(m.store, "a", 1)).rejects.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
  });
});
