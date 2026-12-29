import type { ClientModule } from "@docusaurus/types";
import { animate } from "motion/mini";

function motionEnabled() {
  return window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

let source: HTMLAnchorElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener("click", event => {
    source = null;
    if (!(event.target instanceof Element) || !motionEnabled()) return;
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]:not([target], [download])");
    if (link?.origin === window.location.origin) source = link;
  }, true);
}

export function animateThemeIcon(dark: boolean) {
  if (!motionEnabled()) return;
  animate(
    ".portfolio-mode-toggle svg",
    {
      transform: [dark ? "rotate(-25deg)" : "rotate(25deg)", "none"],
      opacity: [0.6, 1],
    },
    { duration: 0.22, ease: "easeOut" },
  );
}

function highlightEntry(hash: string) {
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return; // An invalid fragment shouldn't interrupt the initial page load.
  }
  const heading = document.getElementById(id);
  if (!heading?.matches(".theme-doc-markdown .anchor")) return;

  // A Markdown entry runs from its heading up to the next heading.
  let last: Element = heading;
  while (
    last.nextElementSibling &&
    !last.nextElementSibling.matches(".anchor")
  ) {
    last = last.nextElementSibling;
  }
  const height =
    last.getBoundingClientRect().bottom - heading.getBoundingClientRect().top;
  const marker = document.createElement("span");
  marker.className = "portfolio-highlight";
  marker.setAttribute("aria-hidden", "true");
  marker.style.height = `${height}px`;
  heading.append(marker);
  animate(
    marker,
    { opacity: [0, 0.14, 0.14, 0] },
    {
      duration: 1.1,
      times: [0, 0.16, 0.36, 1],
      ease: "easeOut",
      onComplete: () => marker.remove(),
    },
  );
}

type Snapshot = { layer: HTMLElement; tocScrollTop: number };

// Keep the current reading position until the next route is ready.
function snapshotPage(): Snapshot | undefined {
  const main = document.querySelector(".main-wrapper main");
  // A cloned WebGL canvas would flash blank on the way back to the portfolio.
  if (!main || main.querySelector("canvas")) return;
  const bounds = main.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "page-outgoing";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = bounds.left + "px";
  layer.style.width = bounds.width + "px";

  const copy = main.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
  copy.querySelector(".portfolio-highlight")?.remove();
  copy.style.width = "100%";
  // The measured layer already excludes the sidebar. Don't subtract it twice.
  copy.style.maxWidth = "none";
  copy.style.position = "absolute";
  copy.style.top = bounds.top + "px";
  layer.append(copy);
  const tocScrollTop = main.querySelector(".theme-doc-toc-desktop")?.scrollTop ?? 0;
  return { layer, tocScrollTop };
}

const exit = 0.08;
const enter = 0.08;
const lift = 0.14;

function transitionPage({ layer, tocScrollTop }: Snapshot, main: HTMLElement) {
  document.body.append(layer);
  // cloneNode omits scroll offsets. Restore the TOC once it has a layout.
  if (tocScrollTop) {
    const toc = layer.querySelector(".theme-doc-toc-desktop");
    if (toc) toc.scrollTop = tocScrollTop;
  }
  animate(layer, { opacity: [1, 0] }, {
    duration: exit,
    ease: "easeIn",
    onComplete: () => layer.remove(),
  });
  // Hold the new text 3px below its final position throughout the fade-in.
  animate(main, { opacity: [0, 1] }, {
    delay: exit,
    duration: enter,
    ease: "easeOut",
  });
  animate(main, { transform: ["translateY(3px)", "none"] }, {
    delay: exit + enter,
    duration: lift,
    ease: [0.22, 0.61, 0.36, 1],
  });
}

let outgoing: Snapshot | undefined;

const transitions: ClientModule = {
  onRouteUpdate({ location, previousLocation }) {
    outgoing = undefined;
    if (!previousLocation || !motionEnabled()) return;
    document.querySelector(".page-outgoing")?.remove();
    const link = source;
    if (link?.closest(".navbar-sidebar")) {
      link.closest(".navbar")?.setAttribute("data-drawer-loading", "");
    }
    // Same-page anchors and browser gestures don't replace the article visually.
    if (link?.pathname !== location.pathname || previousLocation.pathname === location.pathname) return;
    // Docusaurus invokes this after preload, just before swapping the document.
    return () => {
      outgoing = snapshotPage();
    };
  },
  onRouteDidUpdate({ location, previousLocation }) {
    const link = source;
    source = null;
    const snapshot = outgoing;
    outgoing = undefined;
    document.querySelector(".navbar[data-drawer-loading]")?.removeAttribute("data-drawer-loading");
    const main = document.querySelector<HTMLElement>(".main-wrapper main");
    if (!main || !motionEnabled()) return;
    main.querySelector(".portfolio-highlight")?.remove();
    if (previousLocation && !link) return;
    if (snapshot) transitionPage(snapshot, main);
    if (location.hash) highlightEntry(location.hash);
  },
};

export default transitions;
