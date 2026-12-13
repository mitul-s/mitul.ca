"use client";

import useSWR from "swr";
import { Heart } from "@phosphor-icons/react";
import * as HoverCard from "@radix-ui/react-hover-card";
import NumberFlow from "@number-flow/react";
import { cn } from "@/lib/utils";

interface HeartRateReading {
  bpm: number;
  time: string;
  source: string;
  stale: boolean;
}

const fetcher = (url: string) =>
  fetch(url, { cache: "no-store" }).then((r) => r.json());

export default function HeartRate({
  initial,
}: {
  initial?: HeartRateReading | null;
}) {
  const { data } = useSWR<HeartRateReading | null>(
    "/api/heart-rate",
    fetcher,
    {
      refreshInterval: 10_000,
      revalidateOnFocus: true,
      fallbackData: initial,
    }
  );

  const bpm = data?.bpm ?? 0;

  const card = (
    <div className="rounded-md border border-gray-6 size-16 shrink-0 flex flex-col items-center justify-center gap-y-1 bg-accent/5">
      <Heart
        aria-hidden={true}
        size={18}
        weight="fill"
        className={cn("text-accent", bpm > 0 && "animate-heartbeat")}
        style={
          bpm > 0
            ? { animationDuration: `${(60 / bpm).toFixed(3)}s` }
            : undefined
        }
      />
      <div className="flex items-baseline gap-x-0.5 leading-none">
        <NumberFlow
          value={bpm}
          className="font-medium text-accent tabular-nums"
          format={{ useGrouping: false }}
        />
        <span className="text-[10px] text-accent/70">bpm</span>
      </div>
    </div>
  );

  if (bpm > 0) {
    return card;
  }

  return (
    <HoverCard.Root openDelay={75} closeDelay={150}>
      <HoverCard.Trigger asChild>{card}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          className="rounded-md bg-gray-12 px-2.5 py-1.5 text-sm text-gray-1 shadow-md z-50 animate-tooltip-in"
          sideOffset={6}
          align="center"
          side="top"
        >
          not dead, just forgot to wear my fitbit
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
