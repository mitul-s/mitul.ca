import getLastPlayed from "@/lib/spotify";
import Image from "next/image";
import { getShelves } from "@/lib/literal";
import { getLatestHeartRate } from "@/lib/ghealth";
import NowPlayingClient from "./now-playing-client";
import HeartRate from "./heart-rate";
import Link from "next/link";
import { cacheLife } from "next/cache";

const MusicPlayer = async () => {
  "use cache";
  cacheLife("minutes");
  const [{ data: song }, { reading }, heartRate] = await Promise.all([
    getLastPlayed(),
    getShelves(),
    getLatestHeartRate(),
  ]);

  return (
    <div className="grid grid-cols-2 min-md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-x-4 gap-y-4 my-4">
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
      <HeartRate initial={heartRate} />
    </div>
  );
};

export default MusicPlayer;
