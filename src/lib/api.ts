const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export async function apiRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> {
    const token = sessionStorage.getItem('auth_token');

    const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers as Record<string, string> | undefined),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const validationErrors = data.errors
            ? Object.values(data.errors).flat().join('\n')
            : null;

        throw new Error(
            validationErrors ||
                data.message ||
                'Terjadi kesalahan saat menghubungi server.',
        );
    }

    return data as T;
}

// ================================
// AUTHENTICATION
// ================================

export interface LoginResponse {
    message: string;
    token: string;
    user: {
        id: number;
        name: string;
        email: string;
        role: string;
    };
}

export async function loginApi(
    email: string,
    password: string,
): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

export async function logoutApi(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/logout', {
        method: 'POST',
    });
}

// ================================
// DASHBOARD ADMIN
// ================================

export interface DashboardAppointment {
    id: number;
    patient_id: number;
    patient_name: string | null;
    appointment_date: string | null;
    appointment_time: string;
    queue_number: string;
    status: string;
    payment: {
        amount: number;
        method: string;
        status: string;
        receipt_number: string | null;
    } | null;
}

export interface DashboardResponse {
    statistics: {
        totalPatients: number;
        todayPatients: number;
        waitingPatients: number;
        completedPatients: number;
    };

    weeklyRevenue: number;

    latestAppointments: DashboardAppointment[];

    weeklyChart: {
        date: string;
        label: string;
        revenue: number;
        waiting: number;
        inProgress: number;
        completed: number;
        absent: number;
        cancelled: number;
    }[];
}

export async function getAdminDashboard(): Promise<DashboardResponse> {
    return apiRequest<DashboardResponse>('/admin/dashboard');
}

// ================================
// DASHBOARD PASIEN
// ================================

export interface PatientProfile {
    id: number;
    name: string;
    whatsapp: string;
    gender: string;
    birth_date: string | null;
    address: string;
}

export interface PatientPayment {
    id: number;
    receipt_number: string | null;
    amount: number;
    method: string;
    status: string;
    paid_at: string | null;
}

export interface PatientAppointment {
    id: number;
    appointment_date: string;
    appointment_time: string;
    queue_number: string | null;
    status: string;
    payment: PatientPayment | null;
}

export interface PatientDashboardResponse {
    patient: PatientProfile;
    appointments: PatientAppointment[];
}

export async function getPatientDashboard(): Promise<PatientDashboardResponse> {
    return apiRequest<PatientDashboardResponse>('/patient/dashboard');
}

// ================================
// APPOINTMENT MANAGEMENT
// ================================

export type AppointmentStatus =
    | 'Menunggu'
    | 'Sedang Dilayani'
    | 'Selesai'
    | 'Tidak Hadir'
    | 'Dibatalkan';

export interface UpdateAppointmentStatusResponse {
    message: string;
    appointment: {
        id: number;
        status: AppointmentStatus;
    };
}

export async function updateAppointmentStatusApi(
    appointmentId: number,
    status: AppointmentStatus,
): Promise<UpdateAppointmentStatusResponse> {
    return apiRequest<UpdateAppointmentStatusResponse>(
        `/admin/appointments/${appointmentId}/status`,
        {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        },
    );
}
