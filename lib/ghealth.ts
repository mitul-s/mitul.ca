const CLIENT_ID = process.env.GHEALTH_CLIENT_ID;
const CLIENT_SECRET = process.env.GHEALTH_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GHEALTH_REFRESH_TOKEN;

const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const HR_ENDPOINT =
  "https://health.googleapis.com/v4/users/me/dataTypes/heart-rate/dataPoints";
const SLEEP_ENDPOINT =
  "https://health.googleapis.com/v4/users/me/dataTypes/sleep/dataPoints";
const STEPS_ENDPOINT =
  "https://health.googleapis.com/v4/users/me/dataTypes/steps/dataPoints";

export interface HeartRateReading {
  bpm: number;
  time: string;
  source: string;
  stale: boolean;
}

export interface SleepStage {
  type: string;
  minutes: number;
}

export interface SleepReading {
  minutesAsleep: number;
  duration: string;
  bedtime: string;
  wakeTime: string;
  stages: SleepStage[];
  endTime: string;
  dateLabel: string;
  stale: boolean;
}

export interface WalkingReading {
  steps: number;
  date: string;
}

interface GhealthSleep {
  interval?: {
    startTime?: string;
    startUtcOffset?: string;
    endTime?: string;
    endUtcOffset?: string;
  };
  metadata?: {
    mainSleep?: boolean;
    nap?: boolean;
    processed?: boolean;
  };
  summary?: {
    minutesAsleep?: string;
    stagesSummary?: { type?: string; minutes?: string }[];
  };
  stages?: {
    type?: string;
    startTime?: string;
    endTime?: string;
  }[];
}

interface GhealthSteps {
  count?: string;
  interval?: {
    startTime?: string;
    startUtcOffset?: string;
    endTime?: string;
    endUtcOffset?: string;
    civilStartTime?: {
      date?: {
        year?: number;
        month?: number;
        day?: number;
      };
    };
  };
}

interface GhealthDataPoint {
  heartRate?: {
    beatsPerMinute?: string;
    sampleTime?: {
      physicalTime?: string;
    };
  };
  sleep?: GhealthSleep;
  steps?: GhealthSteps;
  dataSource?: {
    platform?: string;
  };
}

interface GhealthResponse {
  dataPoints?: GhealthDataPoint[];
}

let cached: { ts: number; value: HeartRateReading | null } = {
  ts: 0,
  value: null,
};
const CACHE_MS = 5_000;
const STALE_MS = 5 * 60 * 1000;

let cachedSleep: { ts: number; value: SleepReading | null } = {
  ts: 0,
  value: null,
};
const SLEEP_CACHE_MS = 10 * 60 * 1000;
const SLEEP_ERROR_CACHE_MS = 60 * 1000;

let cachedWalking: { ts: number; value: WalkingReading | null } = {
  ts: 0,
  value: null,
};
const WALKING_CACHE_MS = 60 * 1000;
const WALKING_ERROR_CACHE_MS = 30 * 1000;

let cachedToken: { value: string; expiresAt: number } | null = null;
let tokenRequest: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: REFRESH_TOKEN!,
      client_id: CLIENT_ID!,
      client_secret: CLIENT_SECRET!,
    }),
  });

  if (!response.ok) {
    console.warn("[ghealth] token refresh failed", response.status);
    return null;
  }

  const data = await response.json();
  const accessToken = data.access_token as string | undefined;
  if (!accessToken) {
    return null;
  }

  const expiresIn = Number(data.expires_in) || 3600;
  cachedToken = {
    value: accessToken,
    expiresAt: Date.now() + expiresIn * 1000,
  };
  return accessToken;
};

const getAccessToken = async (): Promise<string | null> => {
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    console.warn("[ghealth] missing GHEALTH_* env vars; skipping fetch");
    return null;
  }

  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  if (!tokenRequest) {
    tokenRequest = refreshAccessToken().finally(() => {
      tokenRequest = null;
    });
  }

  return tokenRequest;
};

const toIsoSeconds = (date: Date) =>
  date.toISOString().replace(/\.\d{3}Z$/, "Z");

export async function getLatestHeartRate(): Promise<HeartRateReading | null> {
  const now = Date.now();
  if (now - cached.ts < CACHE_MS) {
    return cached.value;
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    cached = { ts: now, value: null };
    return null;
  }

  const since = toIsoSeconds(new Date(now - 60 * 60 * 1000));
  const filter = `heart_rate.sample_time.physical_time >= "${since}"`;

  try {
    const response = await fetch(
      `${HR_ENDPOINT}?filter=${encodeURIComponent(filter)}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.warn("[ghealth] heart rate request failed", response.status);
      cached = { ts: now, value: null };
      return null;
    }

    const parsed: GhealthResponse = await response.json();
    const point = parsed.dataPoints?.[0];
    const bpm = point?.heartRate?.beatsPerMinute;
    const time = point?.heartRate?.sampleTime?.physicalTime;
    if (!bpm || !time) {
      console.warn("[ghealth] no heart rate data points in the last hour");
      cached = { ts: now, value: null };
      return null;
    }

    const reading: HeartRateReading = {
      bpm: Number(bpm),
      time,
      source: point?.dataSource?.platform ?? "unknown",
      stale: now - Date.parse(time) > STALE_MS,
    };

    cached = { ts: now, value: reading };
    return reading;
  } catch (error) {
    console.error("[ghealth] heart rate fetch threw", error);
    cached = { ts: now, value: null };
    return null;
  }
}

const parseMinutes = (value?: string) => {
  const minutes = Number.parseInt(value ?? "", 10);
  return Number.isFinite(minutes) ? minutes : 0;
};

const parseOffsetSeconds = (value?: string) => {
  const match = value?.match(/^(-?\d+(?:\.\d+)?)s$/);
  if (!match) {
    return 0;
  }
  const seconds = Number.parseFloat(match[1]);
  return Number.isFinite(seconds) ? seconds : 0;
};

const formatWallClock = (timestamp: string, utcOffset?: string) => {
  const time = Date.parse(timestamp);
  if (Number.isNaN(time)) {
    return "";
  }

  // Shift the UTC instant by the session's offset, then format in UTC so the
  // result reflects the wall clock where the sleep happened.
  const localTime = time + parseOffsetSeconds(utcOffset) * 1000;
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(localTime));
};

const formatSleepDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const hourLabel = `${hours} hour${hours === 1 ? "" : "s"}`;
  const minuteLabel = `${remainder} minute${remainder === 1 ? "" : "s"}`;
  if (hours === 0) {
    return minuteLabel;
  }
  return remainder > 0 ? `${hourLabel} ${minuteLabel}` : hourLabel;
};

const formatSleepDate = (timestamp: string, utcOffset?: string) => {
  const time = Date.parse(timestamp);
  if (Number.isNaN(time)) {
    return "";
  }

  const localTime = time + parseOffsetSeconds(utcOffset) * 1000;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(localTime));
};

const STAGE_ORDER = [
  "deep",
  "light",
  "rem",
  "awake",
  "asleep",
  "restless",
] as const;

const summarizeStages = (sleep: GhealthSleep): SleepStage[] => {
  const totals = new Map<string, number>();

  for (const stage of sleep.summary?.stagesSummary ?? []) {
    const type = stage.type?.toLowerCase();
    if (!type) {
      continue;
    }
    totals.set(type, (totals.get(type) ?? 0) + parseMinutes(stage.minutes));
  }

  if (totals.size === 0) {
    for (const stage of sleep.stages ?? []) {
      const type = stage.type?.toLowerCase();
      const start = stage.startTime ? Date.parse(stage.startTime) : NaN;
      const end = stage.endTime ? Date.parse(stage.endTime) : NaN;
      if (!type || Number.isNaN(start) || Number.isNaN(end)) {
        continue;
      }
      const minutes = Math.round((end - start) / 60_000);
      if (minutes > 0) {
        totals.set(type, (totals.get(type) ?? 0) + minutes);
      }
    }
  }

  return STAGE_ORDER.filter((type) => (totals.get(type) ?? 0) > 0).map(
    (type) => ({ type, minutes: totals.get(type)! })
  );
};

const SLEEP_STALE_MS = 36 * 60 * 60 * 1000;

const sleepReadingFromPoint = (
  sleep: GhealthSleep,
  now = Date.now()
): SleepReading | null => {
  const start = sleep.interval?.startTime;
  const end = sleep.interval?.endTime;
  if (!start || !end) {
    return null;
  }

  const startTime = Date.parse(start);
  const endTime = Date.parse(end);
  if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
    return null;
  }

  const stages = summarizeStages(sleep);
  const stagedMinutes = stages
    .filter((stage) =>
      ["deep", "light", "rem", "asleep"].includes(stage.type)
    )
    .reduce((sum, stage) => sum + stage.minutes, 0);
  const reportedMinutes = parseMinutes(sleep.summary?.minutesAsleep);
  const minutesAsleep =
    reportedMinutes ||
    stagedMinutes ||
    Math.max(0, Math.round((endTime - startTime) / 60_000));

  if (minutesAsleep <= 0) {
    return null;
  }

  return {
    minutesAsleep,
    duration: formatSleepDuration(minutesAsleep),
    bedtime: formatWallClock(
      start,
      sleep.interval?.startUtcOffset
    ),
    wakeTime: formatWallClock(end, sleep.interval?.endUtcOffset),
    stages,
    endTime: end,
    dateLabel: formatSleepDate(end, sleep.interval?.endUtcOffset),
    stale: now - endTime > SLEEP_STALE_MS,
  };
};

export async function getLatestSleep(): Promise<SleepReading | null> {
  const now = Date.now();
  const cacheMs = cachedSleep.value ? SLEEP_CACHE_MS : SLEEP_ERROR_CACHE_MS;
  if (now - cachedSleep.ts < cacheMs) {
    return cachedSleep.value;
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    cachedSleep = { ts: now, value: null };
    return null;
  }

  const since = toIsoSeconds(new Date(now - 30 * 24 * 60 * 60 * 1000));
  const until = toIsoSeconds(new Date(now + 60 * 60 * 1000));
  const filter = `sleep.interval.end_time >= "${since}" AND sleep.interval.end_time < "${until}"`;

  try {
    const response = await fetch(
      `${SLEEP_ENDPOINT}?filter=${encodeURIComponent(
        filter
      )}&pageSize=25`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.warn(
        "[ghealth] sleep request failed",
        response.status,
        response.status === 403
          ? "(the refresh token needs googlehealth.sleep.readonly)"
          : ""
      );
      cachedSleep = { ts: now, value: null };
      return null;
    }

    const parsed: GhealthResponse = await response.json();
    const sessions = (parsed.dataPoints ?? [])
      .map((point) => point.sleep)
      .filter((sleep): sleep is GhealthSleep => Boolean(sleep))
      .map((sleep) => ({ sleep, reading: sleepReadingFromPoint(sleep, now) }))
      .filter(
        (
          session
        ): session is { sleep: GhealthSleep; reading: SleepReading } =>
          session.reading !== null
      );

    const nonNaps = sessions.filter(
      ({ sleep }) => !sleep.metadata?.nap
    );
    const mainSleep = nonNaps.filter(
      ({ sleep }) => sleep.metadata?.mainSleep
    );
    const pool = mainSleep.length
      ? mainSleep
      : nonNaps.length
        ? nonNaps
        : sessions;

    pool.sort((a, b) => {
      const aEnd = Date.parse(a.sleep.interval?.endTime ?? "");
      const bEnd = Date.parse(b.sleep.interval?.endTime ?? "");
      return bEnd - aEnd;
    });

    const latest = pool[0]?.reading ?? null;
    if (!latest) {
      console.warn("[ghealth] no sleep data points in the last 30 days");
    }

    cachedSleep = { ts: now, value: latest };
    return latest;
  } catch (error) {
    console.error("[ghealth] sleep fetch threw", error);
    cachedSleep = { ts: now, value: null };
    return null;
  }
}

export async function getTodayWalking(): Promise<WalkingReading | null> {
  const now = Date.now();
  const cacheMs = cachedWalking.value
    ? WALKING_CACHE_MS
    : WALKING_ERROR_CACHE_MS;
  if (now - cachedWalking.ts < cacheMs) {
    return cachedWalking.value;
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    cachedWalking = { ts: now, value: null };
    return null;
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  try {
    // The latest point tells us which civil date the user is currently in.
    const latestResponse = await fetch(`${STEPS_ENDPOINT}?pageSize=1`, {
      headers,
      cache: "no-store",
    });

    if (!latestResponse.ok) {
      console.warn("[ghealth] steps request failed", latestResponse.status);
      cachedWalking = { ts: now, value: null };
      return null;
    }

    const latestBody: GhealthResponse = await latestResponse.json();
    const latest = latestBody.dataPoints?.[0]?.steps;
    const date = latest?.interval?.civilStartTime?.date;
    const latestStart = latest?.interval?.startTime;
    const latestTime = latestStart ? Date.parse(latestStart) : NaN;

    if (
      !date?.year ||
      !date?.month ||
      !date?.day ||
      Number.isNaN(latestTime)
    ) {
      console.warn("[ghealth] no recent steps data");
      cachedWalking = { ts: now, value: null };
      return null;
    }

    if (now - latestTime > 24 * 60 * 60 * 1000) {
      console.warn("[ghealth] no steps data in the last 24 hours");
      cachedWalking = { ts: now, value: null };
      return null;
    }

    const dateLabel = `${date.year}-${String(date.month).padStart(
      2,
      "0"
    )}-${String(date.day).padStart(2, "0")}`;
    const filter = `steps.interval.civil_start_time >= "${dateLabel}"`;
    const response = await fetch(
      `${STEPS_ENDPOINT}?pageSize=10000&filter=${encodeURIComponent(filter)}`,
      { headers, cache: "no-store" }
    );

    if (!response.ok) {
      console.warn("[ghealth] steps sum request failed", response.status);
      cachedWalking = { ts: now, value: null };
      return null;
    }

    const parsed: GhealthResponse = await response.json();
    const steps = (parsed.dataPoints ?? []).reduce((sum, point) => {
      const count = Number.parseInt(point.steps?.count ?? "", 10);
      return sum + (Number.isFinite(count) ? count : 0);
    }, 0);

    const reading: WalkingReading = { steps, date: dateLabel };
    cachedWalking = { ts: now, value: reading };
    return reading;
  } catch (error) {
    console.error("[ghealth] steps fetch threw", error);
    cachedWalking = { ts: now, value: null };
    return null;
  }
}
