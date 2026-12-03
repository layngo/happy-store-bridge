import { Link } from "react-router-dom";
import { useFlashDeal } from "@/hooks/useFlashDeal";

/** Holly sprig on the deal badge: "a" = three short spiky leaves, "b" = two long leaves. */
const HOLLY_STYLE: "a" | "b" = "b";
import { FLASH_DEAL, FLASH_NOUN, FLASH_PET_URL, FLASH_THRESHOLD } from "@/lib/flashDeal";

function PetLink() {
  return (
    <Link to={FLASH_PET_URL} className="font-semibold underline underline-offset-2">
      {FLASH_NOUN}
    </Link>
  );
}

export function FlashDealBar() {
  const { paidCount, freeApplied, unlocked, remaining } = useFlashDeal();
  const progress = Math.min(paidCount, FLASH_THRESHOLD);

  let copy: React.ReactNode;
  if (freeApplied) copy = <>Your <PetLink /> is free with this order.</>;
  else if (unlocked) copy = <>Unlocked! Pick your free <PetLink />.</>;
  else if (paidCount === 0)
    copy = FLASH_DEAL.adjective ? (
      <>Buy 3+ items and get a free {FLASH_DEAL.adjective} <PetLink />!</>
    ) : (
      <>Buy any 3 items and a <PetLink /> is free.</>
    );
  else copy = <>Add {remaining} more item{remaining === 1 ? "" : "s"} and a {FLASH_DEAL.adjective ? `${FLASH_DEAL.adjective} ` : ""}<PetLink /> is free.</>;

  return (
    <div className="flash-deal-bar relative w-full" role="region" aria-label="Flash deal">
      <div className="container flex flex-col items-center justify-center gap-1.5 py-2.5 text-center sm:flex-row sm:gap-4">
        <span className="relative shrink-0">
        {HOLLY_STYLE === "a" ? (
        <svg aria-hidden="true" viewBox="-22 -22 44 44" className="pointer-events-none absolute -left-7 -top-3 z-10 h-9 w-9 -rotate-[15deg] drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] sm:-left-8 sm:-top-3 sm:h-10 sm:w-10">
          <defs>
            <linearGradient id="hollyLeaf" x1="0" y1="-6" x2="0" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3f9a4f" />
              <stop offset="0.5" stopColor="#1e6b30" />
              <stop offset="1" stopColor="#0d3f1b" />
            </linearGradient>
            <radialGradient id="hollyBerry" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#ff6b6b" />
              <stop offset="0.45" stopColor="#d31f2a" />
              <stop offset="1" stopColor="#7a0a12" />
            </radialGradient>
          </defs>
          <g transform="rotate(200)"><path d="M0 0 L3 -3 L5 -2 L7 -5 L9 -3.5 L11 -6 L13 -4 L15 -6 L16.5 -3.5 L20 -4 L18 0 L20 4 L16.5 3.5 L15 6 L13 4 L11 6 L9 3.5 L7 5 L5 2 L3 3 Z" fill="url(#hollyLeaf)" stroke="#0a3315" strokeWidth="0.6" strokeLinejoin="round" /><path d="M1 0 Q10 -0.6 18 0" stroke="#a8d5a0" strokeWidth="0.7" fill="none" opacity="0.8" /></g>
          <g transform="rotate(-20)"><path d="M0 0 L3 -3 L5 -2 L7 -5 L9 -3.5 L11 -6 L13 -4 L15 -6 L16.5 -3.5 L20 -4 L18 0 L20 4 L16.5 3.5 L15 6 L13 4 L11 6 L9 3.5 L7 5 L5 2 L3 3 Z" fill="url(#hollyLeaf)" stroke="#0a3315" strokeWidth="0.6" strokeLinejoin="round" /><path d="M1 0 Q10 -0.6 18 0" stroke="#a8d5a0" strokeWidth="0.7" fill="none" opacity="0.8" /></g>
          <g transform="rotate(90)"><path d="M0 0 L3 -3 L5 -2 L7 -5 L9 -3.5 L11 -6 L13 -4 L15 -6 L16.5 -3.5 L20 -4 L18 0 L20 4 L16.5 3.5 L15 6 L13 4 L11 6 L9 3.5 L7 5 L5 2 L3 3 Z" fill="url(#hollyLeaf)" stroke="#0a3315" strokeWidth="0.6" strokeLinejoin="round" transform="scale(0.8)" /><path d="M1 0 Q8 -0.5 14 0" stroke="#a8d5a0" strokeWidth="0.6" fill="none" opacity="0.8" /></g>
          <circle cx="-2.6" cy="-1.2" r="3.4" fill="url(#hollyBerry)" stroke="#5c0710" strokeWidth="0.3" />
          <circle cx="2.8" cy="-1.6" r="3.2" fill="url(#hollyBerry)" stroke="#5c0710" strokeWidth="0.3" />
          <circle cx="0.2" cy="3" r="3.3" fill="url(#hollyBerry)" stroke="#5c0710" strokeWidth="0.3" />
          <circle cx="-3.6" cy="-2.4" r="0.9" fill="#fff" opacity="0.75" />
          <circle cx="1.8" cy="-2.8" r="0.85" fill="#fff" opacity="0.75" />
          <circle cx="-0.8" cy="1.8" r="0.9" fill="#fff" opacity="0.75" />
        </svg>
        ) : (
        <svg aria-hidden="true" viewBox="-24 -24 48 48" className="pointer-events-none absolute -left-7 -top-2 z-10 h-10 w-10 -rotate-[15deg] drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.4)] sm:-left-8 sm:-top-3 sm:h-11 sm:w-11">
          <defs>
            <linearGradient id="hollyLeafB" x1="0" y1="-7" x2="0" y2="7" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#2f7d3c" />
              <stop offset="0.48" stopColor="#14522a" />
              <stop offset="0.52" stopColor="#0f4523" />
              <stop offset="1" stopColor="#06290f" />
            </linearGradient>
            <radialGradient id="hollyBerryB" cx="0.38" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#ff8a80" />
              <stop offset="0.35" stopColor="#e0242f" />
              <stop offset="1" stopColor="#6b0710" />
            </radialGradient>
          </defs>
          <g transform="rotate(-150)"><path d="M0 0 C3 -4 7 -3.5 8 -6 C9.5 -3.6 12 -5 13 -7.5 C14.5 -4.5 17 -5.5 19 -7 C19 -4 22 -3 26 0 C22 3 19 4 19 7 C17 5.5 14.5 4.5 13 7.5 C12 5 9.5 3.6 8 6 C7 3.5 3 4 0 0 Z" fill="url(#hollyLeafB)" stroke="#041d0a" strokeWidth="0.5" /><path d="M1 0 Q13 -0.8 25 0" stroke="#8fc58a" strokeWidth="0.6" fill="none" opacity="0.7" /></g>
          <g transform="rotate(-30)"><path d="M0 0 C3 -4 7 -3.5 8 -6 C9.5 -3.6 12 -5 13 -7.5 C14.5 -4.5 17 -5.5 19 -7 C19 -4 22 -3 26 0 C22 3 19 4 19 7 C17 5.5 14.5 4.5 13 7.5 C12 5 9.5 3.6 8 6 C7 3.5 3 4 0 0 Z" fill="url(#hollyLeafB)" stroke="#041d0a" strokeWidth="0.5" /><path d="M1 0 Q13 -0.8 25 0" stroke="#8fc58a" strokeWidth="0.6" fill="none" opacity="0.7" /></g>
          <circle cx="-3" cy="2" r="3.6" fill="url(#hollyBerryB)" />
          <circle cx="3" cy="2.4" r="3.4" fill="url(#hollyBerryB)" />
          <circle cx="0" cy="-2.6" r="3.5" fill="url(#hollyBerryB)" />
          <circle cx="0" cy="7" r="3.2" fill="url(#hollyBerryB)" />
          <circle cx="-4" cy="0.8" r="1" fill="#fff" opacity="0.8" />
          <circle cx="2" cy="1.2" r="0.9" fill="#fff" opacity="0.8" />
          <circle cx="-1" cy="-3.8" r="1" fill="#fff" opacity="0.8" />
          <circle cx="-1" cy="5.9" r="0.9" fill="#fff" opacity="0.8" />
          <circle cx="0" cy="-5.6" r="0.5" fill="#3b1a0a" />
        </svg>
        )}
        <span className="flash-deal-badge shrink-0 rounded-full bg-[hsl(var(--flash-deal-foreground))] px-2.5 py-1 text-[10px] font-extrabold leading-none tracking-[0.12em] text-[hsl(var(--flash-deal))] sm:text-xs">
          HOLIDAY FLASH DEAL
        </span>
        </span>
        <p className="min-w-0 text-[15px] font-bold leading-snug sm:text-base">{copy}</p>
        <span className="hidden shrink-0 rounded-full bg-[hsl(var(--flash-deal-foreground)/0.18)] px-2 sm:inline-block py-0.5 text-xs font-bold tabular-nums">
          {progress}/{FLASH_THRESHOLD}
        </span>
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-[3px] bg-[hsl(var(--flash-deal-foreground)/0.2)]"
        aria-label={`${progress} of ${FLASH_THRESHOLD} items`}
      >
        <div
          className="h-full bg-gradient-to-r from-[#c9ccd1] via-[#e8eaed] to-[#b8bcc2] transition-[width] duration-500"
          style={{ width: `${(progress / FLASH_THRESHOLD) * 100}%` }}
        />
      </div>
    </div>
  );
}
