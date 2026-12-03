import { Link } from "react-router-dom";
import { useFlashDeal } from "@/hooks/useFlashDeal";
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
  else copy = <>Add {remaining} more item{remaining === 1 ? "" : "s"} and a <PetLink /> is free.</>;

  return (
    <div className="flash-deal-bar relative w-full" role="region" aria-label="Flash deal">
      <div className="container flex flex-col items-center justify-center gap-1.5 py-2.5 text-center sm:flex-row sm:gap-4">
        <span className="flex shrink-0 items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 32 24" className="h-5 w-7 shrink-0 sm:h-6 sm:w-8">
          <path d="M15 13 C11 6 5 4 1 6 C3 7 3 9 2 10 C4 10 5 12 4 14 C6 13 8 14 8 16 C10 14 13 14 15 13 Z" fill="#1f7a3a" stroke="#0f4d22" strokeWidth="0.8" />
          <path d="M17 13 C21 6 27 4 31 6 C29 7 29 9 30 10 C28 10 27 12 28 14 C26 13 24 14 24 16 C22 14 19 14 17 13 Z" fill="#2a8f46" stroke="#0f4d22" strokeWidth="0.8" />
          <circle cx="13" cy="16" r="3" fill="#d4202c" />
          <circle cx="19" cy="16" r="3" fill="#d4202c" />
          <circle cx="16" cy="19.5" r="3" fill="#b8121e" />
          <circle cx="12.2" cy="15.1" r="0.9" fill="#fff" opacity="0.7" />
          <circle cx="18.2" cy="15.1" r="0.9" fill="#fff" opacity="0.7" />
          <circle cx="15.2" cy="18.6" r="0.9" fill="#fff" opacity="0.7" />
        </svg>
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
          className="h-full bg-[hsl(var(--flash-deal-foreground))] transition-[width] duration-500"
          style={{ width: `${(progress / FLASH_THRESHOLD) * 100}%` }}
        />
      </div>
    </div>
  );
}
