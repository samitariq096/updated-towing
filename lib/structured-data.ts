import { business } from "./business";

export const businessId = business.origin + "/#alf";
export const websiteId = business.origin + "/#site";
export const serviceArea = ["Paris", business.region];

export function businessNodes() {
  return [
    {
      "@type": "AutomotiveBusiness",
      "@id": businessId,
      name: business.name,
      url: business.origin + "/",
      telephone: business.tel.slice(4),
      email: business.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: business.address,
        addressLocality: business.addressLocality,
        postalCode: business.addressPostalCode,
        addressRegion: business.region,
        addressCountry: "FR",
      },
      areaServed: serviceArea,
      openingHoursSpecification: [{
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      }],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: business.name,
      url: business.origin + "/",
      publisher: { "@id": businessId },
    },
  ];
}
