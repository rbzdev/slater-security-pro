"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import Image from "next/image";

const sensorTypes = [
  {
    id: "monitoring",
    title: "Monitoring ",
    subtitle: "Contrôle total et surveillance sur tableau de bord",
    icon: "wpf:administrator",
    color: "text-primary0",
    border: "border-primary",
    bg: "bg-primary",
    image: "/assets/sensors/dashboard-monitoring.webp",
  },
  {
    id: "rgb",
    title: "Optique 4K UHD",
    subtitle: "Vue satellite standard",
    icon: "solar:camera-bold-duotone",
    color: "text-red-400",
    border: "border-red-400",
    bg: "bg-red-500",
    image: "/assets/sensors/drone_mining_rgb_1775482096999.png",
  },
  {
    id: "thermal",
    title: "Caméra Thermique",
    subtitle: "Cartographie FLIR",
    icon: "solar:fire-bold-duotone",
    color: "text-orange-500",
    border: "border-orange-500",
    bg: "bg-orange-500",
    image: "/assets/sensors/drone_electric_thermal_1775482467518.png",
  },
  {
    id: "lidar",
    title: "Scanner LiDAR 3D",
    subtitle: "Onde volumétrique",
    icon: "solar:radar-2-bold-duotone",
    color: "text-emerald-500",
    border: "border-emerald-500",
    bg: "bg-emerald-500",
    image: "/assets/sensors/drone_building_lidar_1775483025996.png",
  },
  {
    id: "night",
    title: "Vision Nocturne",
    subtitle: "Infrarouge tactique",
    icon: "solar:moon-bold-duotone",
    color: "text-green-500",
    border: "border-green-500",
    bg: "bg-green-500",
    image: "/assets/sensors/drone_telecom_night_1775482898454.png",
  },
];

export function Sensors() {
  const [activeTab, setActiveTab] = useState(sensorTypes[0]);

  return (
    <section
      id="solutions"
      className="scroll-mt-24 py-24 px-4 bg-background border-t border-border"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header simple */}
        <div className="text-center space-y-4 mb-16">
          <div className="text-xs uppercase text-muted-foreground ">
            Interface Tactique
          </div>
          <h2 className="text-[2.5rem] md:text-[3.5rem] tracking-tight text-foreground">
            Une vision totale du terrain
          </h2>
        </div>

        {/* C2 Map Interface (Minimalist) */}
        <div className="border-border/50 overflow-hidden flex flex-col md:flex-row min-h-[550px]">
          {/* Sidebar Navigation */}
          <div className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-border/50 bg-background/50 p-2 md:p-4 flex flex-col gap-2 relative z-20">
            <h3 className="text-sm uppercase mb-4 text-foreground/80">
              Couches de données
            </h3>
            {sensorTypes.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveTab(s)}
                className={`p-2 rounded-sm flex items-start gap-2 border-l-[3px] transition-all text-left ${
                  activeTab.id === s.id
                    ? `${s.border} bg-muted shadow-xs rounded-l-none`
                    : "border-transparent hover:bg-muted/50"
                }`}
              >
                <Icon
                  icon={s.icon}
                  className={`text-3xl border p-0.5 rounded-sm ${activeTab.id === s.id ? s.color : "text-muted-foreground"}`}
                />
                <div>
                  <h4
                    className={`text-sm font-bold ${activeTab.id === s.id ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {s.title}
                  </h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {s.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Map Viewer */}
          <div className="flex-1 relative bg-slate-900 overflow-hidden rounded-r-3xl">
            <Image
              src={activeTab.image}
              alt={activeTab.title}
              fill
              className="object-cover opacity-80 mix-blend-screen transition-opacity duration-300"
              priority
            />
            {/* UI Overlay Minimal */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
              {/* Top Bar */}
              <div className="flex justify-between items-start">
                <div className="bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 text-xs flex items-center gap-2 border border-border/50 shadow-sm">
                  <Icon
                    icon="solar:minimalistic-magnifer-bold"
                    className="text-muted-foreground"
                  />{" "}
                  Rechercher une zone...
                </div>
                <div className="bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 text-[10px] font-bold text-foreground border border-border/50 flex items-center shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />{" "}
                  EN DIRECT
                </div>
              </div>

              {/* Bottom Elements */}
              <div className="flex items-end justify-between">
                {/* Tech Card */}
                <div className="bg-background/40 backdrop-blur-[1px] rounded-xl p-4 border border-border/50 dark:border-white/40 w-52 shadow-sm hidden md:block  text-white">
                  <h4 className="text-[10px] uppercase mb-2 tracking-wider border-b border-border/50 pb-2">
                    Télémétrie-Alpha
                  </h4>
                  <div className="space-y-1 mt-2">
                    <div className="text-[10px] flex justify-between">
                      <span className="">Fréquence RF</span>
                      <span className="font-mono text-foreground font-medium">
                        2465.5 MHz
                      </span>
                    </div>
                    <div className="text-[10px] flex justify-between">
                      <span className="">Force Signal</span>
                      <span
                        className={`font-medium border rounded-full bg-primary px-1`}
                      >
                        88%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Legend Pill */}
                <div className="bg-background/80 backdrop-blur-md rounded-full px-4 py-2.5 flex items-center gap-5 text-[10px] font-bold border border-border/50 shadow-sm mx-auto md:mx-0">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${activeTab.bg}`} />{" "}
                    Intérêt
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-destructive" />{" "}
                    Menace
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
