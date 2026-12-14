import type { CSSProperties } from "react";
import styles from "./footer.module.css";

// Each path is one gesture. The pen can double back, lift, or join letters.
const strokes = [
  // Loop back up from the foot of the f and sweep through the stem.
  {
    at: 0,
    duration: 125,
    d: "M65 42 C82 9 46 23 34 59 C23 90 15 144 2 139 C-12 133 -2 87 13 82 Q30 76 55 72",
    width: 11,
  },
  // Close the o and carry its exit stroke into the shoulder of the r.
  {
    at: 150,
    duration: 100,
    d: "M94 69 C76 63 50 119 76 113 C95 109 109 64 93 69 C84 74 103 87 130 69",
    width: 11,
  },
  {
    at: 245,
    duration: 75,
    d: "M130 69 Q128 84 116 110 C127 88 146 64 155 70 Q158 72 154 78",
    width: 12,
  },
  // Lift after the r, then keep the nib on the page through the two e loops.
  {
    at: 355,
    duration: 100,
    d: "M162 97 C180 94 210 80 202 69 C193 55 164 90 172 108 Q182 130 230 69",
    width: 11,
  },
  {
    at: 450,
    duration: 70,
    d: "M230 69 C212 137 239 116 257 72 Q255 92 276 91",
    width: 12,
  },
  {
    at: 515,
    duration: 90,
    d: "M276 91 C298 90 315 62 296 66 C275 70 258 122 286 114 Q305 109 335 66",
    width: 11,
  },
  {
    at: 600,
    duration: 80,
    d: "M335 66 Q324 91 322 111 Q336 76 364 73",
    width: 12,
  },

  // Toronto — lean on the middle syllable, then finish the t before the o.
  { at: 735, duration: 45, d: "M455 31 C444 55 431 96 424 121" },
  { at: 900, duration: 80, d: "M421 34 Q467 24 485 32", width: 11 },
  { at: 1020, duration: 30, d: "M493 69 C469 72 453 122 479 111 C501 103 513 62 489 70" },
  { at: 1050, duration: 35, d: "M535 66 Q521 93 521 111 Q533 74 563 73" },
  {
    at: 1085,
    duration: 110,
    d: "M598 69 C575 71 562 122 589 111 C610 102 612 77 598 73 Q602 84 616 75 Q650 57 635 102 C677 63 675 71 669 95 Q666 109 671 113",
    width: 12,
  },
  { at: 1190, duration: 35, d: "M735 32 C721 61 687 148 711 115" },
  // Lift from the foot of the t and travel back up before touching down.
  { at: 1345, duration: 85, d: "M698 61 Q719 60 742 57", width: 10 },
  { at: 1490, duration: 45, d: "M772 68 C749 66 736 123 760 114 C784 105 790 64 768 69" },
  { at: 1555, duration: 25, d: "M801 105 Q803 121 790 129", width: 11 },

  // Canada — lift after the C, linger on the joined loops, then trail off.
  { at: 1675, duration: 110, d: "M916 55 C946 5 907 12 882 57 C858 100 865 149 917 106" },
  {
    at: 1805,
    duration: 145,
    d: "M978 77 C966 40 916 128 944 112 Q960 103 977 79 C968 123 992 113 1017 70 L1005 108 C1061 49 1041 101 1051 110",
    width: 12,
  },
  {
    at: 1960,
    duration: 165,
    d: "M1107 79 C1096 39 1054 122 1079 111 Q1094 104 1108 80 Q1100 121 1122 104 C1140 87 1151 65 1167 76 C1143 61 1117 125 1138 113 Q1161 101 1190 31 Q1160 98 1167 114",
    width: 12,
  },
  {
    at: 2130,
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
