import { create } from 'zustand';

export interface SystemLog {
    id: number;
    created_at: string;
    tenant: string;
    tenant_name: string;
    user: number;
    user_email: string;
    action: string;
    action_metadata: string;
    resource_type: string;
    resource_id: string;
    ip_address: string;
    details: any;
}

interface LogsState {
    logs: SystemLog[];
    loading: boolean;
    error: string | null;
    setLogs: (logs: SystemLog[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useLogsStore = create<LogsState>((set) => ({
    logs: [],
    loading: false,
    error: null,
    setLogs: (logs) => set({ logs }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
