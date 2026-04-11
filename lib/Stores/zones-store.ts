import { create } from 'zustand';

export interface Coordinate {
    lat: number;
    lng: number;
}

export interface Zone {
    id: number;
    name: string;
    zone_type: string;
    description: string;
    coordinates: Coordinate[];
    center: Coordinate;
    alert_severity: 'low' | 'medium' | 'high' | 'critical';
    color: string;
    max_altitude: number;
    min_altitude: number;
    company_id?: number;
    created_at?: string;
    updated_at?: string;
}

interface ZonesStore {
    zones: Zone[];
    loading: boolean;
    error: string | null;
    setZones: (zones: Zone[]) => void;
    addZone: (zone: Zone) => void;
    updateZone: (id: number, zone: Partial<Zone>) => void;
    removeZone: (id: number) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useZonesStore = create<ZonesStore>((set) => ({
    zones: [],
    loading: false,
    error: null,
    setZones: (zones) => set({ zones }),
    addZone: (zone) => set((state) => ({ zones: [...state.zones, zone] })),
    updateZone: (id, updatedZone) => set((state) => ({
        zones: state.zones.map((z) => z.id === id ? { ...z, ...updatedZone } : z)
    })),
    removeZone: (id: number) => set((state) => ({
        zones: state.zones.filter(z => z.id !== id)
    })),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
