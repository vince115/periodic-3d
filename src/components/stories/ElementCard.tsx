"use client";

import { useRouter } from "next/navigation";
import { ElementDetails } from "@/components/periodic-table/ElementDetails";
import { getElementByNumber } from "@/data/elements";
import { categoryPath } from "@/lib/stories-nav";

/** The explorer's element card on an element page: the interactive part of an otherwise server-rendered page. */
export function ElementCard({ number }: { number: number }) {
  const router = useRouter();
  return (
    <ElementDetails
      element={getElementByNumber(number)!}
      showClose={false}
      onClose={() => {}}
      onOpenCategory={(id) => router.push(categoryPath(id))}
    />
  );
}
