import { join } from "node:path";
import { business } from "./business";

const groups = [
  { title: "Coordonnées", labels: ["Nom complet", "Téléphone", "E-mail"] },
  { title: "Intervention", labels: ["Service ou problème", "Adresse ou position actuelle", "Destination souhaitée"] },
  { title: "Véhicule", labels: ["Type de véhicule", "Marque, modèle et année", "État du véhicule", "Immatriculation"] },
  { title: "Message", labels: ["Message"] },
];

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function emailSection(title: string, rows: { label: string; value: string }[]) {
  if (!rows.length) return "";
  return `<h2 style="margin:24px 0 8px;color:#991b1b;font-size:16px;line-height:1.4">${title}</h2>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f6f7f9">
      ${rows.map(({ label, value }) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #e5e7eb">
        ${label ? `<strong style="display:block;color:#4b5563;font-size:12px;margin-bottom:3px">${escapeHtml(label)}</strong>` : ""}
        <span style="color:#111827;font-size:15px;line-height:1.5;overflow-wrap:anywhere">${escapeHtml(value).replace(/\r?\n/g, "<br>")}</span>
      </td></tr>`).join("")}
    </table>`;
}

export function contactEmail(summary: string, siteUrl: string) {
  const remaining = summary.split(/\r?\n/);
  const rows: { label: string; value: string }[] = [];
  while (remaining.length) {
    const line = remaining.shift()!;
    const separator = line.indexOf(" : ");
    const label = separator >= 0 ? line.slice(0, separator) : "";
    const value = separator >= 0 ? line.slice(separator + 3) : line;
    if (label === "Message") {
      rows.push({ label, value: [value, ...remaining].join("\n") });
      break;
    }
    rows.push({ label, value });
  }

  const sections = groups.map(({ title, labels }) => emailSection(title, rows.filter(row => labels.includes(row.label)))).join("");
  const other = rows.filter(row => !groups.some(({ labels }) => labels.includes(row.label)));
  const logoCid = "alf-contact-logo@depannage-remorquage-alf.com";
  const name = escapeHtml(business.name);

  return {
    text: summary,
    html: `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Demande d’assistance ALF</title></head>
<body style="margin:0;background-color:#eceef1;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eceef1">
    <tr><td align="center" style="padding:24px 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff">
        <tr><td align="center" style="padding:24px 20px;background-color:#16181d;border-top:5px solid #dc2626">
          <img src="cid:${logoCid}" alt="Logo ALF" width="95" height="96" style="display:block;margin:0 auto 10px">
          <strong style="display:block;color:#ffffff;font-size:19px">${name}</strong>
          <p style="margin:6px 0 0;color:#d1d5db;font-size:13px">Paris et Île-de-France</p>
        </td></tr>
        <tr><td style="padding:24px">
          <h1 style="margin:0;color:#111827;font-size:24px;line-height:1.25">Nouvelle demande d’assistance</h1>
          <p style="margin:8px 0 0;color:#4b5563;font-size:14px;line-height:1.5">Demande envoyée depuis le formulaire du site ALF.</p>
          ${sections}${emailSection("Informations complémentaires", other)}
        </td></tr>
        <tr><td align="center" style="padding:20px;background-color:#16181d;color:#ffffff;font-size:13px;line-height:1.6">
          <strong>${name}</strong><br>
          <a href="${escapeHtml(business.tel)}" style="color:#ffffff">${escapeHtml(business.phone)}</a>
          &nbsp;·&nbsp; <a href="${escapeHtml(siteUrl)}" style="color:#fca5a5">Site internet</a>
          <p style="margin:6px 0 0;color:#d1d5db">Assistance ${escapeHtml(business.availability)}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    attachments: [{
      filename: "logo-alf.png",
      path: join(process.cwd(), "public/images/logo-alf-email.png"),
      cid: logoCid,
      contentType: "image/png",
    }],
  };
}
