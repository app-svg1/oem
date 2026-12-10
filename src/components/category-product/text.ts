/** Small text helpers for the category ranking and product pages. Pure, safe anywhere. */

/**
 * A category name for use mid-sentence: "Lithium batteries" → "lithium batteries".
 * Names that start with an acronym or a letter-hyphen word keep their case
 * ("VHF radios", "EPIRBs and PLBs", "T-top shades", "12V fans").
 */
export function inSentence(name: string): string {
  if (name.length < 2) return name;
  const second = name[1];
  if (second !== second.toLowerCase() || !/[a-z]/.test(second)) return name;
  return name[0].toLowerCase() + name.slice(1);
}
