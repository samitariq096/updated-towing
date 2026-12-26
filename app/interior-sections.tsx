import { BatteryCharging, ClipboardList, Compass, Gauge, Layers3, MapPin, Truck, Wrench } from "lucide-react";
import type { Page } from "../lib/content";

export default function InteriorSections({ page }: { page: Page }) {
  const reading = /^(mentions-legales|politique-confidentialite|blog)$/.test(page.slug);
  const Icon = /batterie/.test(page.slug) ? BatteryCharging
    : /zone|creteil|paris|propos/.test(page.slug) ? Compass
    : /transport|remorquage|lourd|utilitaire|moto/.test(page.slug) ? Truck
    : /pneu|carburant/.test(page.slug) ? Gauge : Wrench;

  return <div className="interior-sections" data-reading={reading || undefined}>
    {page.sections.map(([heading, content], index) => <section className="interior-section" key={heading}>
      <div className="interior-section-copy">
        <div className="interior-section-label"><span>{String(index + 1).padStart(2, "0")}</span><i aria-hidden="true"/></div>
        <h2>{heading}</h2>
        <p>{content}</p>
      </div>
      {!reading && index === 0 && <div className="interior-diagram" aria-hidden="true">
        <div className="interior-diagram-grid"/>
        <div className="interior-diagram-ring"/>
        <div className="interior-diagram-icon"><Icon/></div>
        <span className="interior-diagram-mark"><Layers3/> ALF</span>
      </div>}
      {!reading && index > 0 && <span className="interior-section-icon" aria-hidden="true">{/zone|lieu|position/i.test(heading) ? <MapPin/> : <ClipboardList/>}</span>}
    </section>)}
  </div>;
}
