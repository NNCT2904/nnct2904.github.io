import React, { useEffect, useRef, useState } from "react";
import { animate } from "motion";
import Translate from "@docusaurus/Translate";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import FountainPen from "./fountain-pen.svg";
import type { makeScene, Pose } from "./scene";
import styles from "./styles.module.css";

const steps = [
  ["Flip the envelope", "Swipe or tap to turn it over."],
  ["Unwind the string", "Pull the red cord free, one loop at a time."],
  ["Lift the flap", "Drag the green flap upwards."],
  ["Shake out the pages", "Move the envelope from side to side."],
];

const pages = [
  {
    title: "Profile & education",
    alt: "Computer science doctoral researcher at RMIT. Education at RMIT and Deakin.",
  },
  {
    title: "Work & paper 1",
    alt: "Research summary, Ford Motor Australia internship and accepted FC 2027 paper on tracing scam proceeds.",
  },
  {
    title: "Publications 2–4",
    alt: "MDS diffusion, the Ethereum address poisoning preprint and the harmonic oscillator paper.",
  },
  {
    title: "Publications 5–7",
    alt: "Quantum algorithms for partial differential equations, anomaly detection and finance.",
  },
  {
    title: "Publications 8–9",
    alt: "Publications on barren plateaus and Reed–Solomon codes.",
  },
  {
    title: "Research projects",
    alt: "Deakin research, Reed–Solomon codes, two startup programmes in Vietnam and ORCID 0009-0006-7989-1599.",
  },
  {
    title: "References & pledge",
    alt: "Reference fields and declaration dated 30 December 2026.",
  },
];

function Icon({ name }: { name: string }) {
  const lines: Record<string, string> = {
    sound: "M2 9h4l5-4v14l-5-4H2z M15 8q4 4 0 8M18 5q7 7 0 14",
    mute: "M2 9h4l5-4v14l-5-4H2z M16 9l6 6m0-6-6 6",
    reset: "M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6",
    stack: "m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5",
    next: "M3 12h17m-7-7 7 7-7 7",
    prev: "M21 12H4m7-7-7 7 7 7",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
    file: "M5 3h9l5 5v13H5z M14 3v6h5M9 13h6M9 17h4",
    flip: "M5 7h12a4 4 0 0 1 0 8H7m4 4-4-4 4-4",
    unwind: "M19 6a8 8 0 1 0 1 11M19 6h-6m6 0V1M15 11a3 3 0 1 0-3 4",
    lift: "M4 20h16M12 16V4m-6 6 6-6 6 6",
    shake: "M2 12h20M7 7l-5 5 5 5m10-10 5 5-5 5",
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={lines[name]} />
    </svg>
  );
}

// Filtered noise makes a short, non-musical paper rustle on each movement.
function rustle(context: AudioContext, step: number) {
  const t = context.currentTime;
  const duration = [0.4, 0.15, 0.31, 0.24][step];
  const data = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * duration),
    context.sampleRate,
  );
  const samples = data.getChannelData(0);
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * (0.62 + 0.38 * Math.sin(i / 310));
  const src = context.createBufferSource(),
    filter = context.createBiquadFilter(),
    gain = context.createGain();
  src.buffer = data;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(step === 1 ? 3100 : 1800, t);
  filter.frequency.exponentialRampToValueAtTime(550, t + duration);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.21, t + 0.036);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter).connect(gain).connect(context.destination);
  src.start();
}

// Short, damped impacts from pressing and releasing the pen's latch.
function penClick(context: AudioContext) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.12), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / context.sampleRate;
    const release = t >= 0.065;
    const impact = release ? t - 0.065 : t;
    const noise = Math.random() * 2 - 1;
    const resonance = Math.sin(impact * (release ? 12600 : 7900));
    data[i] = (release ? 0.09 : 0.14) * Math.exp(-190 * impact) * (noise + resonance);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
}

function DownloadCV() {
  const menu = useRef<HTMLDetailsElement>(null);
  const english = useBaseUrl("/assets/CV.pdf");
  const vietnamese = useBaseUrl("/assets/CV-vi.pdf");
  useEffect(() => {
    const el = menu.current!;
    function dismiss(event: Event) {
      if (el.open && !el.contains(event.target as Node)) el.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  function close() {
    menu.current!.open = false;
    menu.current!.querySelector("summary")?.focus({ preventScroll: true });
  }
  return (
    <details
      ref={menu}
      className={styles.pdfMenu}
      onKeyDown={(event) => {
        if (menu.current?.open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <summary className={styles.download}>
        <Icon name="download" /> Download PDF
      </summary>
      <div className={styles.languages}>
        <a href={english} hrefLang="en" download="Thanh-Nguyen-CV-EN.pdf" onClick={close}>
          <b>EN</b> English
        </a>
        <a href={vietnamese} hrefLang="vi" download="Thanh-Nguyen-CV-VI.pdf" onClick={close}>
          <b>VI</b> <Translate id="resume.vietnamese">Vietnamese</Translate>
        </a>
      </div>
    </details>
  );
}

const blank: Pose = { progress: 0, direction: 1, shake: 0 };
type Drag = {
  x: number;
  y: number;
  last: number;
  distance: number;
  id: number;
  base: number;
  cord?: (x: number, y: number) => Pose["grip"];
};
type Swipe = {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  axis?: "turn" | "down";
};

// Only wrap the displayed number so the pile keeps moving past the last page.
function pageIndex(position: number) {
  return ((position % pages.length) + pages.length) % pages.length;
}

export default function HoSo({ heading, stamp }: { heading: string; stamp: string }) {
  const { i18n } = useDocusaurusContext();
  const suffix = i18n.currentLocale === "vi" ? "-vi" : "";
  const cover = `cover${suffix}`;
  const back = `back${suffix}`;
  const base = useBaseUrl("/img/ho-so/");
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof makeScene> | null>(null);
  const sound = useRef<AudioContext | null>(null);
  const pose = useRef({ ...blank });
  const animation = useRef(0);
  const reduced = useRef(false);
  const drag = useRef<Drag | null>(null);
  const swipe = useRef<Swipe | null>(null);
  const [ready, setReady] = useState<"loading" | "3D" | "flat">("loading");
  const [muted, setMuted] = useState(true);
  const [nibExtended, setNibExtended] = useState(true);
  const [progress, setProgress] = useState(0);
  const [moving, setMoving] = useState(false);
  const [selection, setSelection] = useState<{ position: number } | null>(null);
  const reader = selection && pageIndex(selection.position);
  const [settled, setSettled] = useState<number | null>(null);
  const reading = reader !== null;
  const overview = useRef<HTMLButtonElement>(null);
  const currentSheet = useRef<HTMLElement>(null);

  useEffect(() => {
    // The original button disappears when opening a sheet from the canvas or shortcut.
    if (reader !== null && document.activeElement === document.body) {
      currentSheet.current?.focus({ preventScroll: true });
    }
  }, [reader]);

  // The same path runs in reverse for Previous, including interrupted turns.
  useEffect(() => {
    swipe.current = null;
    const model = scene.current;
    if (!model || ready !== "3D" || pose.current.progress !== 5) return;
    const start = pose.current.pile ?? { lift: 0, position: selection?.position ?? 0 };
    const lift = selection ? 1 : 0;
    const target = selection?.position ?? Math.round(start.position);
    const distance = target - start.position;
    const update = (t: number) => {
      pose.current.pile = {
        lift: start.lift + (lift - start.lift) * t,
        position: start.position + distance * t,
      };
      model.draw(pose.current);
    };
    if (reduced.current) {
      update(1);
      setSettled(reader);
      return;
    }
    setSettled(null);
    const motion = animate(0, 1, {
      duration: Math.min(0.72, 0.42 + 0.14 * Math.max(0, Math.abs(distance) - 1)),
      ease: Math.abs(distance) > 0.5 ? [0.42, 0, 0.38, 1] : [0.22, 0.72, 0.21, 1],
      onUpdate: update,
      onComplete: () => setSettled(reader),
    });
    return () => motion.stop();
  }, [selection, reader, ready]);

  function readPage(index: number) {
    if (reader === index) return;
    if (pose.current.progress !== 5) {
      cancelAnimationFrame(animation.current);
      animation.current = 0;
      drag.current = null;
      pose.current = { ...blank, progress: 5 };
      setMoving(false);
      setProgress(4);
    }
    // Take the shortest route to a numbered sheet. In the fan, lift it directly.
    if (!selection) {
      if (pose.current.pile) pose.current.pile.position = index;
      setSelection({ position: index });
    } else {
      const lap = Math.round((selection.position - index) / pages.length);
      setSelection({ position: index + lap * pages.length });
    }
  }
  function turn(by: 1 | -1) {
    setSelection((current) => current && { position: current.position + by });
  }
  function startSwipe(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipe.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: e.currentTarget.clientWidth,
      height: e.currentTarget.clientHeight,
    };
  }
  function moveSwipe(e: React.PointerEvent<HTMLDivElement>) {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId || !selection || reduced.current) return;
    const pile = pose.current.pile;
    if (!pile || ready !== "3D") return;
    const dx = s.x - e.clientX;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (settled !== reader || Math.max(Math.abs(dx), dy) < 8) return;
      if (Math.abs(dx) > 1.25 * Math.abs(dy)) s.axis = "turn";
      else if (dy > 1.25 * Math.abs(dx)) s.axis = "down";
      else return;
      setSettled(null);
    }
    if (s.axis === "turn") {
      pile.position = selection.position + Math.max(-0.36, Math.min(0.36, dx / (3 * s.width)));
    } else {
      pile.lift = 1 - Math.max(0, Math.min(0.65, dy / s.height));
    }
    show();
  }
  function finishSwipe(e: React.PointerEvent<HTMLDivElement>, cancelled = false) {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId || !selection) return;
    swipe.current = null;
    const dx = s.x - e.clientX;
    const dy = e.clientY - s.y;
    const across = Math.max(28, Math.min(56, s.width * 0.11));
    const down = Math.max(52, Math.min(90, s.height * 0.15));
    if (!cancelled && s.axis !== "turn" && dy >= Math.max(down, 1.25 * Math.abs(dx))) {
      allPages();
    } else if (
      !cancelled &&
      s.axis !== "down" &&
      Math.abs(dx) >= Math.max(across, 1.25 * Math.abs(dy))
    ) {
      turn(dx > 0 ? 1 : -1);
    } else if (s.axis) {
      // Settle a short or cancelled gesture back onto the same sheet.
      setSelection({ ...selection });
    }
  }
  function allPages() {
    setSelection(null);
    requestAnimationFrame(() => overview.current?.focus({ preventScroll: true }));
  }
  const step = Math.floor(progress);
  const done = step === 4;
  const turns = Math.round((progress - step) * 3);
  const label = done ? "Read résumé" : steps[step][0];
  const show = () => scene.current?.draw(pose.current);
  useEffect(() => {
    let cancelled = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      reduced.current = motion.matches;
    }
    sync();
    motion.addEventListener("change", sync);
    const ro = new ResizeObserver(() => {
      scene.current?.resize();
      show();
    });
    const element = canvas.current!;
    const fallback = () => {
      if (!cancelled) setReady("flat");
    };
    element.addEventListener("webglcontextlost", fallback);
    const prints = [cover, back, ...pages.map((_, i) => `sheet-${i + 1}`)];
    const textures = prints.map(async (file) => {
      const img = new Image();
      img.src = base + file + ".webp";
      await img.decode();
      return img;
    });
    Promise.all([import("./scene"), Promise.all(textures)])
      .then(([module, images]) => {
        if (cancelled) return;
        scene.current = module.makeScene(element, images);
        scene.current.resize();
        show();
        ro.observe(element);
        setReady("3D");
      })
      .catch(fallback);
    return () => {
      cancelled = true;
      ro.disconnect();
      motion.removeEventListener("change", sync);
      element.removeEventListener("webglcontextlost", fallback);
      cancelAnimationFrame(animation.current);
      scene.current?.dispose();
      scene.current = null;
      sound.current?.close();
      sound.current = null;
    };
  }, [base, cover, back]);
  function play(effect = rustle) {
    if (muted || !window.AudioContext) return;
    try {
      sound.current ??= new AudioContext();
      if (sound.current.state === "suspended") void sound.current.resume();
      effect(sound.current, step);
    } catch {
      /* Audio is optional. */
    }
  }
  function reset() {
    cancelAnimationFrame(animation.current);
    animation.current = 0;
    drag.current = null;
    pose.current = { ...blank };
    setNibExtended(true);
    setProgress(0);
    setMoving(false);
    setSelection(null);
    show();
  }
  function advance(amount = 1) {
    if (animation.current || done || ready === "loading") return;
    play();
    const next = step === 1 || step === 3 ? step + Math.min(3, turns + amount) / 3 : step + 1;
    const target = next === 4 ? 5 : next;
    const { progress: start, grip } = pose.current;
    const ms = [610, 370, 1060, next === 4 ? 1200 : 440][step];
    const time = performance.now();
    setMoving(true);
    function frame(now: number) {
      const t =
        reduced.current || ready === "flat" ? 1 : Math.min(1, Math.max(0, (now - time) / ms));
      const blend = t * t * (3 - 2 * t);
      pose.current.progress = start + (target - start) * blend;
      pose.current.shake =
        step === 3
          ? Math.sin(t * Math.PI * (next === 4 ? 9 : 4)) *
            Math.sin(t * Math.PI) *
            (1 - Math.max(0, pose.current.progress - 4))
          : 0;
      if (grip) grip.weight = 1 - blend;
      show();
      if (t < 1) animation.current = requestAnimationFrame(frame);
      else {
        animation.current = 0;
        pose.current.grip = undefined;
        pose.current.shake = 0;
        setProgress(next);
        setMoving(false);
        show();
      }
    }
    animation.current = requestAnimationFrame(frame);
  }
  function startDrag(e: React.PointerEvent<HTMLButtonElement>) {
    if (done || moving || e.button !== 0 || drag.current || ready === "loading") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      last: e.clientX,
      distance: 0,
      base: progress,
      cord: step === 1 ? scene.current?.grabCord(e.clientX, e.clientY) : undefined,
    };
  }
  function move(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    const unit = Math.min(e.currentTarget.clientWidth, e.currentTarget.clientHeight);
    const amount = Math.hypot(dx, dy);
    const p = pose.current;
    if (step === 3) {
      const change = e.clientX - d.last;
      if (Math.abs(change) > 2) {
        d.distance += Math.abs(change);
        d.last = e.clientX;
      }
    } else d.distance = amount;
    if (reduced.current || ready !== "3D") return;
    if (step === 0) {
      if (Math.abs(dx) > 4) p.direction = dx < 0 ? 1 : -1;
      p.progress = Math.min(0.96, Math.abs(dx) / (unit * 0.57));
    } else if (step === 1) {
      p.progress = Math.min(2, d.base + d.distance / (unit * 0.81));
      p.grip = d.cord?.(e.clientX, e.clientY);
    } else if (step === 2) p.progress = 2 + Math.min(0.55, Math.max(0, -dy) / (unit * 0.38));
    else {
      p.shake = Math.sin((dx / unit) * 7);
      p.progress = Math.min(3.88, d.base + d.distance / (unit * 1.5));
    }
    show();
  }
  function stop(e: React.PointerEvent<HTMLButtonElement>, cancel = false) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (cancel) {
      pose.current = { ...blank, progress };
      show();
      return;
    }
    const size = Math.min(e.currentTarget.clientWidth, e.currentTarget.clientHeight);
    const count =
      step === 1 ? Math.ceil(d.distance / (size * 0.27)) : Math.round(d.distance / (size * 0.36));
    advance(Math.max(1, count));
  }
  function sceneClick(e: React.MouseEvent<HTMLButtonElement>) {
    if (done) {
      const picked = e.detail && scene.current ? scene.current.pickSheet(e.clientX, e.clientY) : 0;
      if (picked !== null) readPage(picked);
    } else if (e.detail === 0) advance();
  }
  return (
    <main
      className={styles.desk}
      aria-label="Interactive résumé"
      data-reading={reading}
      onKeyDown={(event) => {
        if (!reading || event.defaultPrevented) return;
        if (event.key === "Escape") allPages();
        if (event.key === "ArrowRight") turn(1);
        if (event.key === "ArrowLeft") turn(-1);
      }}
    >
      <div className={styles.surface}>
        <div aria-hidden="true" className={styles.decor}>
          <i className={styles.clip} />
          <i className={styles.clip} />
        </div>
        <img
          className={styles.inkBottle}
          src={base + "tsuki-yo.webp"}
          alt="Pilot Iroshizuku Tsuki-yo ink bottle"
          draggable={false}
        />
        <div className={styles.controls}>
          <button
            title={muted ? "Enable sound" : "Mute sound"}
            aria-label={muted ? "Enable sound" : "Mute sound"}
            onClick={() => setMuted(!muted)}
          >
            <Icon name={muted ? "mute" : "sound"} />
          </button>
          <button title="Start over" aria-label="Start over" onClick={reset}>
            <Icon name="reset" />
          </button>
        </div>
        <section className={styles.instructions} aria-labelledby="resume-title">
          <header>
            <div className={styles.eyebrow}>
              <Icon name="file" /> <Translate id="resume.eyebrow">Curriculum vitae</Translate>
            </div>
            <h1 id="resume-title">
              {heading} <span className={styles.stamp}>{stamp}</span>
            </h1>
            <p>Thanh (Alex) Nguyen</p>
            <small>PhD Researcher · RMIT University</small>
          </header>
          <div className={styles.actions}>
            {!done ? (
              <button
                className={styles.gesture}
                disabled={ready === "loading"}
                aria-busy={moving}
                onClick={() => advance()}
                aria-label={steps[step][0]}
              >
                <span className={styles.sign}>
                  <Icon name={["flip", "unwind", "lift", "shake"][step]} />
                </span>
                <span>
                  {steps[step][0]}
                  {(step === 1 || step === 3) && (
                    <span aria-hidden="true" className={styles.pips}>
                      {[0, 1, 2].map((j) => (
                        <i key={j} data-filled={j < turns} />
                      ))}
                    </span>
                  )}
                  <small>{steps[step][1]}</small>
                </span>
              </button>
            ) : (
              <nav aria-label="Résumé sheets" className={styles.sheets}>
                {pages.map(({ title }, i) => (
                  <button
                    key={title}
                    aria-current={reader === i ? "page" : undefined}
                    onClick={() => readPage(i)}
                  >
                    <span>0{i + 1}</span>
                    {title}
                    <Icon name="next" />
                  </button>
                ))}
              </nav>
            )}
            <div className={styles.shortcuts}>
              {!done && (
                <button className={styles.read} onClick={() => readPage(0)}>
                  Read résumé <Icon name="next" />
                </button>
              )}
              {reading && (
                <button className={styles.read} onClick={allPages}>
                  <Icon name="stack" /> All pages
                </button>
              )}
              <DownloadCV />
            </div>
          </div>
        </section>
        <div className={styles.stage}>
          <button
            type="button"
            ref={overview}
            className={styles.envelope}
            disabled={reading}
            aria-hidden={reading}
            aria-label={done ? "Read résumé sheets" : label}
            aria-busy={moving || ready === "loading"}
            onClick={sceneClick}
            onPointerDown={startDrag}
            onPointerMove={move}
            onPointerUp={(e) => stop(e)}
            onPointerCancel={(e) => stop(e, true)}
            onLostPointerCapture={(e) => stop(e, true)}
          >
            <canvas ref={canvas} aria-hidden="true" />
            {ready !== "3D" && (
              <span className={styles.flat} data-step={step}>
                <img
                  draggable={false}
                  alt=""
                  src={base + (done ? "sheet-1" : step ? back : cover) + ".webp"}
                />
                {(step === 1 || step === 2) && <i />}
              </span>
            )}
            {step === 0 && !moving && (
              <svg aria-hidden="true" className={styles.arrow} viewBox="0 0 140 110">
                <path d="M9 90C127 94 160 7 62 18" />
                <path strokeDasharray="none" d="M78 5 58 18l21 12" />
              </svg>
            )}
          </button>
          {reading && (
            <>
              <article
                key={reader}
                ref={currentSheet}
                tabIndex={-1}
                className={styles.record}
                data-settled={ready === "flat" || settled === reader}
                aria-label={pages[reader].title}
                onClick={(event) => {
                  if (event.target === event.currentTarget) allPages();
                }}
              >
                <div
                  onPointerDown={startSwipe}
                  onPointerMove={moveSwipe}
                  onPointerUp={(e) => finishSwipe(e)}
                  onPointerCancel={(e) => finishSwipe(e, true)}
                  onLostPointerCapture={(e) => finishSwipe(e, true)}
                >
                  <img
                    src={base + `page-${reader + 1}.webp`}
                    alt={pages[reader].alt}
                    draggable={false}
                  />
                </div>
              </article>
              <nav aria-label="Page controls" className={styles.paging}>
                <button aria-label="Previous page" onClick={() => turn(-1)}>
                  <Icon name="prev" /> Previous
                </button>
                <span>0{reader + 1} / 0{pages.length}</span>
                <button aria-label="Next page" onClick={() => turn(1)}>
                  Next <Icon name="next" />
                </button>
              </nav>
            </>
          )}
        </div>
        <button
          type="button"
          className={styles.fountainPen}
          aria-label="Pilot Vanishing Point nib"
          aria-pressed={nibExtended}
          title={nibExtended ? "Retract nib" : "Extend nib"}
          onClick={() => {
            setNibExtended((extended) => !extended);
            play(penClick);
          }}
        >
          <FountainPen className={styles.penArt} aria-hidden="true" focusable="false" />
        </button>
        <span className={styles.sr} role="status">
          {reading
            ? `Page ${reader + 1} of ${pages.length}. ${pages[reader].title}.`
            : done
              ? "Envelope open. Select a résumé sheet to read."
              : label + ". " + steps[step][1] + (turns ? " " + turns + " of 3." : "")}
        </span>
      </div>
    </main>
  );
}
