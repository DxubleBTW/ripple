import { categoryStone } from "~/lib/categories";

/** Repeatable 0 to 1 value, so a post keeps the same stone on every visit. */
export function grain(text: string, salt: number) {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 10000) / 10000;
}

export function stoneStyle(seed: string, category: string) {
  const edge = (salt: number) => Math.round(43 + grain(seed, salt) * 15);
  const [a, b, c, d] = [edge(1), edge(2), edge(3), edge(4)];
  return {
    "--stone": categoryStone(category),
    "--vein": `${Math.round(10 + grain(seed, 5) * 50)}deg`,
    borderRadius: `${a}% ${100 - a}% ${b}% ${100 - b}% / ${c}% ${d}% ${100 - d}% ${100 - c}%`,
  } as React.CSSProperties;
}
