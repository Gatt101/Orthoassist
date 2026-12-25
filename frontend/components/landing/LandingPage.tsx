"use client";

import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import FocusLens from "@/components/reactbits/FocusLens";
import Magnet from "@/components/reactbits/Magnet";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import SplitText from "@/components/reactbits/SplitText";

import { CaseScene, PINNED } from "./CaseScene";
import "./landing.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EASE = [0.22, 1, 0.36, 1] as const;

const navLinks = [
  { href: "#case", label: "A worked case" },
  { href: "#reports", label: "Reports" },
  { href: "#films", label: "Films" },
  { href: "#limits", label: "Limits" },
];

const reports = {
  clinician: {
    tab: "For the clinician",
    title: "Displaced intra-articular fracture of the distal radius",
    rows: [
      ["Severity", "Moderate"],
      ["ICD-10", "S52.5"],
      ["Triage", "Amber. Urgent care within 6–12 hours"],
      ["Rationale", "Moderate severity, detection confidence 0.91, urgency score 0.67"],
      ["Next steps", "Immobilize, refer to orthopedics, repeat film in 1 week"],
    ],
  },
  patient: {
    tab: "For the patient",
    title: "You have a break in your forearm bone, right next to the wrist",
    rows: [
      ["What it means", "The broken pieces have moved out of line, and the break reaches the joint"],
      ["How soon", "See an orthopedic doctor today, within 6–12 hours"],
      ["Until then", "Keep the wrist still, supported and raised"],
      ["Go to emergency if", "Your fingers turn numb, cold or pale"],
    ],
  },
} as const;

type Reader = keyof typeof reports;

const films = [
  {
    src: "/landing/film-hand.webp",
    alt: "X-ray of a hand, seen from the front",
    label: "Hand and wrist",
    ratio: "3 / 4",
  },
  {
    src: "/landing/film-knee-front.webp",
    alt: "X-ray of a knee, seen from the front",
    label: "Knee, front",
    ratio: "9 / 16",
  },
  {
    src: "/landing/film-knee-side.webp",
    alt: "X-ray of a knee, seen from the side",
    label: "Knee, side",
    ratio: "9 / 16",
  },
];

const limits = [
  {
    title: "It does not diagnose",
    text: "Findings and reports are drafts. A qualified clinician reviews them before anyone acts on them.",
  },
  {
    title: "It is not for emergencies",
    text: "If someone needs urgent care, contact local emergency services first.",
  },
  {
    title: "It should not see names",
    text: "For now, use de-identified images and remove patient details before you upload.",
  },
];

function StartButton({ className = "", label = "Request pilot access" }: { className?: string; label?: string }) {
  return (
    <>
      <SignedOut>
        <SignUpButton forceRedirectUrl="/select-role" mode="redirect">
          <button className={`lp-button ${className}`} type="button">
            {label}
          </button>
        </SignUpButton>
      </SignedOut>
      <SignedIn>
        <Link className={`lp-button ${className}`} href="/dashboard">
          Open dashboard
        </Link>
      </SignedIn>
    </>
  );
}

function LoginButton() {
  return (
    <SignedOut>
      <SignInButton forceRedirectUrl="/select-role" mode="redirect">
        <button className="lp-login" type="button">
          Log in
        </button>
      </SignInButton>
    </SignedOut>
  );
}

function Brand() {
  return (
    <Link className="lp-brand" href="/" translate="no">
      <Image src="/ortho_icon_s.png" width={32} height={32} alt="" />
      OrthoAssist
    </Link>
  );
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Heading({ text, tag = "h2" }: { text: string; tag?: "h1" | "h2" }) {
  return (
    <SplitText
      tag={tag}
      text={text}
      splitType="words"
      textAlign="left"
      from={{ opacity: 0, yPercent: 60, rotate: 3 }}
      to={{ opacity: 1, yPercent: 0, rotate: 0 }}
      ease="power3.out"
      delay={70}
      duration={1}
      rootMargin="-40px"
    />
  );
}

function Nav({ tone }: { tone: "dark" | "light" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="lp-nav" data-tone={tone} data-open={open}>
      <div className="lp-wrap lp-nav-row">
        <Brand />
        <nav className="lp-nav-links" aria-label="Main">
          {navLinks.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="lp-nav-actions">
          <LoginButton />
          <SignedIn>
            <UserButton />
          </SignedIn>
          <StartButton className="is-small" label="Pilot access" />
          <button
            className="lp-menu"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="lp-mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            key="mobile-nav"
            id="lp-mobile-nav"
            className="lp-mobile-nav lp-wrap"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {navLinks.map((link) => (
              <a href={link.href} key={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <LoginButton />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const lit = root.current?.querySelector<HTMLElement>(".hero-lit");
      if (!lit || !contextSafe) return;

      // The bright lamp radiologists use to look into dark film. It sweeps the hand once, then follows the pointer.
      const lamp = { x: 46, y: 104, r: 26 };
      const paint = () => {
        lit.style.setProperty("--lamp-x", `${lamp.x}%`);
        lit.style.setProperty("--lamp-y", `${lamp.y}%`);
        lit.style.setProperty("--lamp-r", `${lamp.r}vmax`);
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        paint();
        gsap
          .timeline()
          .from(".hero-film", { autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0)
          .to(lamp, { y: 30, duration: 2.6, ease: "power2.inOut", onUpdate: paint }, 0.1)
          .from(".hero-rise", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.7);
      });

      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        const follow = contextSafe((event: PointerEvent) => {
          const box = lit.getBoundingClientRect();
          gsap.to(lamp, {
            x: ((event.clientX - box.left) / box.width) * 100,
            y: ((event.clientY - box.top) / box.height) * 100,
            duration: 0.9,
            ease: "power3.out",
            overwrite: true,
            onUpdate: paint,
          });
        }) as (event: PointerEvent) => void;
        const el = root.current;
        el?.addEventListener("pointermove", follow);
        return () => el?.removeEventListener("pointermove", follow);
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const hero = root.current;
      if (!hero) return;
      const mm = gsap.matchMedia();

      // Dive into the wrist until the hand becomes the fracture film, then hand over to CaseScene.
      mm.add(PINNED, () => {
        const hand = hero.querySelector<HTMLElement>(".hero-dive");
        const target = document.querySelector<HTMLElement>(".case-film");
        if (!hand || !target) return;

        // The case waits underneath, so it is already in place when the hero lets go.
        gsap.set(document.querySelector(".case"), { marginTop: "-100vh" });
        gsap.set(".hero-wrist", {
          left: () => target.offsetLeft,
          top: () => target.offsetTop,
          width: () => target.offsetWidth,
        });

        // Where the wrist joint sits in each film, as a share of its size, and how wide the forearm is.
        const inHand = { x: 0.341, y: 0.862, width: 0.32 };
        const inWrist = { x: 0.449, y: 0.526, width: 0.654 };
        const zoom = () => (inWrist.width * target.offsetWidth) / (inHand.width * hand.offsetWidth);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(".hero-copy", { yPercent: -30, opacity: 0, duration: 0.4, ease: "sine.in" }, 0)
          .to(".hero-shade", { opacity: 0, duration: 0.4 }, 0)
          .to(".hero-base", { opacity: 1, duration: 0.6 }, 0)
          .to(
            hand,
            {
              transformOrigin: "0 0",
              scale: zoom,
              x: () =>
                target.offsetLeft +
                inWrist.x * target.offsetWidth -
                hand.offsetLeft -
                zoom() * inHand.x * hand.offsetWidth,
              y: () =>
                target.offsetTop +
                inWrist.y * target.offsetHeight -
                hand.offsetTop -
                zoom() * inHand.y * hand.offsetHeight,
              duration: 0.85,
              ease: "sine.inOut",
            },
            0,
          )
          .to(".hero-wrist", { opacity: 1, duration: 0.25 }, 0.65)
          .to(hand, { opacity: 0, duration: 0.2 }, 0.75)
          .set(hero, { opacity: 0, pointerEvents: "none" }, 1);
      });

      mm.add("(max-width: 959px) and (prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          })
          .to(".hero-dive", { scale: 1.35, transformOrigin: "35% 86%" }, 0)
          .to(".hero-copy", { opacity: 0, duration: 0.3 }, 0.2);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero" data-tone="dark">
      <div className="hero-dive" aria-hidden="true">
        <div className="hero-film">
          <Image
            className="hero-base"
            src="/landing/film-hand.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 960px) 100vw, 120vw"
          />
          <div className="hero-lit">
            <Image src="/landing/film-hand.webp" alt="" fill priority sizes="(min-width: 960px) 100vw, 120vw" />
          </div>
        </div>
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-wrist" aria-hidden="true">
        <Image src="/landing/film-wrist-fracture.webp" alt="" width={1400} height={1411} sizes="50vw" loading="eager" />
      </div>
      <div className="lp-wrap hero-copy">
        <SplitText
          tag="h1"
          // Word joiners keep "X-ray" on one line.
          text={"Your X\u2060-\u2060ray reports, already drafted"}
          className="hero-title"
          splitType="words"
          textAlign="left"
          trigger="load"
          effect="blur"
          delay={90}
          duration={1.1}
        />
        <p className="hero-sub hero-rise">
          OrthoAssist marks likely fractures on hand and leg films, grades the urgency and writes the report. You review
          it and make the call.
        </p>
        <div className="hero-actions hero-rise">
          <StartButton />
          <a className="lp-button is-quiet" href="#case">
            See a worked case
          </a>
        </div>
      </div>
    </section>
  );
}

function Reports() {
  const [reader, setReader] = useState<Reader>("clinician");
  const report = reports[reader];

  return (
    <section className="reports lp-wrap" id="reports" data-tone="light" aria-label="Reports">
      <div className="reports-copy">
        <Heading text="One finding, written for whoever is reading" />
        <p>
          The clinician gets codes, scores and rationale. The patient gets the same case in words they can use on the
          way home.
        </p>
        <div className="reports-switch" role="group" aria-label="Choose who the report is for">
          {(Object.keys(reports) as Reader[]).map((key) => (
            <button key={key} type="button" aria-pressed={reader === key} onClick={() => setReader(key)}>
              {reader === key && (
                <motion.span
                  className="reports-thumb"
                  layoutId="reports-thumb"
                  transition={{ duration: 0.35, ease: EASE }}
                />
              )}
              <span>{reports[key].tab}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="reports-stack">
        <span className="sheet-under" aria-hidden="true" />
        <span className="sheet-under" aria-hidden="true" />
        <div className="reports-sheet">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={reader}
              initial="hidden"
              animate="shown"
              exit="gone"
              variants={{
                shown: { transition: { staggerChildren: 0.05 } },
                gone: { opacity: 0, transition: { duration: 0.15 } },
              }}
            >
              {[
                <h3 key="title">{report.title}</h3>,
                ...report.rows.map(([label, value]) => (
                  <div className="sheet-row" key={label}>
                    <span>{label}</span>
                    <p>{value}</p>
                  </div>
                )),
              ].map((line) => (
                <motion.div
                  key={line.key}
                  variants={{
                    hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
                    shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE } },
                  }}
                >
                  {line}
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
          <p className="sheet-note">Example case</p>
        </div>
      </div>
    </section>
  );
}

function Films() {
  return (
    <section className="films" id="films" data-tone="dark" aria-label="Films">
      <div className="lp-wrap">
        <div className="films-copy">
          <Heading text="Built for bone" />
          <p>
            Separate detectors for hands and legs, not one model for everything. Bring one de-identified PNG or JPEG per
            case. Move across a film to look closer.
          </p>
        </div>
        <div className="films-row">
          {films.map((film) => (
            <div className="film" key={film.src}>
              <FocusLens
                src={film.src}
                alt={film.alt}
                aspectRatio={film.ratio}
                width={900}
                radius={12}
                zoom={2.4}
                diameter={190}
                showBadge={false}
              />
              <p>{film.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ask() {
  const item = {
    hidden: { opacity: 0, y: 16 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  };
  return (
    <section className="ask lp-wrap" data-tone="light" aria-label="Ask about a case">
      <motion.div
        className="ask-thread"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.45 }}
        variants={{ shown: { transition: { staggerChildren: 0.5 } } }}
      >
        <motion.p className="ask-question" variants={item}>
          Why amber and not red?
        </motion.p>
        <motion.ul
          className="ask-trace"
          variants={{ shown: { transition: { staggerChildren: 0.22 } } }}
          aria-label="Sources used"
        >
          {["Hand detector", "Triage", "Orthopedic references"].map((source) => (
            <motion.li key={source} variants={item}>
              {source}
            </motion.li>
          ))}
        </motion.ul>
        <motion.div className="ask-answer" variants={item}>
          <p>
            The fracture is displaced but closed, and nothing in the vitals points to an emergency. That scores 0.67.
            Red starts at 0.80.
          </p>
          <p>An open fracture, bleeding or low blood pressure would move it to red.</p>
        </motion.div>
      </motion.div>
      <div className="ask-copy">
        <Heading text="Question the draft" />
        <Reveal>
          <p>
            Every case is a conversation. Ask why a score landed where it did, what else it could be, or what to tell
            the patient.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Limits() {
  return (
    <section className="limits lp-wrap" id="limits" data-tone="light" aria-label="Limits">
      <div className="limits-title">
        <Heading text="Where it stops" />
      </div>
      <div className="limits-list">
        {limits.map((limit) => (
          <div className="limit" key={limit.title}>
            <i aria-hidden="true" />
            <h3>{limit.title}</h3>
            <p>{limit.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  const [tone, setTone] = useState<"dark" | "light">("dark");
  const onTone = useCallback((next: "dark" | "light") => setTone(next), []);

  // Runs after the pinned case scene has registered, so positions include its scroll length.
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("section[data-tone]").forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 65px",
          end: "bottom 65px",
          onToggle: (self) => self.isActive && setTone(section.dataset.tone as "dark" | "light"),
        });
      });
      // Placing the ring is layout, not motion, so it runs for reduced motion too.
      const words = gsap.utils.toArray<HTMLElement>(".statement [data-word]");
      const last = words[words.length - 1];
      const placeRing = () =>
        last &&
        gsap.set(".statement-ring", {
          left: last.offsetLeft - last.offsetWidth * 0.14,
          top: last.offsetTop - last.offsetHeight * 0.04,
          width: last.offsetWidth * 1.24,
          height: last.offsetHeight * 1.16,
        });
      placeRing();
      ScrollTrigger.addEventListener("refresh", placeRing);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const lenis = new Lenis({ anchors: true });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const scrub = (trigger: string | Element, start: string, end: string) => ({
          defaults: { ease: "none" },
          scrollTrigger: { trigger, start, end, scrub: true },
        });

        // The pencil comes back to circle the last word.
        gsap
          .timeline(scrub(".statement h2", "bottom 56%", "bottom 34%"))
          .from(".statement-ring path", { strokeDashoffset: 1 }, 0)
          .from(".statement-ring path", { autoAlpha: 0, duration: 0.01 }, 0);

        // Paper settles onto the desk and the pages under it fan out.
        gsap
          .timeline(scrub(".reports-stack", "top bottom", "top 18%"))
          .from(".reports-stack", { y: 140, rotate: 7, duration: 1, ease: "sine.out" }, 0)
          .to(".sheet-under:first-child", { rotate: -5, x: -20, duration: 0.6, ease: "sine.out" }, 0.4)
          .to(".sheet-under:nth-child(2)", { rotate: 3.5, x: 18, duration: 0.6, ease: "sine.out" }, 0.4);

        // Dark rooms open from a panel to the full width.
        gsap.utils
          .toArray<HTMLElement>(".films, .closing")
          .forEach((room) =>
            gsap
              .timeline(scrub(room, "top bottom", "top 10%"))
              .fromTo(
                room,
                { clipPath: "inset(0% 7% 0% 7% round 40px)" },
                { clipPath: "inset(0% 0% 0% 0% round 0px)" },
              ),
          );

        // Films slide up the lightbox and switch on one after another.
        const lights = gsap.timeline(scrub(".films-row", "top 95%", "top 22%"));
        gsap.utils.toArray<HTMLElement>(".film").forEach((film, index) => {
          lights
            .from(film, { y: 90 + index * 90, duration: 1, ease: "sine.out" }, 0)
            .from(film.children, { opacity: 0.08, duration: 0.45 }, 0.2 + index * 0.18);
        });

        gsap.utils.toArray<HTMLElement>(".limit").forEach((limit) => {
          const [line, ...text] = Array.from(limit.children);
          gsap
            .timeline(scrub(limit, "top 88%", "top 52%"))
            .from(line, { scaleX: 0 }, 0)
            .from(text, { opacity: 0.12, x: 32, ease: "sine.out" }, 0);
        });

        // Pull back from the joint until the whole knee is in view.
        gsap
          .timeline(scrub(".closing", "top bottom", "bottom bottom"))
          .from(".closing-film", { scale: 1.9, rotate: -6, transformOrigin: "50% 45%", ease: "sine.out" }, 0);

        return () => {
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => ScrollTrigger.removeEventListener("refresh", placeRing);
    },
    { scope: root },
  );

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="lp">
        <a href="#main" className="lp-skip">
          Skip to content
        </a>
        <Nav tone={tone} />
        <main id="main">
          <Hero />
          <CaseScene onTone={onTone} />
          <section className="statement lp-wrap" data-tone="light">
            <ScrollReveal baseOpacity={0.14} baseRotation={0} enableBlur={false} wordAnimationEnd="bottom 55%">
              OrthoAssist does the typing. It outlines the region, grades the urgency and fills in the report. The
              medicine stays with you.
            </ScrollReveal>
            <svg className="statement-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path
                className="pencil"
                pathLength={1}
                d="M72 8 C38 -2 4 16 4 50 C4 84 38 98 62 93 C90 88 99 64 95 44 C90 20 64 4 40 10"
              />
            </svg>
          </section>
          <Reports />
          <Films />
          <Ask />
          <Limits />
          <section className="closing" data-tone="dark" aria-label="Get started">
            <div className="closing-film" aria-hidden="true">
              <Image src="/landing/film-knee-side.webp" alt="" fill sizes="(min-width: 960px) 45vw, 100vw" />
            </div>
            <div className="lp-wrap closing-copy">
              <Heading text="Start with one film" />
              <p>Upload a de-identified X-ray and read the draft it writes.</p>
              <Magnet padding={60} magnetStrength={5} wrapperClassName="closing-magnet">
                <StartButton />
              </Magnet>
            </div>
          </section>
        </main>
        <footer className="lp-footer">
          <div className="lp-wrap">
            <Brand />
            <p>
              Films from Wikimedia Commons: Mikael H&auml;ggstr&ouml;m (CC0) and Curtishand (public domain). Annotations
              are illustrative.
            </p>
            <p>&copy; {new Date().getFullYear()} OrthoAssist</p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
