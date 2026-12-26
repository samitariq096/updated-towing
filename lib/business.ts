const international = (number: string) => number.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "33");
const phone = process.env.BUSINESS_PHONE || "0149803084";
const digits = international(phone);
const whatsapp = international(process.env.BUSINESS_WHATSAPP ?? "+33664384482");
const origin = new URL(process.env.SITE_URL || "https://depannage-remorquage-alf.com").origin;

export const business = {
  name: "ALF Dépannage & Remorquage",
  city: "Paris",
  postalCode: "75000",
  department: "Paris",
  region: "Île-de-France",
  availability: "24h/24 et 7j/7",
  phone: digits.startsWith("33") && digits.length === 11
    ? ("0" + digits.slice(2)).match(/.{2}/g)!.join(" ")
    : "+" + digits,
  tel: "tel:+" + digits,
  whatsapp: /^[1-9]\d{7,14}$/.test(whatsapp)
    ? "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent("Bonjour ALF Dépannage, j’ai besoin d’une assistance pour mon véhicule.")
    : "",
  email: process.env.BUSINESS_EMAIL ?? "info@depannage-remorquage-alf.com",
  address: process.env.BUSINESS_ADDRESS || "8 Rue d'Estienne d'Orves",
  addressLocality: "Créteil",
  addressPostalCode: "94000",
  origin,
  indexable: Boolean(origin && process.env.SITE_INDEXABLE === "true"),
};
