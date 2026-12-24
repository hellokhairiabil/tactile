/** The next item whose label starts with what was typed, looking forward from `from`. -1 when none does. */
export function matchTyped(labels: string[], typed: string, from: number): number {
  const lower = typed.toLowerCase();
  // Pressing one letter again and again walks through the items that start with it.
  const repeated = [...lower].every(letter => letter === lower[0]);
  const wanted = repeated ? lower[0] : lower;
  const first = repeated ? from + 1 : Math.max(from, 0);
  for (let step = 0; step < labels.length; step++) {
    const index = (first + step) % labels.length;
    if (labels[index].trim().toLowerCase().startsWith(wanted)) return index;
  }
  return -1;
}
