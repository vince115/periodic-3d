"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * A link in a long list. Next.js downloads every page linked on screen in advance; here that starts only when the
 * reader points at, touches or focuses the link, so a list of articles does not download all of them.
 */
export function IntentLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "onPointerEnter" | "onFocus">) {
  const [intent, setIntent] = useState(false);
  const show = () => setIntent(true);
  return <Link {...props} prefetch={intent ? null : false} onPointerEnter={show} onFocus={show} />;
}
