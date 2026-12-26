import type { Metadata } from "next";
import { business } from "./business";
import { businessId, websiteId, serviceArea, businessNodes } from "./structured-data";
import { type Page } from "./content";

export const homeTitle = "Dépannage et remorquage 24h/24 à Paris et en Île-de-France";
export const homeDescription = "Dépannage et remorquage 24h/24 à Paris et en Île-de-France. Appelez ALF pour confirmer la disponibilité selon votre localisation.";
export const isLegal = (slug: string) => ["mentions-legales", "politique-confidentialite"].includes(slug);
export function meta(page?: Page): Metadata {
  const title = (page?.title || homeTitle) + " | ALF";
  const description = page?.description || homeDescription;
  const url = business.origin ? business.origin + (page ? "/" + page.slug + "/" : "/") : undefined;
  return { title, description, alternates: url ? { canonical: url } : undefined,
    robots: { index: business.indexable && (!page || !isLegal(page.slug)), follow: business.indexable },
    openGraph: { title, description, url, siteName: business.name, locale: "fr_FR", type: "website" } };
}
export function Schema({ page }: { page?: Page }) {
  if (!business.origin) return null;
  const origin = business.origin + "/";
  const url = page ? origin + page.slug + "/" : origin;
  const organization = businessId;
  const website = websiteId;
  const area = serviceArea;
  const graph: object[] = [
    ...businessNodes(),
    { "@type": page?.slug === "a-propos" ? "AboutPage" : page?.slug === "contact" ? "ContactPage" : page?.slug === "faq" ? "FAQPage" : "WebPage",
      "@id": url + "#page", url, name: page?.title || homeTitle, description: page?.description || homeDescription, isPartOf: { "@id": website },
      ...(page && { breadcrumb: { "@id": url + "#breadcrumb" } }),
      ...(page?.slug === "faq" && { mainEntity: page.faq?.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }) },
  ];
  if (page) graph.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: origin }, { "@type": "ListItem", position: 2, name: page.label, item: url }] });
  if (page?.image || page?.slug === "depannage-remorquage") graph.push({ "@type": "Service", "@id": url + "#service", name: page.label, description: page.description, url, areaServed: area, provider: { "@id": organization } });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }}/>;
}
