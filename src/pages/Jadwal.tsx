import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock3, ArrowRight } from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';
import { getAvailableTimesApi } from '../lib/api';

function getTodayString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export default function Jadwal() {
    const [selectedDate, setSelectedDate] = useState(getTodayString());
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.title = 'Jadwal Operasional - Terapi Ori';
    }, []);

    useEffect(() => {
        let active = true;
        async function fetchTimes() {
            setLoading(true);
            try {
                const res = await getAvailableTimesApi(selectedDate);
                if (!active) return;
                setAvailableTimes(res.availableTimes || []);
                setMessage(res.message || '');
            } catch {
                if (!active) return;
                setAvailableTimes([]);
                setMessage('Gagal memuat jadwal tersedia.');
            } finally {
                if (active) setLoading(false);
            }
        }
        if (selectedDate) {
            void fetchTimes();
        }
        return () => {
            active = false;
        };
    }, [selectedDate]);

    return (
        <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
            <PublicNavbar />

            <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
                    <span className="inline-flex rounded-full bg-[#173653]/5 px-4 py-1.5 text-xs font-semibold text-[#173653]">
                        Informasi Jam Layanan
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold text-[#173653]">
                        Jadwal Operasional Terapi Ori
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Pilih tanggal di bawah untuk melihat slot waktu yang
                        masih tersedia.
                    </p>

                    <div className="mt-8 grid gap-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5">
                            <div className="flex items-center gap-2 text-sm font-bold text-[#173653]">
                                <Clock3 size={18} />
                                Sesi Sore
                            </div>
                            <p className="mt-2 text-lg font-bold text-slate-800">
                                16:00 – 17:15 WIB
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Interval 15 menit per sesi
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5">
                            <div className="flex items-center gap-2 text-sm font-bold text-[#173653]">
                                <Clock3 size={18} />
                                Sesi Malam
                            </div>
                            <p className="mt-2 text-lg font-bold text-slate-800">
                                20:00 – 21:45 WIB
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Interval 15 menit per sesi
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-100 pt-8">
                        <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#173653]">
                            <CalendarDays size={18} />
                            Cek Ketersediaan Tanggal
                        </label>
                        <input
                            type="date"
                            min={getTodayString()}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full max-w-xs rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#173653] focus:outline-none"
                        />

                        {loading ? (
                            <p className="mt-4 text-sm text-slate-500">
                                Memeriksa ketersediaan jadwal...
                            </p>
                        ) : (
                            <>
                                {message && (
                                    <p className="mt-4 text-sm text-slate-600">
                                        {message}
                                    </p>
                                )}

                                {availableTimes.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2.5">
                                        {availableTimes.map((time) => (
                                            <span
                                                key={time}
                                                className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-[#173653]"
                                            >
                                                {time} WIB
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div className="mt-8 flex justify-end">
                        <Link
                            to="/pendaftaran"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#234D75]"
                        >
                            Lanjut ke Pendaftaran
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
