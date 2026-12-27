const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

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

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
}

export function getStoredUser(): AuthUser | null {
    try {
        const raw = sessionStorage.getItem('auth_user');
        return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
        return null;
    }
}

// ================================
// AUTHENTICATION
// ================================

export interface LoginResponse {
    message: string;
    token: string;
    user: AuthUser;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    whatsapp: string;
    gender: 'Laki-laki' | 'Perempuan';
    birth_date: string;
    address: string;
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

export async function registerApi(
    payload: RegisterPayload,
): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/register', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function logoutApi(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/logout', {
        method: 'POST',
    });
}

// ================================
// SCHEDULE
// ================================

export interface AvailableTimesResponse {
    availableTimes: string[];
    message: string;
}

export async function getAvailableTimesApi(
    date: string,
): Promise<AvailableTimesResponse> {
    return apiRequest<AvailableTimesResponse>(
        `/schedule/available?date=${encodeURIComponent(date)}`,
    );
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
// PATIENT PORTAL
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
    qr_code_url?: string | null;
    payment_url?: string | null;
    va_bank?: string | null;
    va_number?: string | null;
    midtrans_order_id?: string | null;
    expires_at?: string | null;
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

export async function bookPatientAppointmentApi(payload: {
    complaint?: string;
    appointment_date: string;
    appointment_time: string;
    consent: boolean;
}): Promise<{ message: string; appointment: PatientAppointment }> {
    return apiRequest('/patient/appointments', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export interface PatientProfileFormResponse {
    user: {
        name: string;
        email: string;
    };
    patient: {
        whatsapp: string;
        gender: 'Laki-laki' | 'Perempuan';
        birth_date: string;
        address: string;
    };
}

export async function getPatientProfileApi(): Promise<PatientProfileFormResponse> {
    return apiRequest<PatientProfileFormResponse>('/patient/profile');
}

export async function updatePatientProfileApi(payload: {
    name: string;
    email: string;
    whatsapp: string;
    gender: 'Laki-laki' | 'Perempuan';
    birth_date: string;
    address: string;
}): Promise<{ message: string; user: AuthUser }> {
    return apiRequest('/patient/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

// ================================
// PAYMENTS
// ================================

export async function createPatientPaymentApi(
    appointmentId: number,
    payload: { method: 'QRIS' | 'Transfer Bank'; bank?: string },
): Promise<{ message: string; payment: PatientPayment }> {
    return apiRequest(`/patient/appointments/${appointmentId}/payment`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function createAdminPaymentApi(
    appointmentId: number,
    payload: { method: 'Tunai' | 'QRIS' | 'Transfer Bank'; bank?: string },
): Promise<{ message: string; payment: PatientPayment }> {
    return apiRequest(`/admin/appointments/${appointmentId}/payment`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function checkPaymentStatusApi(
    paymentId: number,
): Promise<{ message: string; payment: PatientPayment }> {
    return apiRequest(`/payments/${paymentId}/check-status`, {
        method: 'POST',
    });
}

export interface ReceiptResponse {
    payment: PatientPayment & {
        appointment?: {
            id: number;
            appointment_date: string;
            appointment_time: string;
            queue_number: string | null;
            patient?: {
                id: number;
                name: string;
                whatsapp: string;
                address: string;
            };
        };
    };
    isAdmin: boolean;
}

export async function getPaymentReceiptApi(
    paymentId: number,
): Promise<ReceiptResponse> {
    return apiRequest<ReceiptResponse>(`/payments/${paymentId}/receipt`);
}

// ================================
// ADMIN MANAGEMENT
// ================================

export type AppointmentStatus =
    | 'Menunggu'
    | 'Sedang Dilayani'
    | 'Selesai'
    | 'Tidak Hadir'
    | 'Dibatalkan';

export async function updateAppointmentStatusApi(
    appointmentId: number,
    status: AppointmentStatus,
): Promise<{ message: string; appointment: { id: number; status: AppointmentStatus } }> {
    return apiRequest(`/admin/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
}

export interface AdminPatientSummary {
    id: number;
    name: string;
    whatsapp: string;
    gender: string;
    birth_date: string | null;
    address: string;
    queue_number: string | null;
    appointments_count: number;
    latest_status: string | null;
    latest_date: string | null;
}

export async function getAdminPatientsApi(
    search = '',
): Promise<{ patients: AdminPatientSummary[] }> {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiRequest(`/admin/patients${qs}`);
}

export interface AdminPatientDetail {
    id: number;
    name: string;
    whatsapp: string;
    gender: string;
    birth_date: string | null;
    address: string;
    complaint: string | null;
    appointment_date: string | null;
    appointment_time: string | null;
    queue_number: string | null;
    status: string;
    appointments: PatientAppointment[];
}

export async function getAdminPatientDetailApi(
    patientId: number | string,
): Promise<{ patient: AdminPatientDetail }> {
    return apiRequest(`/admin/patients/${patientId}`);
}

export async function addPatientAppointmentApi(
    patientId: number,
    payload: { appointment_date: string; appointment_time: string },
): Promise<{ message: string }> {
    return apiRequest(`/admin/patients/${patientId}/appointments`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function rescheduleAppointmentApi(
    appointmentId: number,
    payload: { appointment_date: string; appointment_time: string },
): Promise<{ message: string }> {
    return apiRequest(`/admin/appointments/${appointmentId}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    });
}

export interface AdminHistoryAppointment {
    id: number;
    patient_id: number;
    patient_name: string;
    patient_whatsapp: string;
    appointment_date: string | null;
    appointment_time: string;
    queue_number: string | null;
    status: string;
    payment: {
        id: number;
        amount: number;
        method: string;
        status: string;
        receipt_number: string | null;
    } | null;
}

export async function getAdminHistoryApi(params?: {
    search?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
}): Promise<{
    appointments: AdminHistoryAppointment[];
    statistics: {
        totalVisits: number;
        completedVisits: number;
        absentVisits: number;
        cancelledVisits: number;
        totalRevenue: number;
    };
}> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'Semua') query.set('status', params.status);
    if (params?.start_date) query.set('start_date', params.start_date);
    if (params?.end_date) query.set('end_date', params.end_date);
    const qs = query.toString();
    return apiRequest(`/admin/appointments/history${qs ? `?${qs}` : ''}`);
}

export async function getAdminCalendarApi(month: string): Promise<{
    month: string;
    appointments: {
        id: number;
        patient_id: number;
        patient_name: string;
        appointment_date: string;
        appointment_time: string;
        queue_number: string | null;
        status: string;
    }[];
}> {
    return apiRequest(
        `/admin/appointments/calendar?month=${encodeURIComponent(month)}`,
    );
}

export async function getAdminReportRegistrationsApi(params?: {
    start_date?: string;
    end_date?: string;
}): Promise<{
    patients: {
        id: number;
        patient_id: number;
        name: string;
        whatsapp: string;
        queue_number: string | null;
        appointment_date: string | null;
        appointment_time: string;
        status: string;
    }[];
    totalPatients: number;
}> {
    const query = new URLSearchParams();
    if (params?.start_date) query.set('start_date', params.start_date);
    if (params?.end_date) query.set('end_date', params.end_date);
    const qs = query.toString();
    return apiRequest(`/admin/reports${qs ? `?${qs}` : ''}`);
}

export async function getAdminReportFinanceApi(params?: {
    start_date?: string;
    end_date?: string;
}): Promise<{
    payments: {
        id: number;
        receipt_number: string | null;
        amount: number;
        method: string;
        paid_at: string | null;
        patient_name: string;
        queue_number: string;
    }[];
    totalRevenue: number;
    totalTransactions: number;
}> {
    const query = new URLSearchParams();
    if (params?.start_date) query.set('start_date', params.start_date);
    if (params?.end_date) query.set('end_date', params.end_date);
    const qs = query.toString();
    return apiRequest(`/admin/reports/finance${qs ? `?${qs}` : ''}`);
}
