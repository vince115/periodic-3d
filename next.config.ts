import type { NextConfig } from "next";

/** Fully static site: `next build` writes plain files to out/, so any static host can serve it. */
const nextConfig: NextConfig = {
  output: "export",
  // The default image optimizer needs a Next.js server; photos are served as they are.
  images: { unoptimized: true },
};

export default nextConfig;
