import React, { useId } from "react";
import { useNavigate } from "react-router-dom";

/**
 * @param {"rail" | "drawer"} variant — rail: compact stack for left bar; drawer: large icon + text in one row
 */
export function HelloBuddyMark({ variant = "rail", className = "" }) {
  const uid = useId().replace(/:/g, "");
  const gidL = `hb-gl-${uid}`;
  const gidR = `hb-gr-${uid}`;

  const isRail = variant === "rail";

  const wrapClass = isRail
    ? `flex w-full max-w-full flex-col items-center justify-center ${className}`
    : `flex flex-row items-center gap-2 ${className}`;

  const svgClass = isRail
    ? "h-9 w-9 shrink-0"
    : "h-9 w-9 shrink-0 sm:h-10 sm:w-10";

  const titleClass = isRail
    ? "max-w-[4.5rem] text-center text-[10px] font-semibold leading-tight bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent"
    : "text-xl font-bold tracking-tight sm:text-2xl bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent";

  return (
    <div className={wrapClass}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgClass}
        aria-hidden
      >
        <defs>
          <linearGradient id={gidL} x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
          <linearGradient id={gidR} x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <circle
          cx="9.5"
          cy="12"
          r="7.5"
          stroke={`url(#${gidL})`}
          strokeWidth="2"
        />
        <circle
          cx="14.5"
          cy="12"
          r="7.5"
          stroke={`url(#${gidR})`}
          strokeWidth="2"
        />
      </svg>
      <span className={titleClass}>HelloBuddy</span>
    </div>
  );
}

/** Standalone logo (e.g. fixed corner) — navigates home on click */
export default function Logo() {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => {
        navigate("/");
      }}
      className="fixed left-3 top-2 z-50 flex scale-60 cursor-pointer flex-col items-center sm:left-4 lg:left-25"
    >
      <HelloBuddyMark variant="rail" />
    </div>
  );
}
