import type { CSSProperties } from "react";
import styles from "./footer.module.css";

// Each path is one gesture. The pen can double back, lift, or join letters.
const strokes = [
  // forever — a hooked f, then two quick runs through the loops.
  { at: 70, duration: 55, d: "M65 42 C83 10 44 24 33 59 Q18 99 16 131" },
  { at: 120, duration: 20, d: "M24 78 Q38 75 53 72", width: 10 },
  { at: 140, duration: 35, d: "M92 69 C67 74 53 121 78 112 C101 104 110 61 90 70" },
  { at: 170, duration: 30, d: "M126 71 Q140 64 121 110 Q137 71 157 70 L157 76" },
  { at: 200, duration: 60, d: "M178 85 C196 106 218 64 197 66 C175 67 156 141 201 106" },
  {
    at: 255,
    duration: 90,
    d: "M229 70 C215 134 240 112 259 72 Q256 85 275 89 C294 95 317 65 296 67 C276 68 260 139 301 103 Q317 92 335 66 Q324 91 322 111 Q332 77 363 72",
    width: 12,
  },

  // Toronto — lean on the middle syllable, then finish the t before the o.
  { at: 400, duration: 45, d: "M455 31 C444 55 431 96 424 121" },
  { at: 565, duration: 80, d: "M421 34 Q467 24 485 32", width: 11 },
  { at: 685, duration: 30, d: "M493 69 C469 72 453 122 479 111 C501 103 513 62 489 70" },
  { at: 715, duration: 35, d: "M535 66 Q521 93 521 111 Q533 74 563 73" },
  {
    at: 750,
    duration: 110,
    d: "M598 69 C575 71 562 122 589 111 C610 102 612 77 598 73 Q602 84 616 75 Q650 57 635 102 C677 63 675 71 669 95 Q666 109 671 113",
    width: 12,
  },
  { at: 855, duration: 35, d: "M735 32 C721 61 687 148 711 115" },
  // Lift from the foot of the t and travel back up before touching down.
  { at: 1010, duration: 85, d: "M698 61 Q719 60 742 57", width: 10 },
  { at: 1155, duration: 45, d: "M772 68 C749 66 736 123 760 114 C784 105 790 64 768 69" },
  { at: 1220, duration: 25, d: "M801 105 Q803 121 790 129", width: 11 },

  // Canada — lift after the C, linger on the joined loops, then trail off.
  { at: 1340, duration: 110, d: "M916 55 C946 5 907 12 882 57 C858 100 865 149 917 106" },
  {
    at: 1470,
    duration: 145,
    d: "M978 77 C966 40 916 128 944 112 Q960 103 977 79 C968 123 992 113 1017 70 L1005 108 C1061 49 1041 101 1051 110",
    width: 12,
  },
  {
    at: 1625,
    duration: 165,
    d: "M1107 79 C1096 39 1054 122 1079 111 Q1094 104 1108 80 Q1100 121 1122 104 C1140 87 1151 65 1167 76 C1143 61 1117 125 1138 113 Q1161 101 1190 31 Q1160 98 1167 114",
    width: 12,
  },
  {
    at: 1795,
    duration: 105,
    d: "M1227 80 C1219 47 1173 124 1202 110 Q1217 103 1227 81 C1214 122 1240 113 1252 101",
    width: 12,
  },
];

export default function Handwriting() {
  return (
    <svg
      aria-hidden
      className={`${styles.note} pointer-events-none absolute bottom-full left-1/2 mb-1 h-[22.5px] w-[126px] -translate-x-1/2 overflow-visible`}
      viewBox="0 -35 1260 225"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {strokes.map(({ at, duration, d, width }) => (
        <path
          key={at}
          d={d}
          pathLength={1}
          strokeWidth={width ?? 13}
          style={{ "--start": `${at}ms`, "--duration": `${duration}ms` } as CSSProperties}
        />
      ))}
    </svg>
  );
}
