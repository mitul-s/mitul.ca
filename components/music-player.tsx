import getLastPlayed from "@/lib/spotify";
import Image from "next/image";
import { getShelves } from "@/lib/literal";
import { getLatestHeartRate, getLatestSleep, getTodayWalking } from "@/lib/ghealth";
import NowPlayingClient from "./now-playing-client";
import HeartRate from "./heart-rate";
import Link from "next/link";
import { cacheLife } from "next/cache";

const StatValue = ({ children }: { children?: React.ReactNode }) =>
  children == null ? (
    <span className="text-gray-11 whitespace-nowrap">—</span>
  ) : (
    <span className="text-accent whitespace-nowrap">{children}</span>
  );

const MusicPlayer = async () => {
  "use cache";
  cacheLife("minutes");
  const [{ data: song }, { reading }, heartRate, sleep, walking] =
    await Promise.all([
      getLastPlayed(),
      getShelves(),
      getLatestHeartRate(),
      getLatestSleep(),
      getTodayWalking(),
    ]);

  return (
    <div className="-mx-4 mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-dotted border-accent px-4 pt-4 pb-3">
      <NowPlayingClient initial={song} />
      <Link
        href={`https://literal.club/ms/book/${reading.slug}`}
        target="_blank"
        className="flex flex-row items-center gap-x-1.5 min-w-0 group"
      >
        <div className="rounded-md border border-gray-6 size-16 relative shrink-0">
          <Image
            src={reading.cover}
            fill
            alt="Book cover"
            className="object-cover object-top"
            quality={40}
          />
        </div>
        <div className="flex flex-col gap-y-1 justify-center leading-none min-w-0">
          <span
            className="font-medium text-accent leading-tight line-clamp-2 group-hover:underline"
            title={reading.title}
          >
            {reading.title}
          </span>
          <span className="text-sm truncate" title={reading.author}>
            {reading.author}
          </span>
        </div>
      </Link>
      <div className="col-span-2 grid grid-cols-[64px_minmax(0,1fr)_auto] items-baseline gap-x-1.5 gap-y-1">
        <span className="font-medium">Living</span>
        <HeartRate initial={heartRate} />
        <span className="text-sm justify-self-end">
          {heartRate ? "Now" : null}
        </span>
        <span className="font-medium">Resting</span>
        <StatValue>{sleep?.duration}</StatValue>
        <span className="text-sm justify-self-end">
          {sleep ? (sleep.stale ? sleep.dateLabel : "Last night") : null}
        </span>
        <span className="font-medium">Walking</span>
        <StatValue>
          {walking
            ? `${new Intl.NumberFormat("en-US").format(walking.steps)} steps`
            : null}
        </StatValue>
        <span className="text-sm justify-self-end">
          {walking ? "Today" : null}
        </span>
      </div>
    </div>
  );
};

export default MusicPlayer;
