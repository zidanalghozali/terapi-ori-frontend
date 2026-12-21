import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    CreditCard,
    HeartPulse,
    LogOut,
    ReceiptText,
    UserRound,
    Wallet,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';
import {
    getPatientDashboard,
    logoutApi,
    type PatientDashboardResponse,
    type PatientAppointment,
} from '../lib/api';

function formatDate(date: string | null) {
    if (!date) return '-';

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parsedDate);
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function getStatusStyle(status: string) {
    switch (status) {
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 border-blue-200';
        case 'Menunggu':
            return 'bg-amber-50 text-amber-700 border-amber-200';
        case 'Tidak Hadir':
            return 'bg-orange-50 text-orange-700 border-orange-200';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 border-red-200';
        default:
            return 'bg-slate-100 text-slate-600 border-slate-200';
    }
}

function getUpcomingAppointment(appointments: PatientAppointment[]) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return appointments
        .filter((appointment) => {
            if (
                !appointment.appointment_date ||
                appointment.status === 'Selesai' ||
                appointment.status === 'Tidak Hadir' ||
                appointment.status === 'Dibatalkan'
            ) {
                return false;
            }

            const appointmentDate = new Date(
                `${appointment.appointment_date}T00:00:00`,
            );

            return appointmentDate >= today;
        })
        .sort((a, b) => {
            const dateA = `${a.appointment_date} ${a.appointment_time}`;
            const dateB = `${b.appointment_date} ${b.appointment_time}`;

            return dateA.localeCompare(dateB);
        })[0] ?? null;
}

export default function PatientDashboard() {
    const navigate = useNavigate();

    const [data, setData] = useState<PatientDashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
            try {
                const result = await getPatientDashboard();

                if (active) {
                    setData(result);
                    setError('');
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Gagal mengambil data dashboard pasien.',
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    const appointments = data?.appointments ?? [];

    const statistics = useMemo(() => {
        return {
            total: appointments.length,
            completed: appointments.filter(
                (item) => item.status === 'Selesai',
            ).length,
            upcoming: appointments.filter(
                (item) =>
                    item.status === 'Menunggu' ||
                    item.status === 'Sedang Dilayani',
            ).length,
            unpaid: appointments.filter(
                (item) =>
                    item.status === 'Selesai' &&
                    item.payment?.status !== 'Lunas',
            ).length,
        };
    }, [appointments]);

    const upcomingAppointment = useMemo(
        () => getUpcomingAppointment(appointments),
        [appointments],
    );

    const recentAppointments = appointments.slice(0, 3);

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            await logoutApi();
        } catch {
            // Sesi lokal tetap dihapus jika server tidak dapat dihubungi.
        } finally {
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('auth_user');
            navigate('/login', { replace: true });
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#DCE6F0] border-t-[#173653]" />
                    <p className="text-sm font-medium text-slate-500">
                        Memuat dashboard pasien...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-5">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <AlertCircle size={28} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">
                        Data Belum Dapat Dimuat
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        {error || 'Terjadi kesalahan saat mengambil data pasien.'}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#28547C]"
                    >
                        <RefreshCw size={16} />
                        Coba Lagi
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F7FB]">
            <header className="bg-[#173653] px-5 py-5 text-white shadow-lg sm:px-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white font-bold text-[#173653]">
                            TO
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">Terapi Ori</h1>
                            <p className="text-xs text-blue-100">
                                Portal Pasien
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium transition hover:bg-white/20 disabled:opacity-60"
                    >
                        <LogOut size={17} />
                        {loggingOut ? 'Keluar...' : 'Keluar'}
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
                <section className="mb-8">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#315D80]">
                        <HeartPulse size={18} />
                        Dashboard Pasien
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                        Halo, {data.patient.name}!
                    </h2>

                    <p className="mt-2 text-sm text-slate-500 sm:text-base">
                        Selamat datang kembali di portal pasien Terapi Ori.
                        Pantau informasi kunjungan dan terapi Anda di sini.
                    </p>
                </section>

                <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                            <CalendarDays size={22} />
                        </div>
                        <p className="text-sm font-medium text-slate-500">
                            Total Kunjungan
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-800">
                            {statistics.total}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <CheckCircle2 size={22} />
                        </div>
                        <p className="text-sm font-medium text-slate-500">
                            Kunjungan Selesai
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-800">
                            {statistics.completed}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                            <Clock3 size={22} />
                        </div>
                        <p className="text-sm font-medium text-slate-500">
                            Jadwal Aktif
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-800">
                            {statistics.upcoming}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Wallet size={22} />
                        </div>
                        <p className="text-sm font-medium text-slate-500">
                            Pembayaran Belum Lunas
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-800">
                            {statistics.unpaid}
                        </p>
                    </div>
                </section>

                <section className="mb-8 grid gap-6 lg:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                                <CalendarDays size={21} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">
                                    Jadwal Terapi Mendatang
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Informasi kunjungan Anda berikutnya
                                </p>
                            </div>
                        </div>

                        {upcomingAppointment ? (
                            <div className="rounded-xl border border-[#DCE6F0] bg-[#F8FAFD] p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-sm font-semibold text-[#173653]">
                                        Jadwal Kunjungan
                                    </span>
                                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(upcomingAppointment.status)}`}>
                                        {upcomingAppointment.status}
                                    </span>
                                </div>

                                <p className="mt-4 text-xl font-bold text-slate-800">
                                    {formatDate(upcomingAppointment.appointment_date)}
                                </p>

                                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                                    <span className="flex items-center gap-2">
                                        <Clock3 size={16} className="text-[#315D80]" />
                                        {upcomingAppointment.appointment_time}
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <ReceiptText size={16} className="text-[#315D80]" />
                                        Antrean: {upcomingAppointment.queue_number || '-'}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
                                <CalendarDays className="mx-auto mb-3 text-slate-400" size={30} />
                                <p className="font-semibold text-slate-700">
                                    Belum Ada Jadwal Mendatang
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Jadwal terapi berikutnya akan ditampilkan di bagian ini.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                                <UserRound size={21} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">
                                    Profil Pasien
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Informasi data diri Anda
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Nama Lengkap
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-700">
                                    {data.patient.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Nomor WhatsApp
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-700">
                                    {data.patient.whatsapp || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Jenis Kelamin
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-700">
                                    {data.patient.gender || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="font-bold text-slate-800">
                                Riwayat Kunjungan Terbaru
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Tiga kunjungan terakhir Anda
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                            <ReceiptText size={21} />
                        </div>
                    </div>

                    {recentAppointments.length > 0 ? (
                        <div className="space-y-3">
                            {recentAppointments.map((appointment) => (
                                <div
                                    key={appointment.id}
                                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFD] p-4 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <p className="font-semibold text-slate-800">
                                            {formatDate(appointment.appointment_date)}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Pukul {appointment.appointment_time}
                                            {' · '}
                                            Antrean {appointment.queue_number || '-'}
                                        </p>
                                        {appointment.payment && (
                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                                <CreditCard size={14} />
                                                {formatCurrency(appointment.payment.amount)}
                                                {' · '}
                                                {appointment.payment.status}
                                            </p>
                                        )}
                                    </div>

                                    <span className={`w-fit rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(appointment.status)}`}>
                                        {appointment.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
                            <CalendarDays className="mx-auto mb-3 text-slate-400" size={30} />
                            <p className="font-semibold text-slate-700">
                                Belum Ada Riwayat Kunjungan
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Data kunjungan Anda akan muncul setelah melakukan pendaftaran.
                            </p>
                        </div>
                    )}
                </section>

                <footer className="mt-8 pb-4 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} Terapi Ori. Portal Pasien.
                </footer>
            </main>
        </div>
    );
}
