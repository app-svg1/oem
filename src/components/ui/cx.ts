/** Joins class names, skipping empty and false values. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** True for links that should be a plain <a> (tel:, mailto:, other sites, #anchors) instead of next/link. */
export function isPlainHref(href: string): boolean {
  return /^(https?:|tel:|mailto:|sms:|#)/i.test(href);
}

/** True for links that leave the site. */
export function isExternalHref(href: string): boolean {
  return /^https?:/i.test(href);
}
