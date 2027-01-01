type Person = { id: string; name: string | null } | null;
type Favor = { createdBy: Person; claimedBy?: Person; fulfilledBy?: Person };

/** Names of everyone a student has traded help with, newest first. */
export function circleOf(favors: Favor[], userId: string) {
  const names = new Map<string, string>();
  for (const { createdBy, claimedBy, fulfilledBy } of favors) {
    const helper = fulfilledBy ?? claimedBy;
    if (!createdBy || !helper) continue;
    const other = createdBy.id === userId ? helper : createdBy;
    if (other.id !== userId && other.name) names.set(other.id, other.name);
  }
  return [...names.values()].slice(0, 8);
}
