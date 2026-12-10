"use client";

import { useState } from "react";
import { Chip, ChipGroup } from "@/components/ui";

const filters = ["All", "Tested", "Tips"] as const;

/** Button chips (onClick) need a client component; this one also proves the ui barrel works client-side. */
export function ChipToggleDemo() {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  return (
    <ChipGroup label="Sample toggle filter">
      {filters.map((f) => (
        <Chip key={f} active={active === f} onClick={() => setActive(f)}>
          {f}
        </Chip>
      ))}
    </ChipGroup>
  );
}
