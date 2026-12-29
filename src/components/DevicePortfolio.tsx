"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, spring } from "motion";
import {
  ALL_WINDOWS,
  AppId,
  PROFILE,
  PROJECT_WINDOWS,
} from "@/data/portfolio";
import { Building2, Lock } from "lucide-react";
import {
  AboutNotesView,
  AppGlyphIcon,
  ProjectWindowView,
} from "./AppViews";

type DeviceState = "locked" | "home" | "app";

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;
const FLUID_DUR = 0.4;
const FLUID_SPRING = { type: spring, stiffness: 280, damping: 28, mass: 0.9 } as const;
const SPRING_SNAP = { type: spring, visualDuration: 0.36, bounce: 0.12 } as const;
const EASE_FAST = { duration: 0.2, ease: "easeOut" } as const;

function formatClocks(tz: string) {
  const now = new Date();
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const lockDateFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const barDateFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const noteDateFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    month: "long",
    day: "numeric",
  });
  const fullTime12h = timeFmt.format(now);
  const time = fullTime12h.replace(/\s?(AM|PM)$/i, "");
  return {
    time,
    lockDate: lockDateFmt.format(now),
    barDate: barDateFmt.format(now),
    noteDate: `${noteDateFmt.format(now)} at ${fullTime12h}`,
  };
}

export default function DevicePortfolio({
  initialRoute = null,
}: {
  initialRoute?: AppId | null;
}) {
  const [deviceState, setDeviceState] = useState<DeviceState>(
    initialRoute ? "app" : "locked"
  );
  const [activeApp, setActiveApp] = useState<AppId | null>(initialRoute);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(Boolean(initialRoute));
  const [isArriving, setIsArriving] = useState(false);
  const [isLeavingLock, setIsLeavingLock] = useState(false);
  const [isTorch, setIsTorch] = useState(false);
  const [islandPresentation, setIslandPresentation] = useState<
    "idle" | "compact" | "expanded"
  >(initialRoute ? "compact" : "idle");
  const [banner, setBanner] = useState<{
    on: boolean;
    title: string;
    body: string;
    kind: string;
  }>({ on: false, title: "", body: "", kind: "" });

  const [clocks, setClocks] = useState(() => formatClocks(PROFILE.timezone));

  const screenRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);

  const unlockingRef = useRef(false);
  const closingAppRef = useRef(false);
  const lastTileRef = useRef<HTMLElement | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClocks(formatClocks(PROFILE.timezone));
    }, 10000);
    return () => window.clearInterval(id);
  }, []);

  const getScale = useCallback(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--s");
    return parseFloat(raw) || 1;
  }, []);

  const prefersReducedMotion = useCallback(() => {
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const measureInScreen = useCallback(
    (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const sRect = screenRef.current!.getBoundingClientRect();
      const s = getScale();
      return {
        x: (rect.left - sRect.left) / s,
        y: (rect.top - sRect.top) / s,
        w: rect.width / s,
        h: rect.height / s,
      };
    },
    [getScale]
  );

  const computeArriveOffsets = useCallback(() => {
    const screen = screenRef.current;
    const home = homeRef.current;
    if (!screen || !home) return;
    const sw = screen.offsetWidth;
    const sh = screen.offsetHeight;
    home.querySelectorAll<HTMLElement>(".tile").forEach((tile) => {
      if (tile.getClientRects().length === 0) return;
      const box = measureInScreen(tile);
      tile.style.setProperty("--dx", `${(box.x + box.w / 2 - sw / 2) * 0.4}px`);
      tile.style.setProperty("--dy", `${(box.y + box.h / 2 - sh / 2) * 0.4}px`);
    });
    const dock = home.querySelector<HTMLElement>(".dock");
    dock?.style.setProperty("--dy", "48px");
  }, [measureInScreen]);

  const unlock = useCallback(async () => {
    if (
      deviceState !== "locked" ||
      unlockingRef.current ||
      !lockRef.current ||
      !screenRef.current
    ) {
      return;
    }
    unlockingRef.current = true;
    computeArriveOffsets();
    setIsLeavingLock(true);

    const reduced = prefersReducedMotion();
    const lockEl = lockRef.current;
    const screenH = screenRef.current.offsetHeight;

    const anim = animate(
      lockEl,
      {
        transform: [
          lockEl.style.transform || "translateY(0px)",
          `translateY(${-screenH}px)`,
        ],
        opacity: [1, 0],
      },
      reduced ? EASE_FAST : FLUID_SPRING
    );

    window.setTimeout(
      () => {
        setIsUnlocked(true);
        setIsArriving(true);
        setDeviceState("home");
        setIslandPresentation("compact");
      },
      reduced ? 0 : 90
    );

    await anim.finished;
    setIsLeavingLock(false);
    lockEl.style.transform = "";
    lockEl.style.opacity = "";
    window.setTimeout(() => setIsArriving(false), 1400);
    unlockingRef.current = false;
  }, [computeArriveOffsets, deviceState, prefersReducedMotion]);

  const lockScreen = useCallback(async () => {
    if (
      deviceState !== "home" ||
      unlockingRef.current ||
      !lockRef.current ||
      !screenRef.current
    ) {
      return;
    }
    unlockingRef.current = true;
    const reduced = prefersReducedMotion();
    const lockEl = lockRef.current;
    const screenH = screenRef.current.offsetHeight;

    setIsLeavingLock(true);
    lockEl.style.transform = `translateY(${-screenH}px)`;
    lockEl.style.opacity = "0";
    setDeviceState("locked");
    setIsUnlocked(false);
    setIslandPresentation("idle");

    const anim = animate(
      lockEl,
      {
        transform: [`translateY(${-screenH}px)`, "translateY(0px)"],
        opacity: [0, 1],
      },
      reduced ? EASE_FAST : FLUID_SPRING
    );

    await anim.finished;
    setIsLeavingLock(false);
    lockEl.style.transform = "";
    lockEl.style.opacity = "";
    unlockingRef.current = false;
  }, [deviceState, prefersReducedMotion]);

  // Pointer drag-to-unlock on Lock Screen
  const lockDragRef = useRef<{
    y0: number;
    y: number;
    t: number;
    v: number;
    moved: boolean;
  } | null>(null);

  const onLockPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (deviceState !== "locked" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-torch]")) return;
    lockDragRef.current = {
      y0: e.clientY,
      y: 0,
      t: performance.now(),
      v: 0,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onLockPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = lockDragRef.current;
    if (!drag || !lockRef.current) return;
    const t = Math.min(0, (e.clientY - drag.y0) / getScale());
    const now = performance.now();
    drag.v = (t - drag.y) / Math.max(1, now - drag.t);
    drag.y = t;
    drag.t = now;
    if (t < -4) drag.moved = true;
    lockRef.current.style.transform = `translateY(${t}px)`;
  };

  const onLockPointerEnd = () => {
    const drag = lockDragRef.current;
    if (!drag || !lockRef.current || !screenRef.current) return;
    lockDragRef.current = null;
    if (
      !drag.moved ||
      -drag.y / screenRef.current.offsetHeight > 0.18 ||
      drag.v < -0.45
    ) {
      void unlock();
      return;
    }
    animate(
      lockRef.current,
      { transform: [lockRef.current.style.transform, "translateY(0px)"] },
      SPRING_SNAP
    ).finished.then(() => {
      if (lockRef.current) lockRef.current.style.transform = "";
    });
  };

  const getIconTransform = useCallback(
    (sourceEl: HTMLElement | null) => {
      const winEl = windowRef.current;
      if (!sourceEl || !winEl || !screenRef.current) return null;
      const box = measureInScreen(sourceEl);
      const winW = winEl.offsetWidth || 860;
      const winH = winEl.offsetHeight || 670;
      const winX = (screenRef.current.offsetWidth - winW) / 2;
      const winY = (screenRef.current.offsetHeight - winH) / 2;

      const dx = box.x + box.w / 2 - (winX + winW / 2);
      const dy = box.y + box.h / 2 - (winY + winH / 2);
      const sx = Math.max(0.06, box.w / winW);
      const sy = Math.max(0.06, box.h / winH);
      return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    },
    [measureInScreen]
  );

  const openApp = useCallback(
    async (id: AppId, sourceEl?: HTMLElement | null) => {
      const homeEl = homeRef.current;
      const overlayEl = overlayRef.current;
      const backdropEl = backdropRef.current;
      const winEl = windowRef.current;

      const tile =
        sourceEl ??
        homeEl?.querySelector<HTMLElement>(`[data-open="${id}"]`) ??
        null;
      const iconBox =
        tile?.querySelector<HTMLElement>(".icon__img") ?? tile ?? null;
      lastTileRef.current = iconBox;

      if (deviceState === "app") {
        setActiveApp(id);
        return;
      }

      setActiveApp(id);
      setDeviceState("app");
      setIslandPresentation("compact");

      if (!overlayEl || !backdropEl || !winEl) return;

      if (prefersReducedMotion()) {
        backdropEl.style.opacity = "1";
        winEl.style.opacity = "1";
        winEl.style.transform = "none";
        return;
      }

      const fromTransform =
        getIconTransform(iconBox) ?? "translate(0px, 24px) scale(0.88)";

      overlayEl.classList.add("is-moving");
      await Promise.all([
        animate(
          backdropEl,
          { opacity: [0, 1] },
          { duration: FLUID_DUR, ease: FLUID_EASE }
        ).finished,
        animate(
          winEl,
          {
            transform: [fromTransform, "translate(0px, 0px) scale(1, 1)"],
            opacity: [0.35, 1],
          },
          FLUID_SPRING
        ).finished,
      ]);

      overlayEl.classList.remove("is-moving");
      winEl.style.transform = "";
      winEl.style.opacity = "";
      backdropEl.style.opacity = "1";
    },
    [deviceState, getIconTransform, prefersReducedMotion]
  );

  const closeApp = useCallback(async () => {
    if (deviceState !== "app" || closingAppRef.current) return;
    closingAppRef.current = true;

    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const winEl = windowRef.current;
    const iconBox =
      lastTileRef.current ??
      homeRef.current?.querySelector<HTMLElement>(
        `[data-open="${activeApp}"] .icon__img`
      ) ??
      null;

    if (!overlayEl || !backdropEl || !winEl) {
      setDeviceState("home");
      setActiveApp(null);
      closingAppRef.current = false;
      return;
    }

    overlayEl.classList.add("is-moving");
    setDeviceState("home");

    if (prefersReducedMotion()) {
      backdropEl.style.opacity = "0";
      winEl.style.opacity = "0";
    } else {
      const toTransform =
        getIconTransform(iconBox) ?? "translate(0px, 24px) scale(0.88)";
      await Promise.all([
        animate(
          backdropEl,
          { opacity: [1, 0] },
          { duration: 0.34, ease: FLUID_EASE }
        ).finished,
        animate(
          winEl,
          {
            transform: ["translate(0px, 0px) scale(1, 1)", toTransform],
            opacity: [1, 0],
          },
          { duration: 0.36, ease: FLUID_EASE }
        ).finished,
      ]);
    }

    overlayEl.classList.remove("is-moving");
    winEl.style.transform = "";
    winEl.style.opacity = "";
    backdropEl.style.opacity = "0";
    setActiveApp(null);
    closingAppRef.current = false;
  }, [activeApp, deviceState, getIconTransform, prefersReducedMotion]);

  // Global keyboard shortcuts (Esc to close, ArrowUp/Enter/Space to unlock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (islandPresentation === "expanded") {
          setIslandPresentation("compact");
        } else if (deviceState === "app") {
          void closeApp();
        }
      } else if (
        deviceState === "locked" &&
        (e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") &&
        !(e.target as HTMLElement)?.closest?.("button")
      ) {
        e.preventDefault();
        void unlock();
      } else if (
        deviceState === "home" &&
        (e.key === "l" || e.key === "L") &&
        !(e.target as HTMLElement)?.closest?.("input, textarea")
      ) {
        e.preventDefault();
        void lockScreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeApp, deviceState, islandPresentation, lockScreen, unlock]);

  // Collapse Dynamic Island on outside pointerdown
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        islandPresentation === "expanded" &&
        islandRef.current &&
        !islandRef.current.contains(e.target as Node)
      ) {
        setIslandPresentation("compact");
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [islandPresentation]);

  const showBanner = useCallback((kind: string, title: string, body: string) => {
    setBanner({ on: true, kind, title, body });
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner((b) => ({ ...b, on: false }));
    }, 2800);
  }, []);

  const currentProject = useMemo(
    () => ALL_WINDOWS.find((p) => p.id === activeApp) ?? null,
    [activeApp]
  );

  return (
    <div className="stage">
      <div className="device">
        <div
          ref={screenRef}
          className={`screen ${isUnlocked ? "is-unlocked" : ""}`}
          data-state={deviceState}
          onWheel={(e) => {
            if (deviceState === "locked" && Math.abs(e.deltaY) > 6) {
              void unlock();
            }
          }}
        >
          {/* Home Wallpaper */}
          <div className="wp wp--home" aria-hidden="true">
            <div
              className="wp__frame"
              style={{
                background:
                  "radial-gradient(60% 55% at 50% 42%, rgba(155, 48, 255, 0.38), rgba(91, 15, 179, 0.16) 55%, rgba(0, 0, 0, 0.92) 100%)",
                filter: "blur(32px)",
              }}
            />
          </div>

          {/* Home Screen */}
          <div ref={homeRef} className={`home ${isArriving ? "is-arriving" : ""}`}>
            <h1 className="sr-only">
              {PROFILE.name} — {PROFILE.headline}
            </h1>

            <div className="home__grid">
              {/* Live Activity Widget (pad-only) */}
              <a
                className="tile widget widget--live pad-only"
                href="#agentos-lite"
                data-open="agentos-lite"
                style={{ "--i": 1 } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  void openApp("agentos-lite", e.currentTarget);
                }}
              >
                <div className="la la--widget is-live">
                  <div className="la__head">
                    <AppGlyphIcon
                      bg="linear-gradient(135deg, #9b30ff, #5b0fb3)"
                      iconKey="bot"
                      iconSize={22}
                      className="la__icon"
                    />
                    <div className="la__text">
                      <p className="la__title">
                        AgentOS Lite <span>· 3-Agent</span>
                      </p>
                      <p className="la__state">
                        <span className="la__pulse" aria-hidden="true" />
                        100% Recovery · 82 Tests
                      </p>
                    </div>
                    <span className="la__ago">1.4s</span>
                  </div>
                  <ol
                    className="la__steps"
                    style={{ "--step": 3, "--steps": 3 } as React.CSSProperties}
                  >
                    <li className="done">Execute</li>
                    <li className="done">Monitor</li>
                    <li className="done">4-Gate</li>
                    <li className="done">Recover</li>
                  </ol>
                </div>
              </a>

              {/* Activity Rings Widget */}
              <div
                className="tile widget widget--rings"
                style={{ "--i": 2 } as React.CSSProperties}
              >
                <div className="rings">
                  <div className="rings__top">
                    <svg className="rings__svg" viewBox="0 0 100 100" aria-hidden="true">
                      <g
                        className="ring ring--ship"
                        style={{ "--c": 263.89 } as React.CSSProperties}
                      >
                        <circle className="ring__track" cx="50" cy="50" r="42" />
                        <circle
                          className="ring__lap"
                          cx="50"
                          cy="50"
                          r="42"
                          style={{ "--p": 1 } as React.CSSProperties}
                        />
                      </g>
                      <g
                        className="ring ring--code"
                        style={{ "--c": 185.35 } as React.CSSProperties}
                      >
                        <circle className="ring__track" cx="50" cy="50" r="29.5" />
                        <circle
                          className="ring__lap"
                          cx="50"
                          cy="50"
                          r="29.5"
                          style={{ "--p": 1 } as React.CSSProperties}
                        />
                      </g>
                      <g
                        className="ring ring--grow"
                        style={{ "--c": 106.81 } as React.CSSProperties}
                      >
                        <circle className="ring__track" cx="50" cy="50" r="17" />
                        <circle
                          className="ring__lap"
                          cx="50"
                          cy="50"
                          r="17"
                          style={{ "--p": 1 } as React.CSSProperties}
                        />
                      </g>
                    </svg>
                    <p className="rings__when">
                      Systems
                      <br />
                      Bench
                    </p>
                  </div>
                  <ul className="rings__list">
                    <li className="ring-row ring-row--ship">
                      <span className="ring-row__k">Ship</span>
                      <span className="ring-row__v">
                        <b>5</b>/5
                      </span>
                      <span className="ring-row__u">systems</span>
                    </li>
                    <li className="ring-row ring-row--code">
                      <span className="ring-row__k">Test</span>
                      <span className="ring-row__v">
                        <b>82</b>/82
                      </span>
                      <span className="ring-row__u">passing</span>
                    </li>
                    <li className="ring-row ring-row--grow">
                      <span className="ring-row__k">MTTR</span>
                      <span className="ring-row__v">
                        <b>100</b>%
                      </span>
                      <span className="ring-row__u">recovery</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Notes Widget */}
              <a
                className="tile widget widget--notes"
                href="#about"
                data-open="about"
                style={{ "--i": 3 } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  void openApp("about", e.currentTarget);
                }}
              >
                <div className="nw">
                  <p className="nw__app">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 5v11h14V8H5Zm2 3h10v1.6H7V11Zm0 3.4h7V16H7v-1.6Z" />
                    </svg>
                    Notes
                  </p>
                  <p className="nw__title">Hi, I&apos;m Arjun 👋</p>
                  <p className="nw__body">{PROFILE.bio}</p>
                  <p className="nw__body nw__more">{PROFILE.location}.</p>
                  <p className="nw__time">SRMIST · Class of 2027</p>
                </div>
              </a>

              {/* Screen Time / Stack Focus Widget */}
              <div
                className="tile widget widget--st"
                style={{ "--i": 4 } as React.CSSProperties}
              >
                <div className="st">
                  <div className="st__main">
                    <p className="st__k">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 2h12v5.2L13.4 12 18 16.8V22H6v-5.2l4.6-4.8L6 7.2V2Zm2 2v2.4l4 4.2 4-4.2V4H8Z" />
                      </svg>
                      Systems Focus
                    </p>
                    <p className="st__avg">8h 45m</p>
                    <p className="st__sub">Daily Average</p>
                    <ol className="st__bars" aria-hidden="true">
                      {[
                        { d: "W", h: 0.62 },
                        { d: "T", h: 0.78 },
                        { d: "F", h: 0.71 },
                        { d: "S", h: 0.88 },
                        { d: "S", h: 1.0 },
                        { d: "M", h: 0.91 },
                        { d: "T", h: 0.67 },
                      ].map((bar, idx) => (
                        <li key={idx} style={{ "--h": bar.h } as React.CSSProperties}>
                          <span>{bar.d}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <ul className="st__apps">
                    <li
                      style={
                        { "--w": 1.0, "--col": "#0a84ff" } as React.CSSProperties
                      }
                    >
                      <span className="st__name">FastAPI / Py</span>
                      <span className="st__dur">3h 40m</span>
                      <i aria-hidden="true" />
                    </li>
                    <li
                      style={
                        { "--w": 0.84, "--col": "#5ac8fa" } as React.CSSProperties
                      }
                    >
                      <span className="st__name">C++17 / LSM</span>
                      <span className="st__dur">3h 05m</span>
                      <i aria-hidden="true" />
                    </li>
                    <li
                      style={
                        { "--w": 0.55, "--col": "#ff9f0a" } as React.CSSProperties
                      }
                    >
                      <span className="st__name">Docker / PG</span>
                      <span className="st__dur">2h 00m</span>
                      <i aria-hidden="true" />
                    </li>
                  </ul>
                </div>
              </div>

              {/* Noblq Experience Widget */}
              <a
                className="tile widget widget--noblq"
                href="#noblq"
                data-open="noblq"
                style={{ "--i": 5 } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  void openApp("noblq", e.currentTarget);
                }}
              >
                <div className="exp-card">
                  <div>
                    <div className="exp-card__top">
                      <span className="exp-card__kicker">
                        <Building2 size={13} strokeWidth={2.2} aria-hidden="true" />
                        Noblq · Experience
                      </span>
                      <span className="exp-card__date">Dec 2025 · Salem, TN</span>
                    </div>
                    <p className="exp-card__role">AI &amp; ML Engineering Intern</p>
                  </div>
                  <p className="exp-card__summary">
                    Course recommendation backend · FastAPI, LightGBM, FAISS, Redis, Prometheus
                  </p>
                </div>
              </a>

              {/* 6 App Icons (3 x 2 Grid) */}
              {HOME_ICONS(PROJECT_WINDOWS).map((icon, idx) => (
                <a
                  key={icon.id}
                  className={`tile icon ${icon.gridAreaClass}`}
                  href={`#${icon.id}`}
                  data-open={icon.id}
                  style={{ "--i": idx + 2 } as React.CSSProperties}
                  onClick={(e) => {
                    e.preventDefault();
                    void openApp(icon.id, e.currentTarget);
                  }}
                >
                  <AppGlyphIcon
                    bg={icon.iconBg}
                    iconKey={icon.iconKey}
                    iconSize={34}
                    className="icon__img"
                  />
                  <span className="icon__label">{icon.iconLabel}</span>
                </a>
              ))}
            </div>

            {/* Dock (3 Socials) */}
            <nav className="dock" aria-label="Social Links">
              <a
                className="dock__btn dock__btn--github"
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </a>

              <a
                className="dock__btn dock__btn--leetcode"
                href={PROFILE.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LeetCode"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
                </svg>
              </a>

              <a
                className="dock__btn dock__btn--linkedin"
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </nav>
          </div>

          {/* iPadOS Glassmorphic App Window Overlay */}
          <div
            ref={overlayRef}
            className="ipados-overlay"
            role="dialog"
            aria-modal="true"
            inert={deviceState !== "app"}
          >
            <button
              ref={backdropRef}
              type="button"
              className="ipados-backdrop"
              aria-label="Close app window"
              tabIndex={-1}
              onClick={() => void closeApp()}
            />

            <div ref={windowRef} className="ipados-window">
              {currentProject && (
                <ProjectWindowView
                  project={currentProject}
                  onClose={() => void closeApp()}
                />
              )}
              {activeApp === "about" && (
                <AboutNotesView
                  noteDate={clocks.noteDate}
                  onClose={() => void closeApp()}
                  onOpenApp={(id) => void openApp(id)}
                />
              )}
              <button
                type="button"
                className="ipados-bar"
                aria-label="Close and return to Home Screen"
                onClick={() => void closeApp()}
              >
                <span />
              </button>
            </div>
          </div>

          {/* Lock Screen */}
          <div
            ref={lockRef}
            className={`lock ${isLeavingLock ? "is-leaving" : ""} ${
              isTorch ? "is-torch" : ""
            }`}
            inert={deviceState !== "locked"}
            onPointerDown={onLockPointerDown}
            onPointerMove={onLockPointerMove}
            onPointerUp={onLockPointerEnd}
            onPointerCancel={onLockPointerEnd}
          >
            {/* 1. Background layer (z-0) */}
            <div
              className="absolute inset-0 z-0 pointer-events-none"
              aria-hidden="true"
              style={{
                backgroundColor: "#000000",
                backgroundImage:
                  "radial-gradient(circle at 50% 48%, rgba(139, 92, 246, 0.55) 0%, rgba(88, 28, 135, 0.25) 35%, transparent 65%)",
              }}
            />

            {/* 2. Clock & Date layer (z-10) */}
            <p className="lock__date z-10">{clocks.lockDate}</p>
            <p className="lock__clock z-10">{clocks.time}</p>

            {/* 3. Portrait layer (z-20) */}
            <div
              className="wp wp--subject z-20 flex items-end justify-center pointer-events-none"
              aria-hidden="true"
            >
              <img
                src="/images/lockscreen-portrait.png"
                alt="Arjun Shanmugam"
                className="h-[80%] max-h-[680px] w-auto object-contain object-bottom pointer-events-none select-none"
              />
            </div>

            <div className="torch z-[25]" aria-hidden="true" />

            <div className="lock__feed">
              <div className="lock__la">
                <div className="la la--lock is-live">
                  <div className="la__head">
                    <AppGlyphIcon
                      bg="linear-gradient(135deg, #9b30ff, #5b0fb3)"
                      iconKey="bot"
                      iconSize={22}
                      className="la__icon"
                    />
                    <div className="la__text">
                      <p className="la__title">
                        AgentOS Lite <span>· 82/82 Tests</span>
                      </p>
                      <p className="la__state">
                        <span className="la__pulse" aria-hidden="true" />
                        100% Fault Recovery · 1.4s–2.5s
                      </p>
                    </div>
                    <span className="la__ago">Live</span>
                  </div>
                  <ol
                    className="la__steps"
                    style={{ "--step": 3, "--steps": 3 } as React.CSSProperties}
                  >
                    <li className="done">Execute</li>
                    <li className="done">Monitor</li>
                    <li className="done">4-Gate</li>
                    <li className="done">Recover</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="lock__quick phone-only">
              <button
                type="button"
                className="qbtn"
                data-torch=""
                aria-label="Flashlight"
                aria-pressed={isTorch}
                onClick={() => setIsTorch((v) => !v)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 2h8v4l-2 3v13h-4V9L8 6V2Zm2 2v1.4l2 3 2-3V4h-4Zm1 8v3h2v-3h-2Z" />
                </svg>
              </button>
              <span className="qbtn" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M9 4h6l1.5 2H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5L9 4Zm3 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
                </svg>
              </span>
            </div>

            <button
              className="lock__hint"
              type="button"
              data-unlock=""
              onClick={() => void unlock()}
            >
              <span className="hint--touch">Swipe up to unlock</span>
              <span className="hint--fine">Click or scroll to unlock</span>
            </button>

            <div className="lock__bar" aria-hidden="true" />
          </div>

          {/* Dynamic Island (phone-only) */}
          <div
            ref={islandRef}
            className="island phone-only"
            data-presentation={islandPresentation}
          >
            <button
              type="button"
              className="island__toggle"
              aria-label="AgentOS Lite live activity"
              aria-expanded={islandPresentation === "expanded"}
              onClick={() => setIslandPresentation("expanded")}
            />
            <div className="island__compact" aria-hidden="true">
              <AppGlyphIcon
                bg="linear-gradient(135deg, #9b30ff, #5b0fb3)"
                iconKey="bot"
                iconSize={14}
                className="island__mini-icon"
              />
              <span className="island__state is-live">
                <i />
                100%
              </span>
            </div>
            <a
              className="island__expanded"
              href="#agentos-lite"
              inert={islandPresentation !== "expanded"}
              onClick={(e) => {
                e.preventDefault();
                setIslandPresentation("compact");
                void openApp("agentos-lite");
              }}
            >
              <div className="la la--island is-live">
                <div className="la__head">
                  <AppGlyphIcon
                    bg="linear-gradient(135deg, #9b30ff, #5b0fb3)"
                    iconKey="bot"
                    iconSize={22}
                    className="la__icon"
                  />
                  <div className="la__text">
                    <p className="la__title">
                      AgentOS Lite <span>· 3-Agent</span>
                    </p>
                    <p className="la__state">
                      <span className="la__pulse" aria-hidden="true" />
                      100% Recovery · 82 Tests
                    </p>
                  </div>
                  <span className="la__ago">1.4s</span>
                </div>
                <ol
                  className="la__steps"
                  style={{ "--step": 3, "--steps": 3 } as React.CSSProperties}
                >
                  <li className="done">Execute</li>
                  <li className="done">Monitor</li>
                  <li className="done">4-Gate</li>
                  <li className="done">Recover</li>
                </ol>
              </div>
            </a>
          </div>

          {/* Status Bar */}
          <div className="sb">
            <div className="sb__left" aria-hidden="true">
              <span className="sb__time">{clocks.time}</span>
              <span className="sb__date pad-only">{clocks.barDate}</span>
            </div>
            <div className="sb__right">
              {deviceState === "home" && (
                <button
                  type="button"
                  onClick={() => void lockScreen()}
                  title="Lock screen"
                  aria-label="Lock screen"
                  className="pointer-events-auto inline-flex items-center justify-center rounded-full p-1 text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-90"
                >
                  <Lock size={12} strokeWidth={2.2} aria-hidden="true" />
                </button>
              )}
              <svg className="phone-only" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
                <rect y="8" width="3" height="4" rx="1" />
                <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                <rect x="10" y="3" width="3" height="9" rx="1" />
                <rect x="15" width="3" height="12" rx="1" />
              </svg>
              <svg width="16" height="12" viewBox="0 0 16 12">
                <path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A11 11 0 0 0 8 .6 11 11 0 0 0 .8 3.5L2 4.7a8.6 8.6 0 0 1 6-2.4Zm0 3.4c1.4 0 2.7.5 3.6 1.4l1.2-1.2A7 7 0 0 0 8 4a7 7 0 0 0-4.8 1.9l1.2 1.2c.9-.9 2.2-1.4 3.6-1.4Zm0 3.3c.6 0 1.1.2 1.5.6L8 11.4 6.5 9.6c.4-.4.9-.6 1.5-.6Z" />
              </svg>
              <span className="sb__pct pad-only">100%</span>
              <svg width="28" height="13" viewBox="0 0 28 13">
                <rect
                  x=".5"
                  y=".5"
                  width="24"
                  height="12"
                  rx="3.8"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity=".4"
                />
                <rect x="2" y="2" width="21" height="9" rx="2.5" />
                <path
                  d="M26 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z"
                  fillOpacity=".45"
                />
              </svg>
            </div>
          </div>

          {/* Notification Banner */}
          <div
            className={`banner ${banner.on ? "is-on" : ""}`}
            role="status"
            aria-live="polite"
          >
            <span
              className={`banner__icon ${
                banner.kind === "mail" ? "dock__btn--mail" : ""
              }`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
            </span>
            <span className="banner__text">
              <b className="banner__title">{banner.title}</b>
              <span className="banner__body">{banner.body}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function HOME_ICONS<T>(items: T[]): T[] {
  return items;
}
