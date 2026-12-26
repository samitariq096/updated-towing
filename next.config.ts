import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      { source: "/depannage-creteil/", destination: "/depannage-paris/", permanent: true },
      { source: "/depannage-val-de-marne-94/", destination: "/depannage-paris/", permanent: true },
      { source: "/remorquage-creteil/", destination: "/remorquage-paris/", permanent: true },
      { source: "/remorquage-val-de-marne-94/", destination: "/remorquage-paris/", permanent: true },
    ];
  },
};
export default config;
