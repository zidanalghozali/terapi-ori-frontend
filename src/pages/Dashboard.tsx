import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    CreditCard,
    FileText,
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    RefreshCw,
    Search,
    Users,
    Wallet,
    X,
} from 'lucide-react';

import {
    getAdminDashboard,
    logoutApi,
    updateAppointmentStatusApi,
    type AppointmentStatus,
    type DashboardAppointment,
    type DashboardResponse,
} from '../lib/api';

const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (date: string | null) => {
    if (!date) return '-';

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${date}T00:00:00`));
};

const getToday = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const statusClass = (status: string) => {
    switch (status) {
        case 'Menunggu':
            return 'bg-amber-50 text-amber-700 border-amber-200';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 border-blue-200';
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'Tidak Hadir':
            return 'bg-slate-100 text-slate-600 border-slate-200';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 border-red-200';
        default:
            return 'bg-slate-100 text-slate-600 border-slate-200';
    }
};

const allowedTransitions: Record<string, AppointmentStatus[]> = {
    Menunggu: ['Menunggu', 'Sedang Dilayani', 'Tidak Hadir', 'Dibatalkan'],
    'Sedang Dilayani': ['Sedang Dilayani', 'Selesai', 'Dibatalkan'],
    Selesai: ['Selesai'],
    'Tidak Hadir': ['Tidak Hadir'],
    Dibatalkan: ['Dibatalkan'],
};

const navigationItems = [
    { to: '/dashboard', label: 'Dashboard Admin', icon: LayoutDashboard, active: true },
    { to: '/riwayat-kunjungan', label: 'Riwayat Kunjungan', icon: History, active: false },
    { to: '/kalender-jadwal', label: 'Kalender Jadwal', icon: CalendarDays, active: false },
    { to: '/pasien', label: 'Data Pasien', icon: Users, active: false },
    { to: '/laporan-pendaftaran', label: 'Laporan Pendaftaran', icon: ClipboardList, active: false },
    { to: '/laporan-keuangan', label: 'Laporan Keuangan', icon: FileText, active: false },
];

export default function Dashboard() {
    const navigate = useNavigate();

    const storedUser = sessionStorage.getItem('auth_user');
    const user = storedUser ? JSON.parse(storedUser) : null;

    const [dashboard, setDashboard] =
        useState<DashboardResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const [search, setSearch] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterStatus, setFilterStatus] = useState('Semua');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const fetchDashboard = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await getAdminDashboard();
            setDashboard(response);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Gagal mengambil data dashboard.',
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            try {
                const response = await getAdminDashboard();

                if (active) {
                    setDashboard(response);
                    setError('');
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Gagal mengambil data dashboard.',
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    const handleLogout = async () => {
        try {
            await logoutApi();
        } catch {
            // Sesi lokal tetap diakhiri jika server tidak dapat dihubungi.
        } finally {
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('auth_user');
            navigate('/login', { replace: true });
        }
    };

    const handleStatusChange = async (
        appointment: DashboardAppointment,
        newStatus: AppointmentStatus,
    ) => {
        if (appointment.payment && newStatus !== 'Selesai') {
            setActionError(
                'Pertemuan yang sudah dibayar tidak dapat diubah statusnya.',
            );
            return;
        }

        if (appointment.status === newStatus) return;

        setUpdatingId(appointment.id);
        setActionError('');

        try {
            await updateAppointmentStatusApi(appointment.id, newStatus);
            await fetchDashboard();
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : 'Gagal memperbarui status pertemuan.',
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const appointments = dashboard?.latestAppointments ?? [];
    const statistics = dashboard?.statistics;
    const today = getToday();

    const todayAppointments = useMemo(
        () =>
            appointments.filter(
                (appointment) =>
                    appointment.appointment_date === today,
            ),
        [appointments, today],
    );

    const waitingNotifications = todayAppointments.filter(
        (appointment) => appointment.status === 'Menunggu',
    );

    const absentNotifications = todayAppointments.filter(
        (appointment) => appointment.status === 'Tidak Hadir',
    );

    const unpaidNotifications = todayAppointments.filter(
        (appointment) =>
            appointment.status === 'Selesai' && !appointment.payment,
    );

    const totalNotifications =
        waitingNotifications.length +
        absentNotifications.length +
        unpaidNotifications.length;

    const filteredAppointments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return appointments.filter((appointment) => {
            const matchesSearch =
                !keyword ||
                (appointment.patient_name ?? '')
                    .toLowerCase()
                    .includes(keyword) ||
                (appointment.queue_number ?? '')
                    .toLowerCase()
                    .includes(keyword);

            const matchesDate =
                !filterDate ||
                appointment.appointment_date === filterDate;

            const matchesStatus =
                filterStatus === 'Semua' ||
                appointment.status === filterStatus;

            return matchesSearch && matchesDate && matchesStatus;
        });
    }, [appointments, search, filterDate, filterStatus]);

    const chartMaximum = Math.max(
        ...(dashboard?.weeklyChart.map((item) => item.revenue) ?? [0]),
        1,
    );

    const weeklyVisits =
        dashboard?.weeklyChart.reduce(
            (total, item) =>
                total +
                item.waiting +
                item.inProgress +
                item.completed +
                item.absent +
                item.cancelled,
            0,
        ) ?? 0;

    const statCards = [
        {
            title: 'Total Pasien',
            value: statistics?.totalPatients ?? 0,
            description: 'Seluruh pasien terdaftar',
            icon: Users,
            color: 'bg-blue-50 text-blue-700',
        },
        {
            title: 'Pendaftaran Hari Ini',
            value: statistics?.todayPatients ?? 0,
            description: 'Total jadwal kunjungan hari ini',
            icon: CalendarDays,
            color: 'bg-indigo-50 text-indigo-700',
        },
        {
            title: 'Antrean Menunggu',
            value: statistics?.waitingPatients ?? 0,
            description: 'Pasien menunggu pelayanan',
            icon: Clock3,
            color: 'bg-amber-50 text-amber-700',
        },
        {
            title: 'Pertemuan Selesai',
            value: statistics?.completedPatients ?? 0,
            description: 'Kunjungan selesai hari ini',
            icon: CheckCircle2,
            color: 'bg-emerald-50 text-emerald-700',
        },
    ];

    const notificationGroups = [
        {
            title: 'Antrean Menunggu',
            description: 'Pasien yang belum dilayani hari ini.',
            items: waitingNotifications,
            icon: Clock3,
            color: 'text-amber-700 bg-amber-50',
        },
        {
            title: 'Pasien Tidak Hadir',
            description: 'Pasien yang tercatat tidak hadir.',
            items: absentNotifications,
            icon: AlertTriangle,
            color: 'text-red-700 bg-red-50',
        },
        {
            title: 'Pembayaran Perlu Dicatat',
            description: 'Pertemuan selesai tanpa data pembayaran.',
            items: unpaidNotifications,
            icon: CreditCard,
            color: 'text-blue-700 bg-blue-50',
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5F7FB]">
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#173653] text-white shadow-xl transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0`}
            >
                <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-base font-extrabold text-[#173653]">
                            TO
                        </div>
                        <div>
                            <h1 className="font-bold tracking-wide">
                                Terapi Ori
                            </h1>
                            <p className="text-[11px] text-blue-200">
                                Sistem Informasi Pasien
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden"
                        aria-label="Tutup menu"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="px-5 pb-2 pt-8">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">
                        Menu Utama
                    </p>
                </div>

                <nav className="flex-1 space-y-1 px-3">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.label}
                                to={item.to}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                    item.active
                                        ? 'bg-white/15 text-white shadow-sm'
                                        : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>
                                {item.active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-white/10 p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCE8F2] text-sm font-bold text-[#173653]">
                            {(user?.name || 'ZA')
                                .split(' ')
                                .map((word: string) => word[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {user?.name || 'Administrator'}
                            </p>
                            <p className="text-xs text-blue-200">
                                Administrator
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-blue-100 transition hover:bg-white/10 hover:text-white"
                    >
                        <LogOut size={18} />
                        Keluar
                    </button>
                </div>
            </aside>

            <div className="min-h-screen lg:pl-[260px]">
                <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 shadow-sm backdrop-blur sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg p-2 text-[#173653] hover:bg-slate-100 lg:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <p className="text-xs text-slate-400">
                                Sistem Informasi Terapi Ori
                            </p>
                            <h2 className="text-sm font-bold text-[#173653]">
                                Dashboard Admin
                            </h2>
                        </div>
                    </div>

                    <div className="hidden text-right sm:block">
                        <p className="text-xs text-slate-400">
                            Administrator
                        </p>
                        <p className="text-sm font-semibold text-slate-700">
                            {user?.name || 'Admin'}
                        </p>
                    </div>
                </header>

                <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8">
                    <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                        <div>
                            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#315D80]">
                                <LayoutDashboard size={17} />
                                Dashboard
                            </p>

                            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                                Selamat datang kembali.
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Berikut ringkasan aktivitas klinik Anda.
                            </p>

                            <p className="mt-3 text-xs font-medium text-slate-400">
                                {new Intl.DateTimeFormat('id-ID', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                }).format(new Date())}
                            </p>
                        </div>

                        <button
                            onClick={fetchDashboard}
                            disabled={loading}
                            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#315D80] shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? 'animate-spin' : ''}
                            />
                            Perbarui Data
                        </button>
                    </div>

                    {loading && !dashboard && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                            <RefreshCw
                                size={28}
                                className="mx-auto animate-spin text-[#315D80]"
                            />
                            <p className="mt-3 text-sm text-slate-500">
                                Mengambil data dashboard...
                            </p>
                        </div>
                    )}

                    {!loading && error && !dashboard && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                            <div className="flex items-center gap-2 font-semibold text-red-800">
                                <AlertCircle size={20} />
                                Gagal Memuat Dashboard
                            </div>
                            <p className="mt-2 text-sm text-red-700">{error}</p>
                            <button
                                onClick={fetchDashboard}
                                className="mt-4 rounded-lg bg-[#173653] px-4 py-2 text-sm font-semibold text-white hover:bg-[#28547C]"
                            >
                                Coba Lagi
                            </button>
                        </div>
                    )}

                    {dashboard && (
                        <>
                            {error && (
                                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                {statCards.map((card) => {
                                    const Icon = card.icon;

                                    return (
                                        <div
                                            key={card.title}
                                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-slate-500">
                                                    {card.title}
                                                </p>
                                                <div
                                                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                                                >
                                                    <Icon size={21} />
                                                </div>
                                            </div>

                                            <p className="mt-4 text-3xl font-bold text-slate-800">
                                                {card.value}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                {card.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </section>

                            <section className="mt-7 grid gap-6 lg:grid-cols-3">
                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                            <Wallet size={22} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-500">
                                                Total Pendapatan 7 Hari
                                            </p>
                                            <h3 className="mt-1 text-xl font-bold text-slate-800">
                                                {formatRupiah(dashboard.weeklyRevenue)}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="mt-6 border-t border-slate-100 pt-5">
                                        <p className="text-sm text-slate-500">
                                            Total pertemuan dalam tujuh hari
                                        </p>
                                        <p className="mt-1 text-2xl font-bold text-[#173653]">
                                            {weeklyVisits}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Seluruh status kunjungan
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                                    <div className="mb-6 flex items-center gap-3">
                                        <Activity
                                            size={20}
                                            className="text-[#315D80]"
                                        />
                                        <div>
                                            <h3 className="font-bold text-slate-800">
                                                Grafik Pendapatan
                                            </h3>
                                            <p className="text-xs text-slate-400">
                                                Pendapatan pembayaran lunas per hari
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex h-48 items-end justify-between gap-2 sm:gap-4">
                                        {dashboard.weeklyChart.map((item) => (
                                            <div
                                                key={item.date}
                                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                            >
                                                <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
                                                    {item.revenue > 0
                                                        ? formatRupiah(item.revenue)
                                                        : 'Rp0'}
                                                </span>

                                                <div className="flex h-full w-full items-end justify-center">
                                                    <div
                                                        title={`${item.label}: ${formatRupiah(item.revenue)}`}
                                                        className="w-full max-w-14 rounded-t-lg bg-gradient-to-t from-[#173653] to-[#527DA2] transition-all duration-500"
                                                        style={{
                                                            height: `${Math.max(
                                                                (item.revenue / chartMaximum) * 100,
                                                                item.revenue > 0 ? 5 : 0,
                                                            )}%`,
                                                            minHeight:
                                                                item.revenue > 0
                                                                    ? '5px'
                                                                    : '0',
                                                        }}
                                                    />
                                                </div>

                                                <span className="text-[10px] text-slate-500 sm:text-xs">
                                                    {item.label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="mb-6">
                                    <h3 className="font-bold text-slate-800">
                                        Grafik Status Kunjungan
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Distribusi status pertemuan selama tujuh hari terakhir.
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    {dashboard.weeklyChart.map((item) => {
                                        const total =
                                            item.waiting +
                                            item.inProgress +
                                            item.completed +
                                            item.absent +
                                            item.cancelled;

                                        const segments = [
                                            { value: item.waiting, color: 'bg-amber-400' },
                                            { value: item.inProgress, color: 'bg-blue-500' },
                                            { value: item.completed, color: 'bg-emerald-500' },
                                            { value: item.absent, color: 'bg-slate-400' },
                                            { value: item.cancelled, color: 'bg-red-400' },
                                        ];

                                        return (
                                            <div
                                                key={item.date}
                                                className="grid grid-cols-[55px_1fr_28px] items-center gap-3"
                                            >
                                                <span className="text-xs font-medium text-slate-500">
                                                    {item.label}
                                                </span>

                                                <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                                                    {segments.map(
                                                        (segment, index) =>
                                                            segment.value > 0 && (
                                                                <div
                                                                    key={index}
                                                                    className={segment.color}
                                                                    style={{
                                                                        width: `${(segment.value / Math.max(total, 1)) * 100}%`,
                                                                    }}
                                                                />
                                                            ),
                                                    )}
                                                </div>

                                                <span className="text-right text-xs font-semibold text-slate-600">
                                                    {total}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 border-t border-slate-100 pt-5">
                                    {[
                                        ['bg-amber-400', 'Menunggu'],
                                        ['bg-blue-500', 'Sedang Dilayani'],
                                        ['bg-emerald-500', 'Selesai'],
                                        ['bg-slate-400', 'Tidak Hadir'],
                                        ['bg-red-400', 'Dibatalkan'],
                                    ].map(([color, label]) => (
                                        <div
                                            key={label}
                                            className="flex items-center gap-2 text-xs text-slate-500"
                                        >
                                            <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                                            {label}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="mt-7">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-lg font-bold text-slate-800">
                                                Pusat Notifikasi
                                            </h3>
                                            {totalNotifications > 0 && (
                                                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                                                    {totalNotifications}
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Informasi aktivitas yang memerlukan perhatian.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-5 lg:grid-cols-3">
                                    {notificationGroups.map((group) => {
                                        const Icon = group.icon;

                                        return (
                                            <div
                                                key={group.title}
                                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${group.color}`}>
                                                        <Icon size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-slate-800">
                                                            {group.title}
                                                        </h4>
                                                        <p className="text-xs text-slate-400">
                                                            {group.items.length} pasien
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="mt-3 text-xs text-slate-500">
                                                    {group.description}
                                                </p>

                                                <div className="mt-4 space-y-3">
                                                    {group.items.length === 0 ? (
                                                        <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-400">
                                                            Tidak ada notifikasi.
                                                        </p>
                                                    ) : (
                                                        group.items.slice(0, 4).map((appointment) => (
                                                            <div
                                                                key={appointment.id}
                                                                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-3"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-semibold text-slate-700">
                                                                        {appointment.patient_name || 'Pasien'}
                                                                    </p>
                                                                    <p className="mt-1 text-xs text-slate-400">
                                                                        {appointment.queue_number}
                                                                    </p>
                                                                </div>
                                                                <ArrowRight
                                                                    size={16}
                                                                    className="shrink-0 text-slate-300"
                                                                />
                                                            </div>
                                                        ))
                                                    )}

                                                    {group.items.length > 4 && (
                                                        <p className="text-center text-xs text-slate-400">
                                                            Dan {group.items.length - 4} pasien lainnya.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-bold text-slate-800">
                                            Jadwal Operasional
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Waktu pelayanan dan kapasitas antrean harian.
                                        </p>
                                    </div>
                                    <CalendarDays
                                        size={22}
                                        className="text-[#315D80]"
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                                            Sesi Pertama
                                        </p>
                                        <h4 className="mt-2 text-2xl font-bold text-[#173653]">
                                            16.00 – 17.15
                                        </h4>
                                        <p className="mt-2 text-sm text-slate-600">
                                            6 slot pelayanan · 15 menit per pasien
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                                            Sesi Kedua
                                        </p>
                                        <h4 className="mt-2 text-2xl font-bold text-[#173653]">
                                            20.00 – 21.45
                                        </h4>
                                        <p className="mt-2 text-sm text-slate-600">
                                            8 slot pelayanan · 15 menit per pasien
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-xs text-slate-400">
                                    Pelayanan tersedia setiap hari sesuai jadwal operasional Terapi Ori.
                                </p>
                            </section>

                            <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="border-b border-slate-100 px-6 py-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="font-bold text-slate-800">
                                                Manajemen Antrean Pasien
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Kelola jadwal, cari pasien, dan perbarui status kunjungan.
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#315D80]">
                                            {filteredAppointments.length} dari {appointments.length} jadwal
                                        </span>
                                    </div>
                                </div>

                                <div className="grid gap-3 border-b border-slate-100 bg-slate-50/70 p-5 md:grid-cols-[1.5fr_1fr_1fr_auto]">
                                    <div className="relative">
                                        <Search
                                            size={17}
                                            className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(event) => setSearch(event.target.value)}
                                            placeholder="Nama pasien atau nomor antrean..."
                                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm outline-none transition focus:border-[#527DA2] focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <input
                                        type="date"
                                        value={filterDate}
                                        onChange={(event) => setFilterDate(event.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#527DA2] focus:ring-2 focus:ring-blue-100"
                                    />

                                    <select
                                        value={filterStatus}
                                        onChange={(event) => setFilterStatus(event.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#527DA2] focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="Semua">Semua Status</option>
                                        <option value="Menunggu">Menunggu</option>
                                        <option value="Sedang Dilayani">Sedang Dilayani</option>
                                        <option value="Selesai">Selesai</option>
                                        <option value="Tidak Hadir">Tidak Hadir</option>
                                        <option value="Dibatalkan">Dibatalkan</option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setFilterDate('');
                                            setFilterStatus('Semua');
                                        }}
                                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                                    >
                                        Reset Filter
                                    </button>
                                </div>

                                {actionError && (
                                    <div className="mx-5 mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                        <p>{actionError}</p>
                                        <button
                                            onClick={() => setActionError('')}
                                            className="ml-auto shrink-0"
                                            aria-label="Tutup pesan"
                                        >
                                            ×
                                        </button>
                                    </div>
                                )}

                                {filteredAppointments.length === 0 ? (
                                    <div className="px-6 py-14 text-center">
                                        <CalendarDays
                                            size={34}
                                            className="mx-auto text-slate-300"
                                        />
                                        <p className="mt-3 font-medium text-slate-600">
                                            Data pertemuan tidak ditemukan.
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            Coba ubah kata kunci atau filter pencarian.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[1050px] text-left text-sm">
                                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                                <tr>
                                                    <th className="px-5 py-4 font-semibold">Nomor Antrean</th>
                                                    <th className="px-5 py-4 font-semibold">Nama Pasien</th>
                                                    <th className="px-5 py-4 font-semibold">Tanggal</th>
                                                    <th className="px-5 py-4 font-semibold">Waktu</th>
                                                    <th className="px-5 py-4 font-semibold">Status</th>
                                                    <th className="px-5 py-4 font-semibold">Ubah Status</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-slate-100">
                                                {filteredAppointments.map((appointment) => {
                                                    const paid = Boolean(appointment.payment);
                                                    const options =
                                                        allowedTransitions[appointment.status] ??
                                                        [appointment.status];

                                                    return (
                                                        <tr
                                                            key={appointment.id}
                                                            className="transition hover:bg-slate-50/70"
                                                        >
                                                            <td className="px-5 py-4 font-semibold text-[#315D80]">
                                                                {appointment.queue_number || '-'}
                                                            </td>

                                                            <td className="px-5 py-4 font-medium text-slate-800">
                                                                {appointment.patient_name || '-'}
                                                            </td>

                                                            <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                                                                {formatDate(appointment.appointment_date)}
                                                            </td>

                                                            <td className="px-5 py-4 text-slate-600">
                                                                {appointment.appointment_time?.slice(0, 5) || '-'}
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                <span
                                                                    className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(appointment.status)}`}
                                                                >
                                                                    {appointment.status}
                                                                </span>
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                {paid ? (
                                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                                                        <CheckCircle2 size={15} />
                                                                        Status terkunci
                                                                    </span>
                                                                ) : (
                                                                    <select
                                                                        value={appointment.status}
                                                                        disabled={updatingId === appointment.id}
                                                                        onChange={(event) =>
                                                                            handleStatusChange(
                                                                                appointment,
                                                                                event.target.value as AppointmentStatus,
                                                                            )
                                                                        }
                                                                        className="max-w-[175px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#527DA2] focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
                                                                    >
                                                                        {options.map((status) => (
                                                                            <option key={status} value={status}>
                                                                                {status}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                )}

                                                                {updatingId === appointment.id && (
                                                                    <RefreshCw
                                                                        size={14}
                                                                        className="mt-1 animate-spin text-[#315D80]"
                                                                    />
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>

                            <footer className="py-8 text-center text-xs text-slate-400">
                                Terapi Ori · Sistem Informasi Pendaftaran, Penjadwalan, dan Manajemen Antrean Pasien
                            </footer>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
