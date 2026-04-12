import { create } from 'zustand';

/** Données résumé renvoyées par l’API (MissionSerializer.has_report). */
export interface MissionReportMini {
    id: number;
    drone_name?: string | null;
    generated_at?: string;
    generated_by?: string | null;
    supervisor_notes?: string | null;
}

export interface Mission {
    id: number;
    uuid: string;
    name: string;
    status: 'planned' | 'in_progress' | 'completed' | 'aborted' | 'waiting_start' | 'waiting_end';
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
    media_link?: string;
    drone_sn?: string;
    has_report?: MissionReportMini | null;
}

interface MissionsStore {
    missions: Mission[];
    loading: boolean;
    error: string | null;
    setMissions: (missions: Mission[]) => void;
    addMission: (mission: Mission) => void;
    updateMission: (id: number, mission: Partial<Mission>) => void;
    removeMission: (id: number) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useMissionsStore = create<MissionsStore>((set) => ({
    missions: [],
    loading: false,
    error: null,
    setMissions: (missions) => set({ missions }),
    addMission: (mission) => set((state) => ({ missions: [...state.missions, mission] })),
    updateMission: (id, updatedMission) => set((state) => ({
        missions: state.missions.map((m) => m.id === id ? { ...m, ...updatedMission } : m)
    })),
    removeMission: (id: number) => set((state) => ({
        missions: state.missions.filter(m => m.id !== id)
    })),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
