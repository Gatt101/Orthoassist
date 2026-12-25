"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keep in sync with the pinned-layout media query in landing.css.
export const PINNED = "(min-width: 960px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const FLOWING =
  "(max-width: 959px) and (prefers-reduced-motion: no-preference), (max-height: 639px) and (prefers-reduced-motion: no-preference)";

// The open state leaves room for the label that sits above the box.
const BOX_SHUT = { clipPath: "inset(50px 50% 50px 50%)" };
const BOX_OPEN = { clipPath: "inset(-40px -4px -4px -4px)" };

const steps = [
  {
    title: "A film comes in",
    text: "Drop a de-identified X-ray into the chat, along with the clinical context for the case.",
  },
  {
    title: "It marks what it sees",
    text: "Detectors trained on hand and leg X-rays outline likely fractures and say how sure they are.",
  },
  {
    title: "It grades the urgency",
    text: "Red, amber or green, each with a timeframe and the reasoning behind the score.",
  },
  {
    title: "It writes the report",
    text: "Finding, severity, ICD-10 code and next steps, set out in a PDF with the marked film.",
  },
  {
    title: "You make the call",
    text: "It stays a draft until a clinician has read it, corrected it and put their name to it.",
  },
];

export function CaseScene({ onTone }: { onTone: (tone: "dark" | "light") => void }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // Round caps leave a dot on an undrawn stroke, so each one stays hidden until it starts.
      const draw = (tl: gsap.core.Timeline, target: string, duration: number, at?: gsap.Position) =>
        tl
          .from(target, { strokeDashoffset: 1, duration, ease: "none" }, at)
          .from(target, { autoAlpha: 0, duration: 0.01 }, "<");

      mm.add(PINNED, () => {
        const stage = q(".case-stage")[0] as HTMLElement;
        const film = q(".case-film")[0] as HTMLElement;
        const report = q(".case-report")[0] as HTMLElement;
        const slot = q(".report-slot")[0] as HTMLElement;
        const step = q(".case-step");

        gsap.set(step.slice(1), { autoAlpha: 0, y: 40 });
        gsap.set(film, { transformOrigin: "0 0" });

        const tl = gsap.timeline({
          defaults: { duration: 0.5, ease: "power2.inOut" },
          onUpdate: () => {
            if (tl.scrollTrigger?.isActive) onTone(tl.time() > 3.4 ? "light" : "dark");
          },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=420%",
            pin: true,
            scrub: true, // Lenis already smooths the wheel; a second lag would feel loose
            invalidateOnRefresh: true,
          },
        });

        const swap = (from: number, at: number, enter = at + 0.25) =>
          tl
            .to(step[from], { autoAlpha: 0, y: -40, duration: 0.3, ease: "sine.in" }, at)
            .to(step[from + 1], { autoAlpha: 1, y: 0, duration: 0.45, ease: "sine.out" }, enter);

        tl.fromTo(".case-rail i", { scaleY: 0 }, { scaleY: 1, duration: 6, ease: "none" }, 0);

        // The hero hands over this exact film, so only the words arrive.
        tl.from(".case-copy", { autoAlpha: 0, x: -32, duration: 0.35, ease: "sine.out" }, 0);

        // The detector sweeps the film, then outlines the fracture.
        swap(0, 0.4);
        tl.fromTo(".case-scan", { yPercent: -102, opacity: 1 }, { yPercent: 0, duration: 0.9, ease: "none" }, 0.7)
          .to(".case-scan", { opacity: 0, duration: 0.2 }, 1.5)
          .fromTo(".case-box", BOX_SHUT, { ...BOX_OPEN, duration: 0.45, ease: "power3.out" }, 1.25)
          .from(".case-box-label", { autoAlpha: 0, y: 8, duration: 0.25 }, 1.6);

        // The score slides to its band.
        swap(1, 1.95);
        tl.from(".case-triage", { autoAlpha: 0, y: 24, duration: 0.35 }, 2.2).from(
          ".triage-needle",
          { xPercent: -67, duration: 0.6, ease: "power3.out" },
          2.4,
        );

        // Lights up: the film travels into the report.
        swap(2, 3, 3.5); // dark text waits for the light to reach it
        tl.to(".case-triage", { autoAlpha: 0, y: -16, duration: 0.25 }, 3.1)
          .to(".case-box-label", { autoAlpha: 0, duration: 0.2 }, 3.1)
          // The lightbox comes on behind the film and fills the room.
          .fromTo(
            ".case-paper",
            { clipPath: "circle(0% at 68% 50%)" },
            { clipPath: "circle(115% at 68% 50%)", duration: 0.75, ease: "none" },
            3.05,
          )
          .from(
            report,
            {
              y: () => window.innerHeight * 0.9,
              rotationX: -38,
              transformPerspective: 1400,
              transformOrigin: "50% 0%",
              duration: 0.9,
              ease: "power2.out",
            },
            3.15,
          )
          .to(
            film,
            {
              x: () => report.offsetLeft + slot.offsetLeft - film.offsetLeft,
              y: () => report.offsetTop + slot.offsetTop - film.offsetTop,
              scale: () => slot.offsetWidth / film.offsetWidth,
              duration: 0.9,
              ease: "sine.inOut",
            },
            3.15,
          )
          .to(".case-box", { borderWidth: 5, duration: 0.8 }, 3.15)
          .fromTo(
            ".report-line",
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, stagger: 0.06, ease: "power1.out" },
            3.55,
          );

        // The clinician's pencil.
        swap(3, 4.6);
        draw(tl, ".pencil-ring", 0.4, 4.9);
        draw(tl, ".pencil-strike", 0.2, 5.2);
        tl.from(".report-fix", { autoAlpha: 0, x: -8, duration: 0.2 }, 5.35);
        draw(tl, ".pencil-sign", 0.6, 5.45);
        tl.to(".report-status-draft", { autoAlpha: 0, duration: 0.15 }, 5.9)
          .from(".report-status-signed", { autoAlpha: 0, duration: 0.15 }, 5.95)
          .to({}, { duration: 0.5 });
      });

      // Small screens: same story in normal flow, played as each part arrives.
      mm.add(FLOWING, () => {
        gsap.set(".report-status-draft", { autoAlpha: 1 });
        const detect = gsap.timeline({ scrollTrigger: { trigger: ".case-film", start: "top 55%" } });
        detect
          .fromTo(".case-scan", { yPercent: -102, opacity: 1 }, { yPercent: 0, duration: 1.1, ease: "none" })
          .to(".case-scan", { opacity: 0, duration: 0.2 })
          .fromTo(".case-box", BOX_SHUT, { ...BOX_OPEN, duration: 0.5, ease: "power3.out" }, 0.7)
          .from(".case-box-label", { autoAlpha: 0, duration: 0.25 }, 1.1);
        draw(detect, ".pencil-ring", 0.7, 1.8);
        const review = gsap.timeline({ scrollTrigger: { trigger: ".report-next", start: "top 75%" } });
        draw(review, ".pencil-strike", 0.3);
        review.from(".report-fix", { autoAlpha: 0, duration: 0.2 });
        draw(review, ".pencil-sign", 1);
        review
          .to(".report-status-draft", { autoAlpha: 0, duration: 0.2 })
          .from(".report-status-signed", { autoAlpha: 0, duration: 0.2 }, "<");
        q(".case-step").forEach((el) =>
          gsap.from(el, {
            opacity: 0.15,
            x: 24,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 90%", end: "top 60%", scrub: true },
          }),
        );
        ScrollTrigger.create({
          trigger: root.current,
          start: "top 32px",
          end: "bottom 32px",
          onToggle: (self) => self.isActive && onTone("dark"),
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="case" id="case" aria-labelledby="case-title">
      <svg className="lp-defs" aria-hidden="true">
        <filter id="wax" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" />
        </filter>
      </svg>

      <div className="case-stage">
        <div className="case-paper" aria-hidden="true" />

        <div className="case-copy">
          <h2 id="case-title" className="case-title">
            One case, start to finish
          </h2>
          <div className="case-track">
            <div className="case-rail" aria-hidden="true">
              <i />
            </div>
            <ol className="case-steps">
              {steps.map((step) => (
                <li className="case-step" key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <figure className="case-film">
          <Image
            src="/landing/film-wrist-fracture.webp"
            alt="Wrist X-ray showing a displaced fracture at the end of the radius"
            width={1400}
            height={1411}
            sizes="(min-width: 960px) 50vw, 100vw"
          />
          <div className="case-scan" aria-hidden="true" />
          <div className="case-box">
            <span className="case-box-label">
              Likely fracture <b>0.91</b>
            </span>
          </div>
          <svg className="case-ring" viewBox="0 0 100 100" aria-hidden="true">
            <path
              className="pencil pencil-ring"
              pathLength={1}
              d="M70 46 C52 41 27 47 26 59 C25 71 45 75 60 73 C76 71 85 63 81 54 C77 46 60 43 48 46"
            />
          </svg>
        </figure>

        <div className="case-triage">
          <div className="triage-head">
            <strong>Amber</strong>
            <span>Urgent care within 6&ndash;12 hours</span>
          </div>
          <div className="triage-scale" aria-hidden="true">
            <span className="is-green" />
            <span className="is-amber" />
            <span className="is-red" />
            <div className="triage-needle">
              <b>0.67</b>
            </div>
          </div>
          <p>Moderate severity with 0.91 detection confidence gives an urgency score of 0.67.</p>
        </div>

        <article className="case-report" aria-label="Example report">
          <header className="report-head report-line">
            <span>Orthopedic X-ray report</span>
            <span className="report-status">
              <span className="report-status-draft" aria-hidden="true">
                Draft
              </span>
              <span className="report-status-signed">Reviewed</span>
            </span>
          </header>
          <div className="report-body">
            <div className="report-slot" aria-hidden="true" />
            <dl className="report-fields">
              <div className="report-line">
                <dt>Finding</dt>
                <dd>Displaced fracture, distal radius, reaching the joint</dd>
              </div>
              <div className="report-line">
                <dt>Severity</dt>
                <dd>Moderate</dd>
              </div>
              <div className="report-line">
                <dt>ICD-10</dt>
                <dd>S52.5</dd>
              </div>
              <div className="report-line">
                <dt>Triage</dt>
                <dd>Amber, within 6&ndash;12 hours</dd>
              </div>
            </dl>
          </div>
          <div className="report-next">
            <h4 className="report-line">Next steps</h4>
            <ul>
              <li className="report-line">Immobilize the wrist and refer to orthopedics</li>
              <li className="report-line">
                <span className="report-struck">
                  <del>Repeat film in 2 weeks</del>
                  <svg viewBox="0 0 160 12" preserveAspectRatio="none" aria-hidden="true">
                    <path className="pencil pencil-strike" pathLength={1} d="M2 7 C40 3 70 9 104 5 S150 6 158 4" />
                  </svg>
                </span>{" "}
                <ins className="report-fix">1 week</ins>
              </li>
            </ul>
          </div>
          <footer className="report-sign">
            <div>
              <svg viewBox="0 0 220 60" aria-hidden="true">
                <path
                  className="pencil pencil-sign"
                  pathLength={1}
                  d="M8 44 C20 16 32 6 34 14 C36 26 18 50 26 48 C36 46 42 26 48 28 C54 30 42 46 50 46 C60 46 62 28 70 28 C76 28 66 46 76 45 C90 43 92 8 100 8 C106 8 90 48 100 47 C112 46 114 28 122 30 C128 32 118 46 128 45 C142 43 146 26 154 30 C160 34 150 46 164 43 C182 39 196 30 212 34"
                />
              </svg>
              <span>Reviewing clinician</span>
            </div>
            <p>Example case. AI-assisted, for clinical review only.</p>
          </footer>
        </article>
      </div>
    </section>
  );
}
