export function SectionPlaceholder() {
  return (
    <div className="grid-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="pilote-card">
          <div className="space-y-4" style={{ paddingBottom: "12px" }}>
            <div className="skeleton h-6" style={{ width: "75%" }} />
            <div className="skeleton h-4" style={{ width: "50%" }} />
          </div>
          <div className="space-y-4">
            <div className="skeleton h-4 w-full" />
            <div
              className="skeleton h-4 w-full"
              style={{ backgroundColor: "rgba(37, 124, 222, 0.1)" }}
            />
            <div className="skeleton h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HeaderPlaceholder() {
  return (
    <div className="grid-2">
      <div className="space-y-4 border rounded-lg p-4">
        <div className="skeleton h-10" style={{ width: "256px" }} />
        <div className="skeleton h-5" style={{ width: "384px" }} />

        <div className="skeleton w-full" style={{ height: "72px" }} />
        <div className="skeleton" style={{ height: "4px", width: "83%" }} />
        <div className="skeleton" style={{ height: "88px", width: "90%" }} />
      </div>

      <div className="space-y-4 border rounded-lg p-4">
        <div className="skeleton h-10" style={{ width: "256px" }} />
        <div className="skeleton h-5 w-full" />
        <div className="skeleton" style={{ height: "96px", width: "75%" }} />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8" style={{ animation: "fade-in 0.5s ease" }}>
      <div className="space-y-2">
        <div className="skeleton h-10" style={{ width: "256px" }} />
        <div className="skeleton h-5" style={{ width: "384px" }} />
      </div>

      <HeaderPlaceholder />
      <SectionPlaceholder />
    </div>
  );
}
