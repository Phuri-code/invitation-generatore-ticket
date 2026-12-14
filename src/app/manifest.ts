import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Khmer Vows — Cambodian Wedding Invitations",
    short_name: "Khmer Vows",
    description:
      "Create a beautiful Cambodian wedding invitation with photos, music, countdown, map and RSVP.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf7ef",
    theme_color: "#1c1510",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
