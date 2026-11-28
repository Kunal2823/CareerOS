import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/demo", "/how-scoring-works", "/privacy", "/terms"].map((p) => ({
    url: `${site.url}${p}`,
    lastModified: site.legalUpdated,
  }));
}
