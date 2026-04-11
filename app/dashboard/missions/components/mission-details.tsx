"use client";

import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { getClientSession } from "@/lib/actions/user";

interface MissionDetailsProps {
  mission: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MissionDetails({
  mission,
  open,
  onOpenChange,
}: MissionDetailsProps) {
  const [fullMission, setFullMission] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && mission?.id) {
      const fetchMissionDetails = async () => {
        setLoading(true);
        const session = await getClientSession();
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        try {
          const response = await fetch(
            `${API_URL}/missions/management/${mission.id}/`,
            {
              headers: {
                Authorization: `Bearer ${session?.token}`,
              },
            },
          );
          if (response.ok) {
            const data = await response.json();

            // DEBUG
            console.log("Mission details:", data);

            setFullMission(data);
          }
        } catch (error) {
          console.error("Error fetching mission details:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchMissionDetails();
    } else if (!open) {
      setFullMission(null);
    }
  }, [open, mission?.id]);

  if (!open || !mission) return null;

  const data = fullMission || mission;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.322)",
        backdropFilter: "blur(4px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "",
      }}
      onClick={() => onOpenChange(false)}
    >
      <div
        style={{
          backgroundColor: "#fff",
          width: "100%",
          maxWidth: "600px",
          maxHeight: "400px",
          borderRadius: "16px",
          boxShadow:
            "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
          overflow: "hidden",
          color: "#111827",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1,
            backgroundColor: "#fff",
            padding: "5px 24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <Icon
              icon="solar:flag-2-bold"
              style={{ fontSize: "24px", color: "#257CDE" }}
            />
            <h2 style={{ fontSize: "16px", fontWeight: "500", margin: 0 }}>
              Détails de la Mission
            </h2>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#6b7280",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon
              icon="solar:close-circle-linear"
              style={{ fontSize: "24px" }}
            />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "24px", maxHeight: "80vh", overflowY: "auto" }}>
          {loading ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "60px 0",
              }}
            >
              <div
                className="spinner"
                style={{
                  width: "32px",
                  height: "32px",
                  border: "3px solid rgba(37, 124, 222, 0.2)",
                  borderTopColor: "#257CDE",
                }}
              />
              <p
                style={{
                  marginTop: "16px",
                  fontSize: "14px",
                  color: "#6b7280",
                }}
              >
                Chargement des détails...
              </p>
            </div>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  {/* Nom de la mission */}
                  <h3
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      margin: "0 0 4px 0",
                      color: "#257CDE",
                    }}
                  >
                    {data.name}
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                    {data.uuid}
                  </p>
                </div>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: "9999px",
                    fontSize: "12px",
                    fontWeight: "600",
                    border: "1px solid",
                    backgroundColor:
                      data.status === "planned"
                        ? "#eff6ff"
                        : data.status === "in_progress"
                          ? "#fefce8"
                          : data.status === "completed"
                            ? "#f0fdf4"
                            : data.status === "aborted"
                              ? "#fef2f2"
                              : "#f9fafb",
                    color:
                      data.status === "planned"
                        ? "#1d4ed8"
                        : data.status === "in_progress"
                          ? "#a16207"
                          : data.status === "completed"
                            ? "#15803d"
                            : data.status === "aborted"
                              ? "#b91c1c"
                              : "#374151",
                    borderColor:
                      data.status === "planned"
                        ? "#bfdbfe"
                        : data.status === "in_progress"
                          ? "#fef08a"
                          : data.status === "completed"
                            ? "#bbf7d0"
                            : data.status === "aborted"
                              ? "#fecaca"
                              : "#e5e7eb",
                  }}
                >
                  {data.status === "planned"
                    ? "Planifié"
                    : data.status === "in_progress"
                      ? "En cours"
                      : data.status === "completed"
                        ? "Terminé"
                        : data.status === "aborted"
                          ? "Annulé"
                          : data.status}
                </span>
              </div>

              <div
                style={{
                  height: "1px",
                  backgroundColor: "#e5e7eb",
                  width: "100%",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    <Icon icon="solar:calendar-bold" />
                    Planifié le
                  </div>
                  <p style={{ fontWeight: "500", margin: 0 }}>
                    {new Date(data.scheduled_at).toLocaleString()}
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "14px",
                      color: "#6b7280",
                    }}
                  >
                    <Icon icon="solar:target-bold" />
                    Objectif
                  </div>
                  <p
                    style={{
                      fontWeight: "500",
                      margin: 0,
                      color: "#257CDE",
                      fontSize: "14px",
                    }}
                  >
                    {data.goal || "Non spécifié"}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <h4
                    style={{
                      fontSize: "12px",
                      fontWeight: "400",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#6b7280",
                      margin: 0,
                    }}
                  >
                    Personnel
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        border: "1px solid #e5e7eb",
                        padding: "12px 8px",
                        borderRadius: "8px",
                        backgroundColor: "#e27f0f4c",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Icon icon="la:user-tie" style={{ fontSize: "14px" }} />
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                            margin: 0,
                          }}
                        >
                          Pilote
                        </p>
                      </div>
                      <p style={{ fontWeight: "600", margin: 0 }}>
                        {data.pilot_name}
                      </p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Icon
                          icon="fa-solid:user-tie"
                          style={{ fontSize: "12px" }}
                        />
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                            margin: 0,
                          }}
                        >
                          Opérateur
                        </p>
                      </div>
                      <p
                        style={{
                          fontWeight: "400",
                          margin: 0,
                          fontSize: "12px",
                        }}
                      >
                        {data.operator_name}
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <h4
                    style={{
                      fontSize: "12px",
                      fontWeight: "400",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#6b7280",
                      margin: 0,
                    }}
                  >
                    Ressources & Lieu
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Icon icon="material-symbols-light:drone-2-sharp" />
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                            margin: 0,
                          }}
                        >
                          Drone
                        </p>
                      </div>
                      <p
                        style={{
                          fontWeight: "600",
                          margin: 0,
                          color: "#257CDE",
                        }}
                      >
                        {data.drone_name}
                      </p>
                    </div>
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Icon icon="gis:map-poi" />
                        <p
                          style={{
                            fontSize: "12px",
                            color: "#6b7280",
                            margin: 0,
                          }}
                        >
                          Zone
                        </p>
                      </div>
                      <p
                        style={{
                          fontWeight: "300",
                          margin: 0,
                          fontSize: "12px",
                        }}
                      >
                        {data.zone_name} ({data.zone_type})
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: "1px",
                  backgroundColor: "#e5e7eb",
                  width: "100%",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontSize: "10px",
                      textTransform: "uppercase",
                      color: "#6b7280",
                      marginBottom: "4px",
                      marginTop: 0,
                    }}
                  >
                    Début
                  </p>
                  <p style={{ fontSize: "14px", fontWeight: "600", margin: 0 }}>
                    {data.started_at
                      ? new Date(data.started_at).toLocaleTimeString()
                      : "--:--"}
                  </p>
                </div>
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontSize: "10px",
                      textTransform: "uppercase",
                      color: "#6b7280",
                      marginBottom: "4px",
                      marginTop: 0,
                    }}
                  >
                    Fin
                  </p>
                  <p style={{ fontSize: "14px", fontWeight: "600", margin: 0 }}>
                    {data.ended_at
                      ? new Date(data.ended_at).toLocaleTimeString()
                      : "--:--"}
                  </p>
                </div>
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontSize: "10px",
                      textTransform: "uppercase",
                      color: "#6b7280",
                      marginBottom: "4px",
                      marginTop: 0,
                    }}
                  >
                    ID Zone
                  </p>
                  <p style={{ fontSize: "14px", fontWeight: "600", margin: 0 }}>
                    {data.zone_id}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
