"use client";

import { useEffect } from "react";

export default function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lp");
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--lp-progress", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
        if (!reduced) root.style.setProperty("--lp-py", String(Math.min(window.scrollY, 900) * 0.22));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* count-up numbers */
    const count = (el: HTMLElement) => {
      const end = Number(el.dataset.count); if (!end || reduced) return;
      const t0 = performance.now(), dur = 1400;
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      el.textContent = "0"; requestAnimationFrame(tick);
    };

    let reveal: IntersectionObserver | undefined;
    if (!reduced && "IntersectionObserver" in window) {
      root.classList.add("lp-js");
      reveal = new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) {
          e.target.classList.add("lp-in"); reveal?.unobserve(e.target);
          e.target.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
        }
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      root.querySelectorAll<HTMLElement>("[data-lp-reveal], .lp-facts, .lp-steps-wrap").forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) { el.classList.add("lp-in"); el.querySelectorAll<HTMLElement>("[data-count]").forEach(count); }
        else reveal!.observe(el);
      });
    }

    /* soft spotlight that follows the pointer over cards and tiles */
    const move = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(".lp-card, .lp-tile");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    if (!reduced) root.addEventListener("pointermove", move, { passive: true });

    const visual = root.querySelector<HTMLElement>("[data-lp-tilt]");
    let tiltFrame = 0;
    const tilt = (event: PointerEvent) => {
      if (!visual || event.pointerType !== "mouse") return;
      const rect = visual.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(() => {
        visual.style.setProperty("--tilt-x", `${-y * 3}deg`);
        visual.style.setProperty("--tilt-y", `${x * 4}deg`);
      });
    };
    const resetTilt = () => {
      cancelAnimationFrame(tiltFrame);
      visual?.style.removeProperty("--tilt-x");
      visual?.style.removeProperty("--tilt-y");
    };
    if (!reduced) {
      visual?.addEventListener("pointermove", tilt, { passive: true });
      visual?.addEventListener("pointerleave", resetTilt);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointermove", move);
      visual?.removeEventListener("pointermove", tilt);
      visual?.removeEventListener("pointerleave", resetTilt);
      resetTilt();
      cancelAnimationFrame(frame);
      reveal?.disconnect();
      root.classList.remove("lp-js");
    };
  }, []);
  return <div className="lp-progress" aria-hidden="true"/>;
}
