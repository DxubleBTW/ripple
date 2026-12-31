type Entry = { amount: number; reason: string };
type OpenNeed = {
  createdById: string;
  credits: number;
  escrowed: boolean;
  fulfilled: boolean;
  cancelled: boolean;
};

export function summarizeLedger(
  entries: Entry[],
  needs: OpenNeed[],
  userId: string,
) {
  const held = needs
    .filter(
      (n) =>
        n.createdById === userId && n.escrowed && !n.fulfilled && !n.cancelled,
    )
    .reduce((sum, n) => sum + n.credits, 0);

  const earned = entries
    .filter((e) => e.amount > 0 && e.reason.startsWith("Earned"))
    .reduce((sum, e) => sum + e.amount, 0);

  const outflow = entries
    .filter((e) => e.amount < 0)
    .reduce((sum, e) => sum - e.amount, 0);

  const refunded = entries
    .filter((e) => e.amount > 0 && e.reason.startsWith("Refunded"))
    .reduce((sum, e) => sum + e.amount, 0);

  return { earned, held, spent: Math.max(0, outflow - refunded - held) };
}
