"use client";

import {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { getClientSession } from "@/lib/actions/user";
import { Mission } from "@/lib/Stores/missions-store";
import { Spinner } from "@/components/ui/loader";
import { Button } from "@/components/ui/button";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";
import { cn } from "@/lib/utils";
import Script from "next/script";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";

/** Segment renvoyé par MediaMTX /list (ou équivalent via l’API Django). */
export type PlaybackSegment = {
  start: string;
  duration: number;
  url: string;
};

/** MediaMTX : format=mp4 améliore durée / seek dans le navigateur vs fMP4 par défaut. */
function ensurePlaybackMp4Format(url: string): string {
  try {
    const u = new URL(url);
    u.searchParams.set("format", "mp4");
    return u.toString();
  } catch {
    return url;
  }
}

function normalizePlaybackResponse(data: unknown): PlaybackSegment[] {
  if (data == null) return [];

  if (Array.isArray(data)) {
    return data.filter(
      (item): item is PlaybackSegment =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as PlaybackSegment).url === "string" &&
        (item as PlaybackSegment).url.length > 0,
    );
  }

  if (typeof data === "object") {
    const o = data as Record<string, unknown>;
    if (Array.isArray(o.timespans)) {
      return normalizePlaybackResponse(o.timespans);
    }
    if (Array.isArray(o.playbacks)) {
      return (o.playbacks as string[])
        .filter((u): u is string => typeof u === "string" && u.length > 0)
        .map((url) => ({
          start: "",
          duration: 0,
          url,
        }));
    }
  }

  return [];
}

function formatSegmentDuration(seconds: number): string {
  if (seconds == null || Number.isNaN(seconds) || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0)
    return `${h} h ${m.toString().padStart(2, "0")} min ${s.toString().padStart(2, "0")} s`;
  if (m > 0) return `${m} min ${s.toString().padStart(2, "0")} s`;
  return `${s} s`;
}

function formatSegmentStart(iso: string): string {
  if (!iso) return "Horodatage inconnu";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

/** Cible de seek bornée à ce que le navigateur peut réellement lire (évite un retour à 0). */
function clampSeekTarget(
  video: HTMLVideoElement,
  t: number,
  timelineMax: number,
): number {
  if (!Number.isFinite(t) || timelineMax <= 0) return 0;
  let max = timelineMax;
  const d = video.duration;
  if (Number.isFinite(d) && d > 0) {
    max = Math.min(max, d);
  }
  try {
    if (video.seekable && video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) {
        max = Math.min(max, end);
      }
    }
  } catch {
    /* seekable peut lever sur certains flux */
  }
  max = Math.max(0, max);
  return Math.min(Math.max(0, t), max);
}

function computeSeekSliderMax(
  video: HTMLVideoElement | null,
  timelineMax: number,
): number {
  if (timelineMax <= 0) return 1;
  if (!video) return timelineMax;
  let max = timelineMax;
  const d = video.duration;
  if (Number.isFinite(d) && d > 0) {
    max = Math.min(max, d);
  }
  try {
    if (video.seekable && video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) {
        max = Math.min(max, end);
      }
    }
  } catch {
    /* ignore */
  }
  return Math.max(0.1, max);
}

export default function MissionPlaybackPage() {
  const { id } = useParams();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekInputRef = useRef<HTMLInputElement>(null);
  const scrubbingRef = useRef(false);
  const wasPlayingBeforeScrubRef = useRef(false);
  const timelineDurationRef = useRef(0);
  const [seekSliderMax, setSeekSliderMax] = useState(1);
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [playingSegment, setPlayingSegment] = useState<PlaybackSegment | null>(
    null,
  );
  const [segments, setSegments] = useState<PlaybackSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mission, setMission] = useState<Mission | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();
  const [hlsLoaded, setHlsLoaded] = useState(false);

  const timelineDuration = useMemo(() => {
    if (Number.isFinite(mediaDuration) && mediaDuration > 0) {
      return mediaDuration;
    }
    const d = playingSegment?.duration;
    if (d != null && Number.isFinite(d) && d > 0) return d;
    return 0;
  }, [mediaDuration, playingSegment?.duration]);

  const canSeek = timelineDuration > 0;

  useEffect(() => {
    timelineDurationRef.current = timelineDuration;
  }, [timelineDuration]);

  useEffect(() => {
    if (timelineDuration > 0) {
      setSeekSliderMax(timelineDuration);
    }
  }, [timelineDuration]);

  const selectSegment = useCallback((seg: PlaybackSegment) => {
    const url = ensurePlaybackMp4Format(seg.url);
    setPlayingSegment(seg);
    setPlaybackUrl(url);
    setCurrentTime(0);
    setMediaDuration(0);
  }, []);

  function isHlsManifestUrl(url: string): boolean {
    return /\.m3u8(\?|#|$)/i.test(url.trim());
  }

  function normalizeHlsManifestUrl(url: string): string {
    const trimmed = url.trim();
    if (/\.m3u8(\?|#|$)/i.test(trimmed)) return trimmed;
    return `${trimmed.replace(/\/+$/, "")}/index.m3u8`;
  }

  const fetchPlaybackInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await getClientSession();
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const token = session?.token;

      const missionRes = await axios.get(
        `${API_URL}/missions/management/${id}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const missionData = missionRes.data as Mission;
      setMission(missionData);

      if (!missionData.drone_sn) {
        const droneRes = await axios.get(
          `${API_URL}/drones/${missionData.drone_id}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        missionData.drone_sn = droneRes.data.serial_number;
      }

      const playbackRes = await axios.post(
        `${API_URL}/missions/management/${id}/playback/`,
        { drone_sn: missionData.drone_sn },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const normalized = normalizePlaybackResponse(playbackRes.data);

      if (normalized.length > 0) {
        setSegments(normalized);
        setPlaybackUrl(null);
        setPlayingSegment(null);
      } else {
        setSegments([]);
        setPlaybackUrl(null);
        setPlayingSegment(null);
        setError("Aucun enregistrement playback disponible pour cette mission.");
      }
    } catch (err: any) {
      console.error("Error fetching playback info:", err);
      setError(
        err.response?.data?.error ||
          "Erreur lors de la récupération du playback vidéo.",
      );
      toast.error("Échec du chargement du playback");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPlaybackInfo();
    }
  }, [id]);

  useEffect(() => {
    let hls: any = null;
    const video = videoRef.current;
    if (!playbackUrl || !video) {
      if (video && !playbackUrl) {
        video.removeAttribute("src");
        video.load();
      }
      return;
    }

    if (!isHlsManifestUrl(playbackUrl)) {
      video.src = playbackUrl;
      video.preload = "auto";
      video.load();
      return;
    }

    const hlsSourceUrl = normalizeHlsManifestUrl(playbackUrl);
    // @ts-ignore
    const hasHlsLib = typeof Hls !== "undefined";
    const hasNativeHls = video.canPlayType("application/vnd.apple.mpegurl");

    if (!hasHlsLib && !hasNativeHls && !hlsLoaded) return;

    // @ts-ignore
    if (hasHlsLib && Hls.isSupported()) {
      // @ts-ignore
      hls = new Hls({
        enableWorker: true,
      });
      hls.loadSource(hlsSourceUrl);
      hls.attachMedia(video);
      hls.on((window as any).Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      });
    } else if (hasNativeHls) {
      video.src = hlsSourceUrl;
      video.addEventListener("loadedmetadata", () => {
        video.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      });
    }

    return () => {
      if (hls) hls.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [playbackUrl, hlsLoaded]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncDuration = () => {
      const d = video.duration;
      if (Number.isFinite(d) && d > 0) {
        setMediaDuration(d);
      }
    };

    const refreshSeekSliderMax = () => {
      const tMax = timelineDurationRef.current;
      if (tMax <= 0) return;
      setSeekSliderMax(computeSeekSliderMax(video, tMax));
    };

    const onTimeUpdate = () => {
      if (scrubbingRef.current) return;
      setCurrentTime(video.currentTime);
    };
    const onDurationChange = () => {
      syncDuration();
      refreshSeekSliderMax();
    };
    const onLoadedMetadata = () => {
      syncDuration();
      refreshSeekSliderMax();
    };
    const onProgress = () => refreshSeekSliderMax();
    const onSeeked = () => {
      refreshSeekSliderMax();
      if (!scrubbingRef.current) {
        setCurrentTime(video.currentTime);
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("progress", onProgress);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    syncDuration();
    refreshSeekSliderMax();

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [playbackUrl]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
    }
  };

  const skip = (seconds: number) => {
    const v = videoRef.current;
    if (!v) return;
    const tMax = timelineDurationRef.current;
    const target = v.currentTime + seconds;
    const clamped =
      tMax > 0 ? clampSeekTarget(v, target, tMax) : Math.max(0, target);
    v.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const commitSeekFromInput = useCallback(() => {
    const input = seekInputRef.current;
    const video = videoRef.current;
    if (!input || !video || !canSeek) return;
    const raw = parseFloat(input.value);
    if (Number.isNaN(raw)) return;
    const t = clampSeekTarget(video, raw, timelineDurationRef.current);
    video.currentTime = t;
    setCurrentTime(t);
  }, [canSeek]);

  const handleSeekRangeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = parseFloat(e.target.value);
    if (Number.isNaN(raw)) return;
    setCurrentTime(raw);
    if (!scrubbingRef.current && videoRef.current) {
      const v = videoRef.current;
      const t = clampSeekTarget(v, raw, timelineDurationRef.current);
      v.currentTime = t;
      setCurrentTime(v.currentTime);
    }
  };

  const endScrubbing = useCallback(() => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    commitSeekFromInput();
    const v = videoRef.current;
    if (v && wasPlayingBeforeScrubRef.current) {
      v.play().catch(() => setIsPlaying(false));
    }
    wasPlayingBeforeScrubRef.current = false;
  }, [commitSeekFromInput]);

  const handleSeekPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLInputElement>) => {
      scrubbingRef.current = true;
      const v = videoRef.current;
      if (v && !v.paused) {
        wasPlayingBeforeScrubRef.current = true;
        v.pause();
      } else {
        wasPlayingBeforeScrubRef.current = false;
      }
      const pid = e.pointerId;
      const onUp = (ev: globalThis.PointerEvent) => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        endScrubbing();
      };
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [endScrubbing],
  );

  const handleRateChange = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0)
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const bumpControls = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 4000);
  };

  const sliderMax = Math.max(
    0.1,
    seekSliderMax > 0 ? seekSliderMax : timelineDuration > 0 ? timelineDuration : 1,
  );
  const safeSliderValue = Number.isFinite(currentTime)
    ? Math.min(Math.max(0, currentTime), sliderMax)
    : 0;

  return (
    <div className="flex flex-col min-h-dvh bg-slate-100 text-slate-900 overflow-hidden">
      <Script
        src="https://cdn.jsdelivr.net/npm/hls.js@latest"
        onLoad={() => setHlsLoaded(true)}
      />

      <header className="shrink-0 flex flex-col gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4 border-b border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-slate-700 hover:bg-slate-100 shrink-0 h-9 w-9 sm:h-10 sm:w-10"
              aria-label="Page précédente"
            >
              <Icon icon="solar:arrow-left-bold" className="text-xl sm:text-2xl" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold truncate leading-tight text-slate-900">
                {mission?.name || "Playback"}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-600 truncate mt-0.5">
                {mission?.drone_name && (
                  <span className="text-slate-800">{mission.drone_name}</span>
                )}
                {mission?.drone_name && mission?.pilot_name && " · "}
                {mission?.pilot_name && <>Pilote : {mission.pilot_name}</>}
                {!mission?.drone_name && !mission?.pilot_name && (
                  <>Mission #{id}</>
                )}
              </p>
            </div>
          </div>
          <Button variant="default" size="sm" asChild className="w-full sm:w-auto shrink-0 gap-2 font-semibold shadow-sm">
            <Link href="/dashboard/missions">
              <Icon icon="solar:list-bold" className="text-lg" />
              Retour aux missions
            </Link>
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Mobile-first : liste en premier (choix du segment), lecteur en dessous */}
        {!loading && !error && segments.length > 0 && (
          <aside className="order-first lg:order-last w-full lg:w-[min(100%,20rem)] shrink-0 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-l border-slate-200 shadow-sm lg:shadow-none flex flex-col max-h-[32vh] sm:max-h-[38vh] lg:max-h-none lg:max-h-full">
            <div className="px-3 py-2.5 sm:p-4 border-b border-slate-200 shrink-0 bg-slate-50/80">
              <h2 className="text-sm font-bold text-slate-900">Enregistrements</h2>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                {segments.length} segment{segments.length > 1 ? "s" : ""} — appuyez
                pour lire
              </p>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-2 sm:p-3 flex flex-col gap-1.5 min-h-0 bg-slate-50/50">
              {segments.map((seg, index) => {
                const active = playingSegment?.url === seg.url;
                return (
                  <button
                    key={`${seg.url}-${index}`}
                    type="button"
                    onClick={() => selectSegment(seg)}
                    className={`flex items-stretch gap-2.5 p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all border text-left touch-manipulation
                      ${
                        active
                          ? "bg-primary/10 border-primary/50 ring-1 ring-primary/20 shadow-sm"
                          : "bg-white border-slate-200 active:bg-slate-100 hover:border-slate-300"
                      }`}
                  >
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-md flex items-center justify-center
                        ${active ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}
                    >
                      <Icon
                        icon={
                          active
                            ? "solar:play-circle-bold"
                            : "solar:video-frame-play-vertical-bold"
                        }
                        className="text-xl sm:text-2xl"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <span className="font-semibold text-xs sm:text-sm text-slate-900">
                        Segment {index + 1}
                        {active && (
                          <span className="ml-1.5 text-[10px] uppercase text-primary font-bold">
                            • Lecture
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-600 line-clamp-2">
                        {formatSegmentStart(seg.start)}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Icon icon="solar:clock-circle-bold" className="text-sm" />
                        {formatSegmentDuration(seg.duration)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        <div className="order-2 lg:order-first flex-1 flex flex-col min-h-0 min-h-[42dvh] lg:min-h-0 p-2 sm:p-4 lg:p-6">
          <div
            ref={containerRef}
            className="relative flex-1 w-full min-h-[200px] lg:min-h-0 flex items-center justify-center bg-slate-900 rounded-lg sm:rounded-xl border border-slate-200 shadow-md overflow-hidden touch-manipulation"
            onPointerDown={playbackUrl ? bumpControls : undefined}
            onPointerMove={playbackUrl ? bumpControls : undefined}
          >
            {loading && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm p-4">
                <Spinner className="w-12 h-12 sm:w-16 sm:h-16 text-primary" />
                <p className="text-slate-700 mt-4 text-sm sm:text-base text-center font-medium">
                  Chargement…
                </p>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/98 backdrop-blur-sm text-center p-4 sm:p-8">
                <Icon
                  icon="solar:danger-triangle-bold"
                  className="text-5xl sm:text-7xl text-amber-500 mb-4"
                />
                <h2 className="text-lg sm:text-2xl font-bold mb-2 text-slate-900">
                  Lecture impossible
                </h2>
                <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
                  {error}
                </p>
                <Button variant="default" size="sm" onClick={fetchPlaybackInfo}>
                  <Icon icon="solar:refresh-bold" className="mr-2" />
                  Réessayer
                </Button>
              </div>
            )}

            {!loading && !error && segments.length > 0 && !playbackUrl && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-100/95 backdrop-blur-sm p-4 text-center border border-slate-200/80 m-2 rounded-lg">
                <Icon
                  icon="solar:video-library-bold"
                  className="text-5xl text-primary mb-3"
                />
                <p className="text-slate-800 text-sm sm:text-base font-medium px-2">
                  Choisissez un segment dans la liste
                </p>
                <p className="text-slate-600 text-xs mt-2 max-w-xs">
                  La lecture utilise le format MP4 pour une barre de progression
                  plus fiable.
                </p>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="mt-5 gap-2"
                  onClick={() => selectSegment(segments[0])}
                >
                  <Icon icon="solar:play-bold" />
                  Lire le premier
                </Button>
              </div>
            )}

            <video
              ref={videoRef}
              className="w-full h-full max-h-[70dvh] lg:max-h-full object-contain bg-black"
              playsInline
              controls={false}
              onClick={() => {
                bumpControls();
                togglePlay();
              }}
            />

            {/* Barre de contrôle : toujours cliquable (pas seulement quand le voile est visible) */}
            {playbackUrl && (
              <div className="absolute inset-x-0 bottom-0 z-30 pointer-events-none flex flex-col justify-end">
                <div
                  className={`pointer-events-auto transition-all duration-300 ease-out ${
                    showControls
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-90"
                  }`}
                >
                  <div className="bg-gradient-to-t from-white via-white/95 to-transparent pt-8 sm:pt-10 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-2 sm:px-4 border-t border-slate-200/90 shadow-[0_-4px_24px_rgba(15,23,42,0.08)]">
                    {timelineDuration <= 0 && (
                      <p className="text-[10px] sm:text-xs text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2 py-1.5 mb-2">
                        Durée indisponible pour ce flux — saut ±10 s disponible.
                      </p>
                    )}
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <span className="text-slate-800 text-[11px] sm:text-sm font-mono w-10 sm:w-12 shrink-0 tabular-nums font-medium">
                        {formatTime(currentTime)}
                      </span>
                      <input
                        ref={seekInputRef}
                        type="range"
                        min={0}
                        max={sliderMax}
                        step={0.25}
                        disabled={!canSeek}
                        value={safeSliderValue}
                        onChange={handleSeekRangeChange}
                        onPointerDown={handleSeekPointerDown}
                        onPointerUp={endScrubbing}
                        onPointerCancel={endScrubbing}
                        aria-label="Position dans la vidéo"
                        className={cn(
                          "flex-1 min-w-0 h-2 w-full appearance-none rounded-full bg-slate-200 accent-primary cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                          "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:border-0",
                          "[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-0",
                        )}
                      />
                      <span className="text-slate-800 text-[11px] sm:text-sm font-mono w-10 sm:w-12 shrink-0 text-right tabular-nums font-medium">
                        {timelineDuration > 0
                          ? formatTime(timelineDuration)
                          : "—"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1 sm:gap-2 pb-2 sm:pb-3 flex-wrap">
                      <div className="flex items-center gap-0.5 sm:gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-slate-700 hover:bg-slate-200/80 h-10 w-10 sm:h-11 sm:w-11 shrink-0"
                          onClick={() => skip(-10)}
                          aria-label="Reculer 10 secondes"
                        >
                          <Icon
                            icon="solar:rewind-10-seconds-back-bold"
                            className="text-2xl sm:text-3xl"
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-slate-800 hover:bg-slate-200 h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-white border border-slate-200 shadow-sm shrink-0"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Pause" : "Lecture"}
                        >
                          <Icon
                            icon={
                              isPlaying ? "solar:pause-bold" : "solar:play-bold"
                            }
                            className="text-3xl sm:text-4xl"
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-slate-700 hover:bg-slate-200/80 h-10 w-10 sm:h-11 sm:w-11 shrink-0"
                          onClick={() => skip(10)}
                          aria-label="Avancer 10 secondes"
                        >
                          <Icon
                            icon="solar:rewind-10-seconds-forward-bold"
                            className="text-2xl sm:text-3xl"
                          />
                        </Button>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
                        <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 shrink-0">
                          {[0.5, 1, 1.5, 2].map((rate) => (
                            <button
                              key={rate}
                              type="button"
                              onClick={() => handleRateChange(rate)}
                              className={`px-1.5 sm:px-3 py-1 text-[10px] sm:text-xs font-semibold rounded-md touch-manipulation ${
                                playbackRate === rate
                                  ? "bg-primary text-white shadow-sm"
                                  : "text-slate-600 hover:bg-slate-200/80"
                              }`}
                            >
                              {rate === 1 ? "1×" : `${rate}×`}
                            </button>
                          ))}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-slate-700 hover:bg-slate-200/80 h-10 w-10 sm:h-12 sm:w-12 shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFullscreen();
                          }}
                          aria-label={
                            isFullscreen
                              ? "Quitter le plein écran"
                              : "Plein écran"
                          }
                        >
                          <Icon
                            icon={
                              isFullscreen
                                ? "solar:minimize-square-3-bold"
                                : "solar:maximize-square-3-bold"
                            }
                            className="text-2xl sm:text-3xl"
                          />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
