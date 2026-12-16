import { useNavigate } from 'react-router-dom';
import {
    CalendarDays,
    HeartPulse,
    LogOut,
    UserRound,
} from 'lucide-react';

export default function PatientDashboard() {
    const navigate = useNavigate();

    const storedUser = sessionStorage.getItem('auth_user');
    const user = storedUser ? JSON.parse(storedUser) : null;

    const handleLogout = () => {
        sessionStorage.removeItem('auth_token');
        sessionStorage.removeItem('auth_user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-[#F5F7FB]">
            <header className="bg-[#173653] px-6 py-5 text-white shadow-lg">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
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
                        className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium transition hover:bg-white/20"
                    >
                        <LogOut size={17} />
                        Keluar
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-10">
                <div className="mb-8">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#315D80]">
                        <HeartPulse size={18} />
                        Dashboard Pasien
                    </div>

                    <h2 className="text-3xl font-bold text-slate-800">
                        Halo, {user?.name || 'Pasien'}!
                    </h2>

                    <p className="mt-2 text-slate-500">
                        Selamat datang di portal pasien Terapi Ori.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                            <CalendarDays size={25} />
                        </div>
                        <h3 className="font-bold text-slate-800">
                            Jadwal Terapi
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Lihat jadwal terapi dan informasi kunjungan Anda.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653]">
                            <UserRound size={25} />
                        </div>
                        <h3 className="font-bold text-slate-800">
                            Profil Pasien
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Informasi akun dan data profil pasien Anda.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
