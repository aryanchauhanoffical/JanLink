import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The scaffold sits below a home directory that contains an unrelated
  // package-lock.json; pin the root so Turbopack stops inferring upwards.
  turbopack: { root: __dirname },
  images: {
    // Evidence photos come from Wikimedia Commons and portraits from DiceBear.
    // Optimisation is deliberately off: a judged demo has to survive on a link
    // that cannot break, and an image-optimisation quota is one more thing that
    // can run out on the day. Aspect ratios are reserved in CSS instead.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "api.dicebear.com" },
    ],
  },
};

export default nextConfig;
