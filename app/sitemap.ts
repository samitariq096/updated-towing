import type { MetadataRoute } from "next";
import { business } from "../lib/business";
import { pages } from "../lib/content";
import { isLegal } from "../lib/seo";
import { landingPages } from "../lib/landing";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!business.indexable) return [];
  return ["", ...pages.filter(page => !isLegal(page.slug)).map(page => page.slug + "/")].map(path => ({ url: business.origin + "/" + path })).concat(landingPages.map(p => ({ url: business.origin + p.route })));
}
