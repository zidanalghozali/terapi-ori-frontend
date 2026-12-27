import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock3 } from 'lucide-react';
import { PatientSidebarLayout } from '../components/PatientSidebarLayout';
import { PublicNavbar } from '../components/PublicNavbar';
import {
    bookPatientAppointmentApi,
    getAvailableTimesApi,
    getStoredUser,
} from '../lib/api';

function getTodayString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function Pendaftaran() {
    const navigate = useNavigate();
    const user = getStoredUser();

    const [appointmentDate, setAppointmentDate] = useState(getTodayString());
    const [appointmentTime, setAppointmentTime] = useState('');
    const [complaint, setComplaint] = useState('');
    const [consent, setConsent] = useState(false);

    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [scheduleMessage, setScheduleMessage] = useState('');
    const [loadingTimes, setLoadingTimes] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user?.role === 'admin') {
            navigate('/dashboard', { replace: true });
        }
    }, [user?.role, navigate]);

    useEffect(() => {
        let active = true;
        async function loadTimes() {
            if (!appointmentDate) return;
            setLoadingTimes(true);
            setAppointmentTime('');
            try {
                const res = await getAvailableTimesApi(appointmentDate);
                if (!active) return;
                setAvailableTimes(res.availableTimes || []);
                setScheduleMessage(res.message || '');
            } catch {
                if (!active) return;
                setAvailableTimes([]);
                setScheduleMessage('Gagal mengambil jadwal.');
            } finally {
                if (active) setLoadingTimes(false);
            }
        }
        void loadTimes();
        return () => {
            active = false;
        };
    }, [appointmentDate]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);
        try {
            const res = await bookPatientAppointmentApi({
                appointment_date: appointmentDate,
                appointment_time: appointmentTime,
                complaint,
                consent,
            });
            setSuccess(res.message);
            setTimeout(() => navigate('/dashboard-pasien'), 1200);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Pendaftaran gagal.',
            );
        } finally {
            setSubmitting(false);
        }
    }

    const content = (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h1 className="text-2xl font-bold text-[#173653]">
                    Pendaftaran Kunjungan Terapi
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Pilih tanggal dan jam kunjungan yang masih tersedia.
                </p>

                {!user ? (
                    <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6 text-center">
                        <p className="font-semibold text-[#173653]">
                            Silakan login atau daftar akun pasien terlebih
                            dahulu untuk membuat jadwal kunjungan.
                        </p>
                        <div className="mt-4 flex flex-wrap justify-center gap-3">
                            <Link
                                to="/login"
                                className="rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white"
                            >
                                Login Pasien
                            </Link>
                            <Link
                                to="/register"
                                className="rounded-xl border border-[#173653] bg-white px-5 py-2.5 text-sm font-semibold text-[#173653]"
                            >
                                Daftar Akun Baru
                            </Link>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        {error && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm whitespace-pre-line text-red-700">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                                <CheckCircle2 size={18} />
                                {success}
                            </div>
                        )}

                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <CalendarDays size={16} />
                                Tanggal Kunjungan
                            </label>
                            <input
                                type="date"
                                required
                                min={getTodayString()}
                                value={appointmentDate}
                                onChange={(e) =>
                                    setAppointmentDate(e.target.value)
                                }
                                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Clock3 size={16} />
                                Jam Kunjungan
                            </label>
                            {loadingTimes ? (
                                <p className="text-sm text-slate-500">
                                    Memuat jam tersedia...
                                </p>
                            ) : availableTimes.length > 0 ? (
                                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                                    {availableTimes.map((time) => (
                                        <button
                                            key={time}
                                            type="button"
                                            onClick={() =>
                                                setAppointmentTime(time)
                                            }
                                            className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                                                appointmentTime === time
                                                    ? 'border-[#173653] bg-[#173653] text-white'
                                                    : 'border-slate-200 bg-[#F8FAFD] text-slate-700 hover:border-blue-300'
                                            }`}
                                        >
                                            {time}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                                    {scheduleMessage ||
                                        'Tidak ada jadwal tersedia pada tanggal ini.'}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Keluhan (Opsional)
                            </label>
                            <textarea
                                rows={3}
                                value={complaint}
                                onChange={(e) => setComplaint(e.target.value)}
                                placeholder="Tuliskan keluhan yang ingin dikonsultasikan..."
                                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                            />
                        </div>

                        <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFD] p-4 text-sm text-slate-600">
                            <input
                                type="checkbox"
                                required
                                checked={consent}
                                onChange={(e) => setConsent(e.target.checked)}
                                className="mt-1 rounded border-slate-300"
                            />
                            <span>
                                Saya menyetujui data pendaftaran digunakan untuk
                                penjadwalan dan layanan Terapi Ori.
                            </span>
                        </label>

                        <button
                            type="submit"
                            disabled={submitting || !appointmentTime || !consent}
                            className="w-full rounded-xl bg-[#173653] py-3 text-sm font-semibold text-white transition hover:bg-[#234D75] disabled:opacity-50"
                        >
                            {submitting
                                ? 'Menyimpan Pendaftaran...'
                                : 'Daftar Kunjungan'}
                        </button>
                    </form>
                )}
            </div>
        </main>
    );

    if (user?.role === 'patient') {
        return <PatientSidebarLayout>{content}</PatientSidebarLayout>;
    }

    return (
        <div className="min-h-screen bg-[#F5F7FB]">
            <PublicNavbar />
            {content}
        </div>
    );
}
