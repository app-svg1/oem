import type { ProType } from "@/lib/types";

/** Short label for a pro's type: city lines, filters, ledgers. */
export const proTypeLabels: Record<ProType, string> = {
  mobile: "Mobile",
  shop: "Shop",
  both: "Mobile and shop",
};

/** What the type means for the boat owner, for the profile page. */
export const proTypeDescriptions: Record<ProType, string> = {
  mobile: "Comes to your slip, lift or driveway",
  shop: "Work is done at their shop",
  both: "Comes to your boat or works at their shop",
};
