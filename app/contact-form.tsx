"use client";

import { useState, type FormEvent } from "react";

type Field = {
  id: string;
  label: string;
  required?: boolean;
} & ({ options: string[] } | { type: "text" | "tel" | "email"; autoComplete?: string; placeholder: string });

const fields: Field[] = [
  { id: "name", label: "Nom complet", type: "text", autoComplete: "name", placeholder: "Votre nom", required: true },
  { id: "phone", label: "Téléphone", type: "tel", autoComplete: "tel", placeholder: "Votre numéro", required: true },
  { id: "location", label: "Adresse ou position actuelle", type: "text", placeholder: "Rue, arrondissement ou repère", required: true },
  { id: "problem", label: "Service ou problème", options: ["Panne", "Remorquage", "Batterie", "Pneu", "Erreur de carburant", "Transport", "Enlèvement d’épave gratuit", "Autre"], required: true },
  { id: "vehicleDetails", label: "Marque, modèle et année", type: "text", placeholder: "Ex. Renault Clio, 2019" },
  { id: "vehicleCondition", label: "État du véhicule", options: ["Roulant", "Non roulant", "Impossible à déterminer"] },
  { id: "vehicle", label: "Type de véhicule", options: ["Voiture", "Moto", "Utilitaire", "Poids lourd", "Engin", "Autre"], required: true },
  { id: "email", label: "E-mail", type: "email", autoComplete: "email", placeholder: "nom@exemple.fr" },
];
const optionalDetails: Field[] = [
  { id: "registration", label: "Immatriculation", type: "text", placeholder: "Ex. AB-123-CD" },
  { id: "destination", label: "Destination souhaitée", type: "text", placeholder: "Adresse du garage ou lieu de dépôt" },
];

function FormField({ field }: { field: Field }) {
  const { id, label, required } = field;

  return <label htmlFor={id}>{label} {required && <span aria-hidden="true">*</span>}
    {"options" in field
      ? <select id={id} name={id} required={required} defaultValue="" onInvalid={event => event.currentTarget.setCustomValidity("Choisissez une option.")} onChange={event => event.currentTarget.setCustomValidity("")}>
        <option value="" disabled={required}>Sélectionner</option>{field.options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
      : <input id={id} name={id} type={field.type} required={required} autoComplete={field.autoComplete || "off"} placeholder={field.placeholder} maxLength={200} onInvalid={event => event.currentTarget.setCustomValidity(event.currentTarget.validity.typeMismatch ? "Saisissez une adresse e-mail valide." : "Renseignez ce champ.")} onInput={event => event.currentTarget.setCustomValidity("")}/>}
  </label>;
}

export default function ContactForm({ telephone }: { telephone: string }) {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || sent) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const phone = String(data.get("phone")).replace(/\D/g, "");
    if (phone.length < 8 || phone.length > 15) {
      setStatus("Saisissez un numéro de téléphone comportant de 8 à 15 chiffres.");
      form.querySelector<HTMLInputElement>("#phone")?.focus();
      return;
    }
    const summaryFields = [...fields, ...optionalDetails, { id: "message", label: "Message" }];
    const replyTo = String(data.get("email") || "").trim();
    const summary = summaryFields.map(({ id, label }) => [label, String(data.get(id) || "").trim()]).filter(([,value]) => value).map(([label,value]) => label + " : " + value).join("\n");
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary, replyTo }),
      });
      if (!response.ok) throw new Error("Contact submission failed");
      setSent(true);
      setStatus("Votre demande a été envoyée.");
    } catch {
      setStatus("L’envoi a échoué. Réessayez ou appelez-nous directement.");
    } finally {
      setSending(false);
    }
  }
  return <div className="contact-form"><h3>Préparer ma demande</h3><p>Pour une intervention urgente, <a href={telephone}>appelez-nous directement</a>. Le formulaire vous aide à rassembler les détails.</p>
    <noscript><p>Activez JavaScript pour envoyer votre demande, ou appelez ALF directement.</p></noscript>
    <form method="post" lang="fr" onSubmit={submit} onChange={() => { setStatus(""); setSent(false); }} inert={sending}>
      <div className="form-grid">{fields.map(field => <FormField key={field.id} field={field}/>)}</div>
      <label>Message<textarea name="message" placeholder="Décrivez la panne ou la demande" rows={4} maxLength={1000}/></label>
      <details className="form-details"><summary>Immatriculation et destination (facultatif)</summary><div className="form-grid">{optionalDetails.map(field => <FormField key={field.id} field={field}/>)}</div></details>
      <button className="button primary" type="submit" disabled={sending || sent}>{sending ? "Envoi en cours…" : "Envoyer par e-mail"}</button>
    </form>
    <p role="status">{status}</p>
  </div>;
}
