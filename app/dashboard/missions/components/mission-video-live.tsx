"use client";

import { useEffect, useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Icon } from "@iconify/react";
import { getClientSession } from "@/lib/actions/user";
import { Mission, useMissionsStore } from "@/lib/Stores/missions-store";
import { Spinner } from "@/components/ui/loader";
import { Button } from "@/components/ui/button";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";
import Script from "next/script";
import dynamic from "next/dynamic";

// Module FaceAI de reconnaissance faciale
import { faceAI } from "@/lib/face-ai";

const LiveMap = dynamic(() => import("./live-map"), {
  ssr: false,
});

/** Manifeste HLS (lecture via hls.js / Safari). Tout autre lien = page lecteur (ex. WebRTC dans le navigateur). */
function isHlsManifestUrl(url: string): boolean {
  return /\.m3u8(\?|#|$)/i.test(url.trim());
}

/** Si l’URL HLS pointe sur un dossier sans fichier manifeste. */
function normalizeHlsManifestUrl(url: string): string {
  const trimmed = url.trim();
  if (/\.m3u8(\?|#|$)/i.test(trimmed)) return trimmed;
  return `${trimmed.replace(/\/+$/, "")}/index.m3u8`;
}

interface MissionVideoLiveProps {
  mission: Mission | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MissionVideoLive({
  mission,
  open,
  onOpenChange,
}: MissionVideoLiveProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullMission, setFullMission] = useState<Mission | null>(null);

  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();
  const [hlsLoaded, setHlsLoaded] = useState(false);
  const [tfjsLoaded, setTfjsLoaded] = useState(false);
  const [converterLoaded, setConverterLoaded] = useState(false);
  const [backendLoaded, setBackendLoaded] = useState(false);
  const [aiModelsLoaded, setAiModelsLoaded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize FaceAI
  useEffect(() => {
    if (tfjsLoaded && converterLoaded && backendLoaded && aiModelsLoaded) {
      faceAI.init().catch(console.error);
    }
  }, [tfjsLoaded, converterLoaded, backendLoaded, aiModelsLoaded]);

  const hlsVideoPlayback = Boolean(streamUrl && isHlsManifestUrl(streamUrl));

  // Face processing loop (uniquement sur balise <video> + flux lisible en canvas — pas sur iframe WebRTC)
  useEffect(() => {
    if (!open || !hlsVideoPlayback) return;

    let animationFrameId: number;
    let lastBackendSync = 0;
    const SYNC_INTERVAL = 2000;

    const processFaces = async () => {
      if (!videoRef.current || !canvasRef.current || !open) {
        animationFrameId = requestAnimationFrame(processFaces);
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      if (!ctx || video.paused || video.ended || video.readyState < 2) {
        animationFrameId = requestAnimationFrame(processFaces);
        return;
      }

      if (
        canvas.width !== video.clientWidth ||
        canvas.height !== video.clientHeight
      ) {
        canvas.width = video.clientWidth;
        canvas.height = video.clientHeight;
      }

      try {
        const results = await faceAI.processFrame(video);
        faceAI.draw(ctx, results, canvas.width, canvas.height);

        if (results.faces.length > 0 || results.landmarks.length > 0) {
          const now = Date.now();
          if (now - lastBackendSync > SYNC_INTERVAL) {
            lastBackendSync = now;
            sendFaceDataToBackend(results.faces, results.landmarks);
          }
        }
      } catch (err) {
        console.error("Error during face processing:", err);
      }

      animationFrameId = requestAnimationFrame(processFaces);
    };

    const sendFaceDataToBackend = async (faces: any[], landmarks: any[]) => {
      if (!mission?.id) return;

      try {
        const session = await getClientSession();
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        const payload = {
          mission_id: mission.id,
          drone_id: fullMission?.drone_id,
          timestamp: new Date().toISOString(),
          detections: faces.map((f) => ({
            box: f.box,
            score: f.score,
          })),
          landmarks: landmarks.map((l) => ({
            keypoints: l.keypoints,
            box: l.box,
          })),
        };

        await fetch(
          `${API_URL}/missions/management/${mission.id}/face_recognition_data/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.token}`,
            },
            body: JSON.stringify(payload),
          },
        );
      } catch (err) {
        console.debug("Telemetry sync failed:", err);
      }
    };

    animationFrameId = requestAnimationFrame(processFaces);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [open, hlsVideoPlayback, mission?.id, fullMission?.drone_id]);

  useEffect(() => {
    if (open && mission?.id) {
      const fetchMissionDetails = async () => {
        setLoading(true);
        setError(null);
        setStreamUrl(null); // Reset stream URL

        try {
          const session = await getClientSession();
          const API_URL = process.env.NEXT_PUBLIC_API_URL;
          const response = await fetch(
            `${API_URL}/missions/management/${mission.id}/`,
            {
              headers: {
                Authorization: `Bearer ${session?.token}`,
              },
            },
          );

          if (response.ok) {
            const data: Mission = await response.json();
            setFullMission(data);
            console.log("Mission details fetched for video:", data); // Debug link

            if (data.media_link) {
              setStreamUrl(data.media_link);
            } else {
              setError("Aucun lien vidéo disponible pour cette mission.");
            }
          } else {
            setError("Impossible de charger les détails de la mission.");
          }
        } catch (err) {
          console.error("Error fetching mission details for video:", err);
          setError("Erreur lors de la récupération du flux vidéo.");
        } finally {
          setLoading(false);
        }
      };

      fetchMissionDetails();
    } else if (!open) {
      // Cleanup when closed
      setStreamUrl(null);
      setFullMission(null);
      setError(null);
    }
  }, [open, mission?.id]);

  useEffect(() => {
    let hls: any = null;
    const video = videoRef.current;
    if (!streamUrl || !video) {
      return () => {};
    }

    // WebRTC / page lecteur : pas de lecture dans <video>, géré par iframe dans le JSX
    if (!isHlsManifestUrl(streamUrl)) {
      video.removeAttribute("src");
      video.load();
      return () => {};
    }

    const hlsSourceUrl = normalizeHlsManifestUrl(streamUrl);

    // @ts-ignore
    const hasHlsLib = typeof Hls !== "undefined";
    const hasNativeHls = !!video.canPlayType("application/vnd.apple.mpegurl");
    if (!hasHlsLib && !hasNativeHls && !hlsLoaded) {
      return () => {};
    }

    // @ts-ignore
    if (hasHlsLib && Hls.isSupported()) {
      console.log("HLS.js:", hlsSourceUrl);
      // @ts-ignore
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
      });
      hls.loadSource(hlsSourceUrl);
      hls.attachMedia(video);
      hls.on(
        // @ts-ignore
        (window as any).Hls.Events.MANIFEST_PARSED,
        function () {
          video.play().catch((e) => console.log("HLS Auto-play blocked", e));
        },
      );

      hls.on(
        (window as any).Hls.Events.ERROR,
        function (_event: unknown, data: { fatal?: boolean; type?: string }) {
          if (data.fatal) {
            switch (data.type) {
              case (window as any).Hls.ErrorTypes.NETWORK_ERROR:
                console.error("HLS network error, recover");
                hls.startLoad();
                break;
              case (window as any).Hls.ErrorTypes.MEDIA_ERROR:
                console.error("HLS media error, recover");
                hls.recoverMediaError();
                break;
              default:
                console.error("HLS fatal, destroy");
                hls.destroy();
                break;
            }
          }
        },
      );
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      console.log("HLS natif (Safari):", hlsSourceUrl);
      video.src = hlsSourceUrl;
      const onMeta = () => {
        video.play().catch((e) => console.log("Native Auto-play blocked", e));
      };
      video.addEventListener("loadedmetadata", onMeta);
      return () => {
        video.removeEventListener("loadedmetadata", onMeta);
        video.removeAttribute("src");
        video.load();
      };
    } else {
      console.log("Vidéo directe:", hlsSourceUrl);
      video.src = hlsSourceUrl;
      video.load();
      video.play().catch((e) => console.log("Auto-play blocked", e));
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
      video.removeAttribute("src");
      video.load();
    };
  }, [streamUrl, hlsLoaded]);

  const handleRetry = () => {
    // Simple retry mechanism just by forcing re-execution of the effect logic
    // In a real scenario, you might want to call fetchMissionDetails directly
    if (mission) {
      // Toggle closing/opening to re-trigger effect is a naive way,
      // better to extract fetch logic but keeping it simple for now.
      onOpenChange(false);
      setTimeout(() => onOpenChange(true), 100);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Script
        src="https://cdn.jsdelivr.net/npm/hls.js@latest"
        onLoad={() => {
          console.log("HLS.js loaded from CDN");
          setHlsLoaded(true);
        }}
      />
      {/* TensorFlow.js Individual Packages from CDN to avoid Build Errors */}
      <Script
        src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-core@4.22.0/dist/tf-core.min.js"
        strategy="afterInteractive"
        onLoad={() => setTfjsLoaded(true)}
      />
      {tfjsLoaded && (
        <>
          <Script
            src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-converter@4.22.0/dist/tf-converter.min.js"
            strategy="afterInteractive"
            onLoad={() => setConverterLoaded(true)}
          />
          <Script
            src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-webgl@4.22.0/dist/tf-backend-webgl.min.js"
            strategy="afterInteractive"
            onLoad={() => setBackendLoaded(true)}
          />
        </>
      )}
      {converterLoaded && backendLoaded && (
        <>
          <Script
            src="https://cdn.jsdelivr.net/npm/@tensorflow-models/face-detection@1.0.2/dist/face-detection.min.js"
            strategy="afterInteractive"
            onLoad={() => console.log("Detection loaded")}
          />
          <Script
            src="https://cdn.jsdelivr.net/npm/@tensorflow-models/face-landmarks-detection@1.0.2/dist/face-landmarks-detection.min.js"
            strategy="afterInteractive"
            onLoad={() => setAiModelsLoaded(true)}
          />
        </>
      )}
      <DialogContent className="sm:max-w-4xl bg-background ">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-white">
              <Icon
                icon="solar:videocamera-record-bold"
                className="text-2xl text-red-500 animate-pulse"
              />
              <span className="text-black dark:text-white"> Flux Vidéo - </span>
              <span className="text-primary font-bold">{mission?.name}</span>
            </DialogTitle>
            {fullMission?.status && (
              <span
                className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                  fullMission.status === "in_progress"
                    ? "bg-red-500/20 text-red-500"
                    : "bg-slate-700 text-slate-300"
                }`}
              >
                {fullMission.status === "in_progress"
                  ? "LIVE"
                  : fullMission.status}
              </span>
            )}
          </div>
          <DialogDescription className="text-slate-400">
            <span> Surveillance drone en direct depuis </span>
            <span className="text-primary">
              {fullMission?.drone_name || "le drone assigné"}.
            </span>
          </DialogDescription>
        </DialogHeader>

        <div
          ref={containerRef}
          className="aspect-video bg-primary/20 rounded-sm relative overflow-hidden group flex items-center justify-center border"
        >
          {loading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/10">
              <Spinner className="w-10 h-10 text-primary mb-2" />
              <p className="text-white/70 animate-pulse">
                Connexion au flux vidéo...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-neutral-900 text-center p-6">
              <Icon
                icon="solar:danger-triangle-bold"
                className="text-5xl text-yellow-500 mb-4"
              />
              <p className="text-white mb-2 font-medium">{error}</p>
              <p className="text-slate-400 text-sm mb-6">
                Le flux n&apos;est peut-être pas encore actif ou le lien est
                manquant.
              </p>
              <Button
                variant="outline"
                onClick={handleRetry}
                className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800"
              >
                Réessayer
              </Button>
            </div>
          )}

          {!loading && !error && streamUrl && (
            <>
              {isHlsManifestUrl(streamUrl) ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    crossOrigin="anonymous"
                    className="w-full h-full object-contain"
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 z-10 pointer-events-none"
                  />
                </div>
              ) : (
                <iframe
                  key={streamUrl}
                  src={streamUrl}
                  title="Flux vidéo live (WebRTC)"
                  className="absolute inset-0 z-0 h-full w-full min-h-[220px] border-0 bg-black"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media; display-capture; microphone; camera"
                  allowFullScreen
                />
              )}
            </>
          )}

          {/* Overlay Details (Only show if video is potentially playing) */}
          {!loading && !error && (
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-mono flex items-center gap-2">
                <Icon
                  icon="material-symbols-light:drone-2-sharp"
                  className="text-white text-3xl"
                />
                {fullMission?.drone_name}
              </div>
              <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-mono flex items-center gap-2">
                <Icon icon="solar:user-id-bold" className="text-emerald-400" />
                {fullMission?.pilot_name}
              </div>
              <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-mono flex items-center gap-2">
                <Icon icon="solar:map-point-bold" className="text-rose-400" />
                {fullMission?.zone_name}
              </div>
            </div>
          )}

          {/* Carte map en temps réel */}
          {!loading && !error && fullMission && (
            <div
              className={`absolute z-20 transition-all duration-500 ease-in-out pointer-events-auto bottom-2 left-2
                ${
                  isFullscreen
                    ? " w-72 h-44 opacity-90 hover:opacity-100 scale-100"
                    : " w-44 h-28 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                }`}
            >
              <LiveMap
                missionId={fullMission.id}
                droneId={fullMission.drone_id}
                zoneId={fullMission.zone_id}
                className="w-full h-full shadow-2xl border-white/10"
              />
            </div>
          )}

          {/* {!loading && !error && streamUrl && ( */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className={`absolute z-30 text-white bg-primary/40 hover:bg-primary/60 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 ${isFullscreen ? "bottom-4 right-4 " : "bottom-2 right-2"}`}
            title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
          >
            <Icon
              icon={
                isFullscreen
                  ? "solar:minimize-square-3-bold"
                  : "solar:maximize-square-3-bold"
              }
              className="text-2xl"
            />
          </Button>
          {/* )} */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
