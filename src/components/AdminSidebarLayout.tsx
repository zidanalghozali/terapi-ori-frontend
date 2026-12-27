import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    CalendarDays,
    ClipboardList,
    FileText,
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    Users,
    X,
} from 'lucide-react';
import { getStoredUser, logoutApi } from '../lib/api';

const navItems = [
    { to: '/dashboard', label: 'Dashboard Admin', icon: LayoutDashboard },
    { to: '/riwayat-kunjungan', label: 'Riwayat Kunjungan', icon: History },
    { to: '/kalender-jadwal', label: 'Kalender Jadwal', icon: CalendarDays },
    { to: '/pasien', label: 'Data Pasien', icon: Users },
    {
        to: '/laporan-pendaftaran',
        label: 'Laporan Pendaftaran',
        icon: ClipboardList,
    },
    { to: '/laporan-keuangan', label: 'Laporan Keuangan', icon: FileText },
];

export function AdminSidebarLayout({ children }: { children: ReactNode }) {
    const location = useLocation();
    const navigate = useNavigate();
    const user = getStoredUser();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await logoutApi();
        } catch {
            // Ignore network failure on logout
        } finally {
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('auth_user');
            navigate('/login');
        }
    }

    return (
        <div className="min-h-screen bg-[#F5F7FB] text-slate-800 lg:flex">
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-900/45 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#1F3A56] bg-[#162D47] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#162D47]">
                            TO
                        </div>
                        <div>
                            <p className="font-bold text-white">Terapi Ori</p>
                            <p className="text-xs text-slate-300">Panel Admin</p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 space-y-1 px-3 py-4">
                    <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Menu Utama
                    </p>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active =
                            location.pathname === item.to ||
                            (item.to === '/pasien' &&
                                location.pathname.startsWith('/patients/'));

                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-white text-[#162D47] shadow-sm'
                                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </Link>
                        );
                    })}
                </div>

                <div className="border-t border-white/10 p-4">
                    <div className="mb-3 rounded-xl bg-white/5 px-3.5 py-2.5">
                        <p className="truncate text-sm font-semibold text-white">
                            {user?.name || 'Admin'}
                        </p>
                        <p className="truncate text-xs text-slate-300">
                            {user?.email || ''}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500/20"
                    >
                        <LogOut size={15} />
                        {loggingOut ? 'Keluar...' : 'Keluar'}
                    </button>
                </div>
            </aside>

            <div className="min-w-0 flex-1">
                <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#173653]"
                    >
                        <Menu size={18} />
                        Menu
                    </button>
                    <span className="text-sm font-bold text-[#173653]">
                        Terapi Ori Admin
                    </span>
                </div>
                {children}
            </div>
        </div>
    );
}
