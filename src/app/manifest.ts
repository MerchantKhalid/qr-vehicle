import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "QR Vehicle Contact", short_name: "QR Vehicle", start_url: "/dashboard", display: "standalone", background_color: "#eef1f3", theme_color: "#1447a6", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}