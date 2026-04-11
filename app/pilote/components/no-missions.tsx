"use client";

export function NoMissions() {
  return (
    <div
      className="pilote-card"
      style={{ textAlign: "center", padding: "40px" }}
    >
      <p className="pilote-subtitle">
        Aucune mission planifiée sur ce créneau.
      </p>
      <p className="pilote-card-description">
        Restez vigilant pour les prochaines alertes.
      </p>
    </div>
  );
}
