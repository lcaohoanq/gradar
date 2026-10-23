"use client";

import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ReactLenis } from "lenis/react";
import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

gsap.registerPlugin(useGSAP, SplitText);

export type TiltSlidePage = "home" | "gallery" | "info" | "message" | "closing";
/** @deprecated Use TiltSlidePage */
export type ViewPage = TiltSlidePage;

export interface TiltSlideTransitionNavItem {
  id: TiltSlidePage;
  label: string;
}
/** @deprecated Use TiltSlideTransitionNavItem */
export type ViewPageTransitionNavItem = TiltSlideTransitionNavItem;

const TILT_SLIDE_MOTION_STYLES = `
::view-transition-group(navbar) {
  animation: none;
  z-index: 100;
}

html.tst-section-transition::view-transition-old(root),
::view-transition-old(.page-exit),
::view-transition-old(page-content) {
  animation: 1600ms cubic-bezier(0.65, 0, 0.35, 1) both page-out;
}

html.tst-section-transition::view-transition-new(root),
::view-transition-new(.page-enter),
::view-transition-new(page-content) {
  animation: 1500ms cubic-bezier(0.65, 0, 0.35, 1) both page-in;
  animation-delay: 0.25s;
}

@keyframes page-out {
  0% {
    transform: translateX(0%) translateY(0%) rotate(0deg) scale(1);
    opacity: 1;
  }
  40% {
    transform: translateX(0%) translateY(0%) rotate(0deg) scale(0.8);
    opacity: 0.5;
  }
  100% {
    transform: translateX(-50%) translateY(20%) rotate(-10deg) scale(0.65);
    opacity: 0.25;
  }
}

@keyframes page-in {
  from {
    transform: translateX(100%) translateY(20%);
    clip-path: polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%);
  }
  to {
    transform: translateX(0%) translateY(0%);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
  }
}
html.tst-section-transition {
  scroll-behavior: auto;
  scroll-snap-type: none;
}

html.tst-section-transition::view-transition {
  background: #000;
}

html.tst-section-transition::view-transition-group(root) {
  animation: none;
}

html.tst-section-transition::view-transition-old(root),
html.tst-section-transition::view-transition-new(root) {
  mix-blend-mode: normal;
}
`;

const TILT_SLIDE_NAVBAR_STYLES = `
.tst-navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 2;
}

.tst-navbar .navbar-items {
  display: flex;
  gap: clamp(1rem, 4vw, 2rem);
}

.tst-navbar .navbar-item {
  padding: 1.5rem;
}

.tst-navbar .navbar-item a,
.tst-navbar .navbar-item button {
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  text-decoration: none;
  color: var(--fg);
  font-weight: 500;
  cursor: pointer;
}

.tst-navbar a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 6px;
}

.tst-navbar a[aria-current="page"] {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}

@media (max-width: 1000px) {
  .tst-navbar .navbar-logo { display: none; }
  .tst-navbar { justify-content: center; }
}
`;

const TILT_SLIDE_TRANSITION_STYLES = `
@import url("https://fonts.cdnfonts.com/css/pp-neue-montreal");

.tst-root {
  --bg: #fff;
  --fg: #1a1a1a;
  position: relative;
  width: 100%;
  height: 100svh;
  overflow: hidden;
  font-family: "PP Neue Montreal", sans-serif;
  background-color: #000;
  color: var(--fg);
}

.tst-root * {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.tst-root ::-webkit-scrollbar {
  display: none;
}

.tst-root img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tst-root .home {
  width: 100%;
  height: 100svh;
  background-color: var(--bg);
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  position: relative;
}

.tst-root .home h1 {
  width: 100%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-transform: uppercase;
  color: var(--fg);
  font-size: 20vw;
  font-weight: bolder;
  line-height: 1;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0% 100%);
  margin: 0;
}

.tst-root .projects {
  width: 100%;
  height: 100svh;
  overflow-y: auto;
}

.tst-root .projects-container {
  width: 100%;
  min-height: 100svh;
  background-color: var(--bg);
  padding: 15rem 2rem;
}

.tst-root .images {
  width: 30%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.tst-root .info {
  width: 100%;
  height: 100svh;
  overflow-y: auto;
  background-color: var(--bg);
}

.tst-root .info-container {
  width: 100%;
  min-height: 100svh;
  display: flex;
}

.tst-root .col {
  flex: 1;
}

.tst-root .col:nth-child(2) {
  padding: 2rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.tst-root .col p {
  font-weight: 500;
  font-size: 2rem;
  color: var(--fg);
  margin: 0;
}

.tst-root .char,
.tst-root .line {
  position: relative;
  will-change: transform;
}

@media (max-width: 1000px) {
  .tst-root .navbar-logo {
    display: none;
  }

  .tst-root .navbar {
    justify-content: center;
  }

  .tst-root .images {
    width: calc(100% - 1rem);
  }

  .tst-root .info-container {
    flex-direction: column;
    min-height: 100svh;
  }

  .tst-root .col {
    flex: none;
    width: 100%;
  }

  .tst-root .col:first-child {
    height: 55vh;
    min-height: 300px;
  }

  .tst-root .col:nth-child(2) {
    align-items: flex-start;
    padding: 2.5rem 1.5rem 5rem;
  }

  .tst-root .col p {
    font-size: 1.25rem;
  }
}

${TILT_SLIDE_MOTION_STYLES}
`;

export interface TiltSlideTransitionHomeProps {
  className?: string;
  heroTitle?: string;
}

export function TiltSlideTransitionHome({
  className,
  heroTitle = "Sora",
}: TiltSlideTransitionHomeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const heroText = new SplitText(".home h1", {
        mask: "chars",
        type: "chars",
      });
      gsap.set(heroText.chars, { y: 400 });

      gsap.to(heroText.chars, {
        y: 0,
        duration: 1,
        stagger: 0.075,
        ease: "power3.out",
        delay: 1.125,
      });
    },
    { scope: containerRef }
  );

  return (
    <div className={cn("home", className)} ref={containerRef}>
      <h1>{heroTitle}</h1>
    </div>
  );
}

const UNSPLASH_MEDIA = "https://images.unsplash.com" as const;

// const TILT_SLIDE_MEDIA =
//   "https://cdn.soralabs.studio/media/demo/tilt-slide-template" as const;

export interface TiltSlideTransitionProjectsProps {
  className?: string;
  images?: string[];
}

export function TiltSlideTransitionProjects({
  className,
  images = [
    // `${UNSPLASH_MEDIA}/img1.jpg`,
    // `${UNSPLASH_MEDIA}/img2.webp`,
    // `${UNSPLASH_MEDIA}/img3.jpg`,
    `${UNSPLASH_MEDIA}/photo-1684334045410-f9735292507f`,
    `${UNSPLASH_MEDIA}/photo-1682956884654-46bc95646e3f`,
    `${UNSPLASH_MEDIA}/photo-1665391690319-0c7031717ed6`,
        `${UNSPLASH_MEDIA}/photo-1684334045410-f9735292507f`,
    `${UNSPLASH_MEDIA}/photo-1682956884654-46bc95646e3f`,
    `${UNSPLASH_MEDIA}/photo-1665391690319-0c7031717ed6`,
        `${UNSPLASH_MEDIA}/photo-1684334045410-f9735292507f`,
    `${UNSPLASH_MEDIA}/photo-1682956884654-46bc95646e3f`,
    `${UNSPLASH_MEDIA}/photo-1665391690319-0c7031717ed6`,
  ],
}: TiltSlideTransitionProjectsProps) {
  return (
    <ReactLenis
      className={cn("projects", className)}
      options={{ wrapper: undefined }}
    >
      <div className="projects-container">
        <div className="images">
          {images.map((src, index) => (
            <img alt={`Project item ${index + 1}`} key={src} src={src} />
          ))}
        </div>
      </div>
    </ReactLenis>
  );
}

export interface TiltSlideTransitionInfoProps {
  className?: string;
  image?: string;
  paragraph?: string;
}

export function TiltSlideTransitionInfo({
  className,
  image = `${UNSPLASH_MEDIA}/photo-1710987939893-c2678d210265`,
  paragraph = "Sora is an open-source animated component distribution crafted with motion, typography, and tactile interaction design. Built for modern web applications, it bridges the gap between physics and interface with minimal, kinetic aesthetics.",
}: TiltSlideTransitionInfoProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const split = new SplitText("p", {
        type: "lines",
        mask: "lines",
        linesClass: "line",
      });

      gsap.set(".line", { y: 400 });

      gsap.to(".line", {
        y: 0,
        duration: 2,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.5,
      });

      return () => split.revert();
    },
    { scope: containerRef }
  );

  return (
    <ReactLenis
      className={cn("info", className)}
      options={{ wrapper: undefined }}
    >
      <div className="info-container" ref={containerRef}>
        <div className="col">
          <img alt="Portrait" src={image} />
        </div>
        <div className="col">
          <p>{paragraph}</p>
        </div>
      </div>
    </ReactLenis>
  );
}

export interface TiltSlideTransitionNavbarProps {
  activePage: TiltSlidePage;
  brandName?: string;
  className?: string;
  navItems?: TiltSlideTransitionNavItem[];
  /** Link targets for navigation to sections in an existing page. */
  pageHrefs?: Partial<Record<TiltSlidePage, string>>;
  /** Animate section links with the same tilt/slide effect as page changes. */
  animateSections?: boolean;
  onNavigate?: (page: TiltSlidePage) => void;
}

export function TiltSlideTransitionNavbar({
  activePage,
  brandName = "Sora",
  className,
  navItems = [
    { id: "home", label: "Home" },
    { id: "gallery", label: "Gallery" },
    { id: "info", label: "Info" },
  ],
  onNavigate,
  pageHrefs,
  animateSections = false,
}: TiltSlideTransitionNavbarProps) {
  const sectionTransitionRef = useRef<ViewTransition | null>(null);
  const [visibleSection, setVisibleSection] = useState<TiltSlidePage>(activePage);
  const currentPage = pageHrefs && !onNavigate ? visibleSection : activePage;

  useEffect(() => {
    if (!pageHrefs || onNavigate) return;
    const sections = navItems.flatMap(({ id }) => {
      const href = pageHrefs[id];
      const element = href?.startsWith("#") ? document.getElementById(href.slice(1)) : null;
      return element ? [{ id, element }] : [];
    });
    const updateSection = () => {
      const current = [...sections].reverse().find(({ element }) => element.getBoundingClientRect().top <= innerHeight * 0.4);
      if (current) setVisibleSection(current.id);
    };
    const observer = new IntersectionObserver(updateSection, {
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });
    sections.forEach(({ element }) => observer.observe(element));
    return () => observer.disconnect();
  }, [pageHrefs, onNavigate, navItems]);


  useEffect(() => () => {
    sectionTransitionRef.current?.skipTransition();
  }, []);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, page: TiltSlidePage) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (onNavigate) {
      event.preventDefault();
      onNavigate(page);
      return;
    }

    const href = pageHrefs?.[page];
    if (!animateSections || !href?.startsWith("#")) return;
    if (!("startViewTransition" in document) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = document.getElementById(href.slice(1));
    if (!target || Math.abs(target.getBoundingClientRect().top) < 1) return;
    event.preventDefault();
    if (sectionTransitionRef.current) return;

    const root = document.documentElement;
    const navigate = () => {
      target.scrollIntoView({ behavior: "instant", block: "start" });
      if (location.hash !== href) history.pushState(history.state, "", href);
    };
    root.classList.add("tst-section-transition");
    try {
      const transition = document.startViewTransition(navigate);
      sectionTransitionRef.current = transition;
      const cleanup = () => {
        sectionTransitionRef.current = null;
        root.classList.remove("tst-section-transition");
      };
      void transition.ready.catch(() => {});
      void transition.finished.then(cleanup, cleanup);
    } catch {
      root.classList.remove("tst-section-transition");
      navigate();
    }
  };
  return (
    <nav
      data-active-page={currentPage}
      aria-label="Main navigation"
      className={cn("navbar", "tst-navbar", className)}
      style={{ viewTransitionName: "navbar" }}
    >
      <style>{TILT_SLIDE_NAVBAR_STYLES}{animateSections ? TILT_SLIDE_MOTION_STYLES : ""}</style>
      <div className="navbar-logo">
        <div className="navbar-item">
          <a
            href={pageHrefs?.home ?? "#home"}
            onClick={(event) => handleLinkClick(event, "home")}
          >
            {brandName}
          </a>
        </div>
      </div>
      <div className="navbar-items">
        {navItems.map((item) => (
          <div className="navbar-item" key={item.id}>
            <a
              aria-current={currentPage === item.id ? "page" : undefined}
              href={pageHrefs?.[item.id] ?? `#${item.id}`}
              onClick={(event) => handleLinkClick(event, item.id)}
            >
              {item.label}
            </a>
          </div>
        ))}
      </div>
    </nav>
  );
}

export interface TiltSlideTransitionProps
  extends ComponentPropsWithoutRef<"div"> {
  /** Logo/brand title displayed in the navbar. @default "Sora" */
  brandName?: string;
  /** Active page for uncontrolled usage. @default "home" */
  defaultPage?: TiltSlidePage;
  /** Large heading text revealed on the Home page. @default "Sora" */
  heroTitle?: string;
  /** Paragraph text revealed line-by-line on the Info page. */
  infoParagraph?: string;
  /** Navigation links rendered in the navbar. */
  navItems?: TiltSlideTransitionNavItem[];
  /** Callback fired when a page transition starts. */
  onPageChange?: (page: TiltSlidePage) => void;
  /** Controlled page state. */
  page?: TiltSlidePage;
  /** Portrait image URL shown on the Info page. */
  portraitImage?: string;
  /** Image URLs displayed in the Projects smooth scroll feed. */
  projectImages?: string[];
  /** Optional forwarded ref for the root container. */
  ref?: Ref<HTMLDivElement>;
}
/** @deprecated Use TiltSlideTransitionProps */
export type ViewPageTransitionProps = TiltSlideTransitionProps;

export function TiltSlideTransition({
  brandName = "Sora",
  className,
  defaultPage = "home",
  heroTitle = "Sora",
  infoParagraph,
  navItems,
  onPageChange,
  page: controlledPage,
  portraitImage,
  projectImages,
  ref,
  style,
  ...props
}: TiltSlideTransitionProps) {
  const [internalPage, setInternalPage] = useState<TiltSlidePage>(defaultPage);
  const activePage = controlledPage ?? internalPage;
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    const styleId = "sora-tst-styles";
    if (document.getElementById(styleId)) {
      return;
    }
    const styleElement = document.createElement("style");
    styleElement.id = styleId;
    styleElement.textContent = TILT_SLIDE_TRANSITION_STYLES;
    document.head.appendChild(styleElement);
  }, []);

  const handleNavigate = useCallback(
    (targetPage: TiltSlidePage) => {
      if (targetPage === activePage || isTransitioningRef.current) {
        return;
      }

      const updatePage = () => {
        setInternalPage(targetPage);
        onPageChange?.(targetPage);
      };

      if (
        typeof document !== "undefined" &&
        "startViewTransition" in document
      ) {
        isTransitioningRef.current = true;
        try {
          const transition = document.startViewTransition(() => {
            flushSync(() => {
              updatePage();
            });
          });

          const resetTransition = () => {
            isTransitioningRef.current = false;
          };
          void transition.finished.then(resetTransition, resetTransition);
        } catch {
          updatePage();
          isTransitioningRef.current = false;
        }
      } else {
        updatePage();
      }
    },
    [activePage, onPageChange]
  );

  const renderActiveView = (): ReactNode => {
    switch (activePage) {
      case "gallery":
        return <TiltSlideTransitionProjects images={projectImages} />;
      case "info":
        return (
          <TiltSlideTransitionInfo
            image={portraitImage}
            paragraph={infoParagraph}
          />
        );
      case "home":
      default:
        return <TiltSlideTransitionHome heroTitle={heroTitle} />;
    }
  };

  return (
    <div
      className={cn("tst-root", className)}
      ref={ref}
      style={style as CSSProperties}
      {...props}
    >
      <style>{TILT_SLIDE_TRANSITION_STYLES}</style>
      <TiltSlideTransitionNavbar
        activePage={activePage}
        brandName={brandName}
        navItems={navItems}
        onNavigate={handleNavigate}
      />
      <div
        className="page-content page-enter page-exit"
        style={{
          height: "100%",
          viewTransitionName: "page-content",
          width: "100%",
        }}
      >
        {renderActiveView()}
      </div>
    </div>
  );
}

export {
  TiltSlideTransition as ViewPageTransition,
  TiltSlideTransitionHome as ViewPageTransitionHome,
  TiltSlideTransitionInfo as ViewPageTransitionInfo,
  TiltSlideTransitionNavbar as ViewPageTransitionNavbar,
  TiltSlideTransitionProjects as ViewPageTransitionProjects,
};
