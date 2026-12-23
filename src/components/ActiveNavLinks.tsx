"use client";

import { usePathname } from "next/navigation";
import { NavLinks } from "@/components/NavLinks";

export function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}
