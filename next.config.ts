import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  serverExternalPackages: ["mongoose"],

  /**
   * The brochure route reads the logo and product/project images from
   * `public/` at runtime via node:fs. Those paths are built dynamically, so
   * Next's automatic file tracing can't see them — on a serverless host the
   * files would be missing and the PDF would fail. Include them explicitly.
   */
  outputFileTracingIncludes: {
    "/api/brochure": [
      "./public/brand/**",
      "./public/products/**",
      "./public/projects/**",
    ],
  },
};

export default nextConfig;
