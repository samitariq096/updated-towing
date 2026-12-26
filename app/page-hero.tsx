import Image from "next/image";
import { type ReactNode } from "react";
import { informationHeroPhotos, servicePhotos, servicePhotoSrc } from "../lib/service-photos";
import { media } from "./ui";

const sharedHeroOwners = new Map([
  ["hero-depannage-paris", "home"],
  ["remorquage-voiture", "remorquage-voiture"],
  ["remorquage-poids-lourd", "remorquage-poids-lourd"],
]);

export default function PageHero({ slug, officialName, officialAlt, children }: {
  slug: string;
  officialName?: string;
  officialAlt?: string;
  children: ReactNode;
}) {
  const photo = servicePhotos[slug]?.hero || informationHeroPhotos[slug] || informationHeroPhotos["not-found"];
  const owner = officialName && sharedHeroOwners.get(officialName);
  const official = officialName && (!owner || owner === slug) && media(officialName + ".webp");
  const src = official ? "/images/" + officialName + ".webp" : servicePhotoSrc(photo);

  const layout = /^(a-propos|zones-intervention|depannage-remorquage)$/.test(slug) ? "wide"
    : /^(mentions-legales|politique-confidentialite|blog|faq)$/.test(slug) ? "reading"
    : /^(depannage-batterie|depannage-pneu-creve|erreur-carburant|transport-engins-chantier)$/.test(slug) ? "reverse" : "split";
  return <section className="page-hero interior-hero" data-interior-layout={layout}>
    <div className="wrap page-hero-inner">
      {children}
      <div className="interior-hero-visual">
        <Image src={src} alt={official ? officialAlt || "" : photo.alt} fill preload sizes="(max-width: 850px) 100vw, 48vw"/>
        <span className="interior-hero-accent" aria-hidden="true"/>
      </div>
    </div>
  </section>;
}
