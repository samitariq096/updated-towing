import Image from "next/image";
import { ArrowRight, BadgeCheck, BatteryCharging, Clock3, Compass, Gauge, MapPin, MessageCircle, Phone, Plus, ShieldCheck, Truck, Wrench, Route, ClipboardList } from "lucide-react";
import { business } from "../lib/business";
import { LandingSchema, linkTargets, linkify, newLinkState, pageBySlug, type LandingPageData } from "../lib/landing";
import PageFrame from "./page-frame";
import LandingMotion from "./landing-motion";
import "./landing.css";
import "./landing-design.css";

const ui = {
  fr: { home: "Accueil", call: "Appeler maintenant", faq: "Questions fréquentes", ctaTitle: "Besoin d’une assistance maintenant ?", related: "Pages liées", step: "Étape", badge: "Assistance 24h/24 et 7j/7",
    marquee: ["Dépannage 24h/24", "Remorquage", "Créteil", "Paris", "Île-de-France", "Depuis 2003", "Devis clair"],
    facts: [["20", "+", "ans d’expérience"], ["24h/24", "", "7j/7, nuit et week-end"], ["Créteil", "", "Paris et Île-de-France"], ["Devis", "", "clair avant d’agir"]] },
  en: { home: "Home", call: "Call now", faq: "Frequently asked questions", ctaTitle: "Need help right now?", related: "Related pages", step: "Step", badge: "24/7 assistance",
    marquee: ["24/7 breakdown help", "Towing", "Créteil", "Paris", "Île-de-France", "Since 2003", "Clear quote"],
    facts: [["20", "+", "years of experience"], ["24/7", "", "nights and weekends"], ["Créteil", "", "Paris and Île-de-France"], ["Clear quote", "", "before we start"]] },
} as const;
const icons = [Wrench, Truck, ShieldCheck, Gauge, BatteryCharging, ClipboardList, Route, BadgeCheck];
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const isSteps = (h: string) => /Comment Fonctionne|How .* Works|How Our/i.test(h);
const isWhy = (h: string) => /Pourquoi Choisir|Why Choose/i.test(h);
const isZone = (h: string) => /Zone d.Intervention|Coverage|Couverture/i.test(h);
const properNames = new Set(["ALF", "Paris", "Créteil", "Île-de-France", "Val-de-Marne", "France", "WhatsApp", "Mercedes", "Europe", "FAQ"]);
function sentenceHeading(value: string) {
  return value.replace(/[\p{L}]+(?:-[\p{L}]+)*/gu, (word, offset: number) => {
    if (properNames.has(word) || /^[A-Z]{2,}$/.test(word)) return word;
    const lower = word.toLocaleLowerCase();
    return offset === 0 ? lower.charAt(0).toLocaleUpperCase() + lower.slice(1) : lower;
  });
}
const layouts: Record<string, "split" | "reverse" | "panorama" | "studio"> = {
  "assistance-depannage-remorquage-paris": "panorama",
  "remorquage-moto-utilitaire-paris": "reverse",
  "transport-engins-lourds-paris": "studio",
  "transport-vehicules-paris": "panorama",
  "remplacement-batterie-paris": "studio",
  "remplacement-pneus-paris": "reverse",
  "vidange-automobile-paris": "split",
  "depannage-remorquage-94": "reverse",
  "depannage-remorquage-creteil": "studio",
  "vehicle-recovery-94": "panorama",
  "vehicle-recovery-creteil": "reverse",
  "towing-paris": "studio",
  "depannage-erreur-carburant-paris": "split",
};

function RouteGraphic() {
  return <svg className="lp-route-art" viewBox="0 0 340 180" fill="none" aria-hidden="true">
    <defs><pattern id="lp-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" strokeWidth=".7"/></pattern></defs>
    <rect width="340" height="180" fill="url(#lp-grid)" opacity=".36"/>
    <g stroke="currentColor" strokeWidth="2" opacity=".35">
      <path d="M-10 48 68 70 105 22 173 52 215 4M10 155 77 114 145 132 190 91 251 111 350 61M35 -5 55 47 33 94 62 180M118 -5 135 69 110 112 137 180M210 -5 200 59 245 76 270 180M290 -5 271 47 322 94 305 180"/>
    </g>
    <path className="lp-route-line" d="M35 145 76 111 115 117 156 76 207 85 258 39 301 32" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    <g fill="#ef4444" stroke="#fff" strokeWidth="2"><circle cx="35" cy="145" r="6"/><circle cx="301" cy="32" r="8"/></g>
    <circle cx="301" cy="32" r="15" stroke="#ef4444" opacity=".55"/>
  </svg>;
}

function SectionIllustration({ heading, index }: { heading: string; index: number }) {
  const Icon = /batter|battery/i.test(heading) ? BatteryCharging
    : /zone|area|coverage|paris|creteil|créteil/i.test(heading) ? Compass
    : /transport|remorqu|tow|recovery/i.test(heading) ? Truck
    : /carburant|fuel/i.test(heading) ? Gauge
    : /sécur|safety|faire|what to do/i.test(heading) ? ShieldCheck
    : [Wrench, Route, ClipboardList][index % 3];
  return <div className="lp-illustration" aria-hidden="true">
    <div className="lp-illustration-grid"/>
    <div className="lp-illustration-orbit"/>
    <div className="lp-illustration-block"><Icon/></div>
    <span className="lp-illustration-index">ALF / {String(index + 1).padStart(2, "0")}</span>
  </div>;
}

export default function LandingPage({ page }: { page: LandingPageData }) {
  const t = ui[page.lang];
  const state = newLinkState();
  const [mainTitle, ...rest] = page.h1.split(" – ");
  const subtitle = rest.join(" – ");
  const L = (text: string, key: string) => linkify(text, page, state, key);
  const ids = page.sections.map(s => slugify(s.h2));
  /* hero + intro text are written first and kept free of the Wikipedia link */
  state.skipWiki = true;
  const lead = L(page.intro[0], "lead");
  const introMore = page.intro.slice(1).map((p, i) => <p key={i}>{L(p, "i" + i)}</p>);
  state.skipWiki = false;
  const words = mainTitle.split(" ");
  const labels = page.lang === "fr"
    ? { area: "Paris · Île-de-France", service: "Votre assistance" }
    : { area: "Paris · Île-de-France", service: "Your assistance" };

  const sections = page.sections.map((s, i) => {
    const why = isWhy(s.h2), zone = isZone(s.h2), steps = s.subs.length > 0 && isSteps(s.h2), cards = s.subs.length > 0 && !steps;
    const para = (p: string, j: number, highlight = false) => {
      const m = highlight ? /^([^.!?]{3,55}[.!?])\s+(.*)$/.exec(p) : null;
      return m ? <p key={j}><strong>{L(m[1], `s${i}p${j}a`)}</strong> {L(m[2], `s${i}p${j}b`)}</p> : <p key={j}>{L(p, `s${i}p${j}`)}</p>;
    };
    const subs = s.subs.map((u, j) => ({ ...u, node: u.paras.map((p, k) => <p key={k}>{L(p, `s${i}u${j}p${k}`)}</p>) }));
    const kind = why ? "why" : zone ? "zone" : steps ? "steps" : cards ? "cards" : "prose";
    const head = <header className="lp-head"><span className="lp-no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h2>{sentenceHeading(s.h2)}</h2></header>;

    let body: React.ReactNode;
    if (why && s.paras.length >= 4) {
      const tiles = s.paras.slice(1, -1);
      body = <div className="lp-body">
        <div className="lp-prose">{para(s.paras[0], 0)}</div>
        <div className="lp-tiles">{tiles.map((p, j) => <div key={j} className="lp-tile" data-lp-reveal style={{ "--i": j } as React.CSSProperties}><span className="lp-tile-no" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span>{para(p, j + 1, true)}</div>)}</div>
        <p className="lp-closing" data-lp-reveal>{L(s.paras[s.paras.length - 1], `s${i}end`)}</p>
      </div>;
    } else {
      body = <div className="lp-body">
        {s.paras.length > 0 && <div className="lp-prose">{s.paras.map((p, j) => para(p, j))}</div>}
        {kind === "prose" && <SectionIllustration heading={s.h2} index={i}/>}
        {zone && <div className="lp-map-panel" aria-hidden="true"><RouteGraphic/><span><MapPin/> Paris · Île-de-France</span></div>}
        {steps && <div className="lp-steps-wrap"><div className="lp-road" aria-hidden="true"><span className="lp-truck"><Truck/></span></div>
          <ol className="lp-steps">{subs.map((u, j) => <li key={j} data-lp-reveal style={{ "--i": j } as React.CSSProperties}><span className="lp-step-no" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span><h3><span className="sr">{t.step} {j + 1} : </span>{sentenceHeading(u.h3)}</h3>{u.node}</li>)}</ol></div>}
        {cards && <div className="lp-cards">{subs.map((u, j) => { const C = icons[(i + j + 1) % icons.length]; return <article key={j} className="lp-card" data-lp-reveal style={{ "--i": j } as React.CSSProperties}><div className="lp-card-top"><span className="lp-card-icon" aria-hidden="true"><C/></span><span className="lp-card-index" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span></div><h3>{sentenceHeading(u.h3)}</h3>{u.node}</article>; })}</div>}
      </div>;
    }
    return <section key={i} id={ids[i]} className={`lp-section lp-${kind === "prose" ? "prose-section" : kind}`} data-section-position={i % 2 === 0 ? "even" : "odd"}>{head}{body}</section>;
  });

  const related = linkTargets(page).filter(slug => !state.used.has(slug)).map(pageBySlug);
  const closing = page.closing.length ? page.closing.map((p, i) => <p key={i}>{L(p, "c" + i)}</p>) : null;
  const marquee = [...t.marquee, ...t.marquee];
  return <PageFrame>
    <LandingSchema page={page}/>
    <div className="lp" lang={page.lang} data-layout={layouts[page.slug] || "split"}>
      <LandingMotion/>
      <section className="lp-hero">
        <div className="wrap lp-hero-inner">
          <nav className="crumb" aria-label="Breadcrumb"><a href="/">{t.home}</a><span aria-hidden="true">/</span><span aria-current="page">{page.label}</span></nav>
          <div className="lp-hero-copy">
            <p className="lp-badge"><span className="lp-dot" aria-hidden="true"/>{t.badge}</p>
            <h1>{words.map((w, i) => <span key={i} className="lp-w" style={{ "--w": i } as React.CSSProperties}>{w}{i < words.length - 1 ? " " : ""}</span>)}{subtitle && <span className="lp-sub">{subtitle}</span>}</h1>
            <p className="lp-hero-description">{page.metaDescription}</p>
            <div className="actions lp-actions">
              <a className="button primary lp-pulse" href={business.tel}><Phone aria-hidden="true"/>{t.call} · {business.phone}</a>
              {business.whatsapp && <a className="button secondary" href={business.whatsapp}><MessageCircle aria-hidden="true"/>WhatsApp</a>}
            </div>
          </div>
          <div className="lp-hero-visual" data-lp-tilt>
            <div className="lp-visual-frame">
              <Image className="lp-hero-img" src={page.images[0]} alt={page.label} fill preload sizes="(max-width: 850px) 100vw, 48vw"/>
              <span className="lp-visual-corner" aria-hidden="true"><Compass/></span>
              <div className="lp-visual-caption"><MapPin aria-hidden="true"/><span>{labels.area}</span></div>
            </div>
            <div className="lp-visual-outline" aria-hidden="true"/>
          </div>
        </div>
      </section>
      <div className="lp-marquee" aria-hidden="true"><div className="lp-marquee-track">{marquee.map((m, i) => <span key={i}>{m}</span>)}</div></div>
      <div className="wrap"><ul className="lp-facts">{t.facts.map(([a, suffix, b], i) => { const Icon = [BadgeCheck, Clock3, MapPin, ClipboardList][i]; return <li key={a}><span className="lp-fact-icon"><Icon aria-hidden="true"/></span><div><strong>{/^\d+$/.test(a) ? <><span data-count={a}>{a}</span>{suffix}</> : a}</strong><small>{b}</small></div></li>; })}</ul></div>
      <div className="wrap lp-main">
        <section className="lp-introduction" data-lp-reveal>
          <div className="lp-intro-copy"><p className="lp-kicker"><span/> {labels.service}</p><h2>{page.label}</h2><p className="lp-lead">{lead}</p></div>
          <figure className="lp-intro-photo"><Image src={page.images[1]} alt={page.label} fill sizes="(max-width: 850px) 100vw, 38vw"/><span aria-hidden="true"><ArrowRight/></span></figure>
        </section>
        {introMore.length > 0 && <div className="lp-prose lp-intro" data-lp-reveal>{introMore}</div>}
        {sections}
        <section id="faq" className="lp-section lp-faq">
          <header className="lp-head"><p className="lp-kicker">{t.faq}</p><h2>{sentenceHeading(page.faq.h2)}</h2></header>
          <div className="lp-body"><div className="lp-faq-list">{page.faq.items.map(([q, a], i) => <details key={i} name={"faq-" + page.slug}><summary><span className="lp-q-no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><span className="lp-q">{sentenceHeading(q)}</span><span className="lp-chev" aria-hidden="true"><Plus/></span></summary><div className="lp-answer"><p>{L(a, "f" + i)}</p></div></details>)}</div></div>
        </section>
        {related.length > 0 && <section className="lp-related" data-lp-reveal>
          <h2>{t.related}</h2>
          <ul>{related.map(p => <li key={p.slug}><a href={p.route} lang={p.lang}>{p.label}</a></li>)}</ul>
        </section>}
      </div>
      <section className="lp-cta">
        <div className="wrap lp-cta-inner" data-lp-reveal>
          <h2>{t.ctaTitle}</h2>
          {closing ? <div className="lp-cta-text">{closing}</div> : <p className="lp-cta-text">{page.metaDescription}</p>}
          <div className="actions">
            <a className="button lp-cta-call lp-pulse" href={business.tel}><Phone aria-hidden="true"/>{business.phone}</a>
            {business.whatsapp && <a className="button secondary" href={business.whatsapp}><MessageCircle aria-hidden="true"/>WhatsApp</a>}
          </div>
        </div>
      </section>
    </div>
  </PageFrame>;
}
