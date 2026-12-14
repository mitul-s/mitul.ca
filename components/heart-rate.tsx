"use client";

import useSWR from "swr";
import * as HoverCard from "@radix-ui/react-hover-card";
import NumberFlow from "@number-flow/react";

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

  const text = (
    <span className="whitespace-nowrap">
      <NumberFlow
        value={bpm}
        className="text-accent"
        format={{ useGrouping: false }}
      />{" "}
      bpm
    </span>
  );

  if (bpm > 0) {
    return text;
  }

  return (
    <HoverCard.Root openDelay={75} closeDelay={150}>
      <HoverCard.Trigger asChild>{text}</HoverCard.Trigger>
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
