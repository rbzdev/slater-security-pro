export interface Mission {
    id: number;
    uuid: string;
    name: string;
    status: "planned" | "in_progress" | "completed" | "aborted" | string;
    scheduled_at: string;
    started_at: string | null;
    ended_at: string | null;
    drone_id: number;
    drone_name: string;
    pilot_id: number;
    pilot_name: string;
    operator_id: number;
    operator_name: string;
    zone_id: number;
    zone_name: string;
    zone_type: string;
    goal: string;
    media_link: string | null;
}

export interface DashboardData {
    in_progress: Mission[];
    wait_pilote: Mission[];
    today: Mission[];
    this_week: Mission[];
    this_month: Mission[];
    achieved: Mission[];
}
