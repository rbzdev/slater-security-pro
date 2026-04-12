"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { getClientSession } from "@/lib/actions/user";
import { Mission, useMissionsStore } from "@/lib/Stores/missions-store";
import { Spinner } from "@/components/ui/loader";
import { Button } from "@/components/ui/button";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";
import { Slider } from "@/components/ui/slider";
import Script from "next/script";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";

export default function MissionPlaybackPage() {
  const { id } = useParams();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [allPlaybacks, setAllPlaybacks] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mission, setMission] = useState<Mission | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();
  const [hlsLoaded, setHlsLoaded] = useState(false);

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

      // 1. Fetch Mission details to get drone_sn if needed
      const missionRes = await axios.get(
        `${API_URL}/missions/management/${id}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const missionData = missionRes.data as Mission;
      setMission(missionData);

      const drone_sn = missionData.drone_sn;

      if (!drone_sn) {
        const droneRes = await axios.get(
          `${API_URL}/drones/${missionData.drone_id}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        missionData.drone_sn = droneRes.data.serial_number;
      }

      // DEBUG
      // console.log("Mission data: ", missionData);
      // console.log("Auth token: ", token);

      const playbackRes = await axios.post(
        `${API_URL}/missions/management/${id}/playback/`,
        {
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            drone_sn: missionData.drone_sn,
          }),
        },
      );

      // DEBUG
      console.log("Playback response:", playbackRes);

      if (
        playbackRes.data.playbacks &&
        Array.isArray(playbackRes.data.playbacks) &&
        playbackRes.data.playbacks.length > 0
      ) {
        setAllPlaybacks(playbackRes.data.playbacks);
        setPlaybackUrl(playbackRes.data.playbacks[0]);
      } else {
        setError("Aucun lien de playback reçu pour cette mission.");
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
    if (!playbackUrl || !video) return;

    if (!isHlsManifestUrl(playbackUrl)) {
      video.src = playbackUrl;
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

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("durationchange", handleDurationChange);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("durationchange", handleDurationChange);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
    }
  };

  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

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

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-white overflow-hidden">
      <Script
        src="https://cdn.jsdelivr.net/npm/hls.js@latest"
        onLoad={() => setHlsLoaded(true)}
      />

      {/* Top Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="text-white hover:bg-white/10"
          >
            <Icon icon="solar:arrow-left-bold" className="text-2xl" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">
              Playback: {mission?.name || "..."}
            </h1>
            <p className="text-xs text-slate-400">
              ID: {id} • Status: {mission?.status}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Link href="/dashboard/missions">
              <Icon icon="solar:list-bold" className="mr-2" />
              Retour aux missions
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Content (Player Area) */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative flex items-center justify-center p-4 sm:p-8">
          <div
            ref={containerRef}
            className="relative w-full max-w-6xl aspect-video bg-black rounded-xl shadow-2xl overflow-hidden group border border-white/5"
            onMouseMove={handleMouseMove}
          >
            {loading && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80">
                <Spinner className="w-16 h-16 text-primary" />
                <p className="text-white mt-6 text-lg animate-pulse">
                  Chargement de l&apos;enregistrement...
                </p>
                <p className="text-slate-500 text-sm mt-2">
                  Récupération des données sécurisées
                </p>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-neutral-900/90 text-center p-8">
                <Icon
                  icon="solar:danger-triangle-bold"
                  className="text-7xl text-yellow-500 mb-6"
                />
                <h2 className="text-2xl font-bold mb-2">
                  Impossible de lire la vidéo
                </h2>
                <p className="text-slate-300 max-w-md mx-auto mb-8">{error}</p>
                <Button
                  variant="default"
                  size="sm"
                  onClick={fetchPlaybackInfo}
                  className=""
                >
                  <Icon icon="solar:refresh-bold" className="" />
                  Réessayer
                </Button>
              </div>
            )}

            <video
              ref={videoRef}
              className="w-full h-full"
              playsInline
              crossOrigin="anonymous"
              onClick={togglePlay}
            />

            {/* Controls Overlay */}
            <div
              className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-transparent to-transparent transition-opacity duration-300 ${showControls ? "opacity-100" : "opacity-0"}`}
            >
              {/* Mission Info Overlay */}
              <div className="absolute top-6 left-6 flex flex-col gap-1 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                <span className="text-primary font-bold uppercase tracking-wider text-xs">
                  Informations Mission
                </span>
                <div className="flex items-center gap-2 text-white">
                  <Icon
                    icon="solar:videocamera-playback-bold"
                    className="text-xl text-indigo-400"
                  />
                  <span className="text-xl font-bold">
                    {mission?.drone_name}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 text-sm">
                  <Icon icon="solar:calendar-bold" />
                  <span>
                    {mission?.scheduled_at
                      ? new Date(mission.scheduled_at).toLocaleString()
                      : "Date inconnue"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 text-sm">
                  <Icon icon="solar:user-id-bold" />
                  <span>Pilote: {mission?.pilot_name}</span>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="p-6 sm:p-8 space-y-6">
                {/* Progress Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-white text-sm font-mono min-w-[50px]">
                    {formatTime(currentTime)}
                  </span>
                  <Slider
                    value={[currentTime]}
                    max={duration || 100}
                    step={0.1}
                    onValueChange={handleSeek}
                    className="flex-1 cursor-pointer"
                  />
                  <span className="text-white text-sm font-mono min-w-[50px] text-right">
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/10 hover:scale-110 transition-all"
                      onClick={() => skip(-10)}
                    >
                      <Icon
                        icon="solar:rewind-10-seconds-back-bold"
                        className="text-3xl"
                      />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/10 w-16 h-16 rounded-full bg-white/5 border border-white/10 hover:scale-105 transition-all"
                      onClick={togglePlay}
                    >
                      <Icon
                        icon={
                          isPlaying ? "solar:pause-bold" : "solar:play-bold"
                        }
                        className="text-4xl"
                      />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/10 hover:scale-110 transition-all"
                      onClick={() => skip(10)}
                    >
                      <Icon
                        icon="solar:rewind-10-seconds-forward-bold"
                        className="text-3xl"
                      />
                    </Button>

                    {/* Playback Rate */}
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1 ml-4 self-center">
                      {[0.5, 1, 1.5, 2].map((rate) => (
                        <button
                          key={rate}
                          onClick={() => handleRateChange(rate)}
                          className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${playbackRate === rate ? "bg-primary text-white shadow-lg" : "text-slate-400 hover:text-white"}`}
                        >
                          {rate === 1 ? "Normal" : `${rate}x`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white hover:bg-white/10 h-12 w-12"
                      onClick={toggleFullscreen}
                    >
                      <Icon
                        icon={
                          isFullscreen
                            ? "solar:minimize-square-3-bold"
                            : "solar:maximize-square-3-bold"
                        }
                        className="text-3xl"
                      />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar for multiple playbacks */}
        {allPlaybacks.length > 1 && (
          <div className="w-80 bg-black/40 backdrop-blur-md border-l border-white/10 p-6 flex flex-col gap-6 overflow-y-auto">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold">Sessions enregistrées</h2>
              <p className="text-sm text-slate-400">
                {allPlaybacks.length} séquences trouvées
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {allPlaybacks.map((url, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setPlaybackUrl(url);
                    setCurrentTime(0);
                  }}
                  className={`flex items-start gap-4 p-4 rounded-xl transition-all border text-left
                    ${
                      playbackUrl === url
                        ? "bg-primary/20 border-primary text-white"
                        : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/20"
                    }`}
                >
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0
                      ${playbackUrl === url ? "bg-primary text-white" : "bg-white/10 text-slate-500"}`}
                  >
                    <Icon
                      icon={
                        playbackUrl === url
                          ? "solar:play-circle-bold"
                          : "solar:video-library-bold"
                      }
                      className="text-2xl"
                    />
                  </div>
                  <div className="flex flex-col gap-1 overflow-hidden">
                    <span className="font-bold text-sm truncate">
                      Séquence #{index + 1}
                    </span>
                    <span className="text-xs opacity-60 truncate">
                      {url.split("/").pop()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
