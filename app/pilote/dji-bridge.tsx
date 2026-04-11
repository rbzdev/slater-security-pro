"use client";

import * as React from "react";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

// --- Configuration Constants (from ProfileView.vue) ---
const CONFIG = {
  APP_ID: 173121,
  APP_KEY: "c526f7d308c0cac6cac658ad8bcaff1",
  LICENSE:
    "G3qy/luVmt1T4bJRH2QLcLzjUWIU9xo+3N3Li3v3gtMsvMETHb+C8ktE8xaFWtQP7jXUXDykHEBfxnaHOiPHjK8jCK5B36L+Ks/ZL5CYyisrvqSnZNtlMiqRDRT+DWQosFeqBZZK0RG70i6+5egdQckWlKUhDXssoWlolLCpyS0=",
  UUID: "b1a4c5e2-2f4e-4d3a-9f7e-123456789abc",
  MQTT_URL: "wss://b8d33103.ala.eu-central-1.emqxsl.com:8084/mqtt",
  MQTT_USER: "dunia",
  MQTT_PASS: "dunia@password",
  PLATFORM: {
    name: "Slater Security",
    workspace: "Espace de travail Slater Security",
    desc: "Plateforme de sécurité pour la gestion des drones",
  },
  //   RTMP_URL: "rtmp://192.168.1.207:1935/drone?user=pilote1&pass=passwordPilote1",
};

// --- Types ---
declare global {
  interface Window {
    djiBridge: any;
    maFonctionDeRappelLive: (resp: string) => void;
    reg_calback: (resp: any) => void;
  }
}

type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

// interface Telemetry {
//   battery: number;
//   satellites: number;
//   altitude: number;
//   speed: number;
//   sn_rc: string | null;
//   sn_drone: string | null;
//   isStreaming: boolean;
//   mqttConnected: boolean;
// }

export function DJIBridge({ rtmpUrl }: { rtmpUrl: string }) {
  const [status, setStatus] = React.useState<ConnectionStatus>("disconnected");
  const [isExpanded, setIsExpanded] = React.useState(false);
  //   const [telemetry, setTelemetry] = React.useState<Telemetry>({
  //     battery: 0,
  //     satellites: 0,
  //     altitude: 0,
  //     speed: 0,
  //     sn_rc: null,
  //     sn_drone: null,
  //     isStreaming: false,
  //   });

  // DEBUG
  console.log("RTMP url rereceived from serverr : ", rtmpUrl);

  // Helper to parse DJI Bridge responses
  const parseBridgeRes = (resStr: string) => {
    try {
      const res = JSON.parse(resStr);
      return { success: res.code === 0, data: res.data, message: res.message };
    } catch (e) {
      return { success: false, data: null, message: "Parse error" };
    }
  };

  const initDJI = React.useCallback(async () => {
    if (typeof window === "undefined" || !window.djiBridge) {
      console.warn("DJI Bridge non détecté");
      setStatus("error");
      return;
    }

    try {
      setStatus("connecting");

      // 1. License Verification & Global Setup
      window.djiBridge.platformVerifyLicense(
        CONFIG.APP_ID,
        CONFIG.APP_KEY,
        CONFIG.LICENSE,
      );
      window.djiBridge.platformSetWorkspaceId(CONFIG.UUID);
      window.djiBridge.platformSetInformation(
        CONFIG.PLATFORM.name,
        CONFIG.PLATFORM.workspace,
        CONFIG.PLATFORM.desc,
      );

      const sn_rc = window.djiBridge.platformGetRemoteControllerSN();
      const sn_drone = window.djiBridge.platformGetAircraftSN();

      //   setTelemetry((prev) => ({ ...prev, sn_rc, sn_drone }));

      // 2. Load Liveshare (Video)
      const liveConfig = JSON.stringify({
        videoPublishType: "video-by-manual",
        statusCallback: "maFonctionDeRappelLive",
      });

      const loadRes = window.djiBridge.platformLoadComponent(
        "liveshare",
        liveConfig,
      );

      // toast.info("Liveshare Load Result:", { duration: 3000 });
      console.log("Liveshare Load Result:", loadRes);

      const rtmpParams = JSON.stringify({ url: rtmpUrl });
      const rtmpRes = parseBridgeRes(
        window.djiBridge.liveshareSetConfig(2, rtmpParams),
      );

      if (rtmpRes.success) {
        window.djiBridge.liveshareStartLive();
        // setTelemetry((prev) => ({ ...prev, isStreaming: true }));
        setStatus("connected");
        toast.success("Flux vidéo DJI initialisé", { duration: 10000 });
      } else {
        throw new Error(rtmpRes.message || "Erreur config RTMP");
      }
    } catch (error) {
      console.error("DJI Bridge Error:", error);
      setStatus("error");
      toast.error("Échec de l'initialisation du flux");
    }
  }, []);

  const stopDJI = React.useCallback(async () => {
    if (typeof window !== "undefined" && window.djiBridge) {
      try {
        window.djiBridge.liveshareStopLive();
        setStatus("disconnected");
        toast.info("Flux vidéo DJI arrêté");
      } catch (error) {
        console.error("Error stopping DJI live:", error);
      }
    }
  }, []);

  // Set Global Callbacks & Listeners
  React.useEffect(() => {
    window.maFonctionDeRappelLive = (resp) => {
      const res = parseBridgeRes(resp);
      if (res.success) {
        console.log("Live Stats:", res.data);
      }
    };

    window.reg_calback = (resp) => {
      console.log("Thing Callback (Ignored):", resp);
    };

    window.addEventListener("dji-stop-live", stopDJI);

    const timer = setTimeout(initDJI, 1500);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("dji-stop-live", stopDJI);
    };
  }, [initDJI, stopDJI]);

  return (
    <div className="bridge-container">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bridge-panel"
          >
            <div className="bridge-header">
              <div className="bridge-status-group">
                <div
                  className={cn(
                    "bridge-status-dot",
                    status === "connected"
                      ? "status-connected"
                      : status === "connecting"
                        ? "status-connecting"
                        : "status-error",
                  )}
                />
                <span className="bridge-status-text">
                  {status === "connected"
                    ? "Liaison Cloud Active"
                    : status === "connecting"
                      ? "Synchronisation..."
                      : "Échec Liaison"}
                </span>
              </div>
              <button
                onClick={() => setIsExpanded(false)}
                className="bridge-close-btn"
              >
                <Icon icon="solar:close-circle-linear" className="size-5" />
              </button>
            </div>

            {status === "connected" ? (
              <div className="bridge-content">
                <div className="bridge-video-status">
                  <div className="bridge-status-group">
                    <div className="bridge-video-dot" />
                    <span className="bridge-video-text">
                      Flux Vidéo Radio-Cloud
                    </span>
                  </div>
                </div>

                <button className="bridge-button-restart" onClick={initDJI}>
                  Redémarrer la Passerelle
                </button>
              </div>
            ) : (
              <div className="bridge-content">
                <p className="bridge-text-muted">
                  Tentative de connexion aux serveurs Slater Security via le
                  bridge DJI...
                </p>
                <button
                  className="bridge-button-retry"
                  onClick={initDJI}
                  disabled={status === "connecting"}
                >
                  {status === "connecting" ? (
                    <div className="spinner" />
                  ) : (
                    <Icon icon="solar:re-route-bold" className="size-4" />
                  )}
                  <span>Réessayer la connexion</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        layoutId="bridge-trigger"
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn("bridge-trigger", status === "connected" && "active")}
      >
        <div className="bridge-trigger-icon-wrapper">
          <Icon
            icon={
              status === "connected"
                ? "solar:transmission-bold"
                : "solar:re-route-linear"
            }
            className={cn(
              "bridge-trigger-icon",
              status === "connected" && "animate-pulse",
            )}
          />
          {status === "connected" && <span className="bridge-trigger-dot" />}
        </div>
        <div className="bridge-trigger-info">
          <span className="bridge-trigger-title">DJI Bridge</span>
          <span className="bridge-trigger-status">
            {status === "connected" ? "Relais actif" : "Inactif"}
          </span>
        </div>
      </motion.button>
    </div>
  );
}
