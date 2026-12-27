import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import { getAdminCalendarApi } from '../lib/api';

function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function AdminCalendar() {
    const [month, setMonth] = useState(getCurrentMonth());
    const [appointments, setAppointments] = useState<
        {
            id: number;
            patient_id: number;
            patient_name: string;
            appointment_date: string;
            appointment_time: string;
            queue_number: string | null;
            status: string;
        }[]
    >([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getAdminCalendarApi(month)
            .then((res) => setAppointments(res.appointments))
            .finally(() => setLoading(false));
    }, [month]);

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[#173653]">
                            Kalender Jadwal
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Daftar jadwal kunjungan pasien per bulan.
                        </p>
                    </div>
                    <input
                        type="month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Memuat jadwal bulan {month}...
                    </div>
                ) : appointments.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {appointments.map((a) => (
                            <Link
                                key={a.id}
                                to={`/patients/${a.patient_id}`}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173653]">
                                        <CalendarDays size={15} />
                                        {a.appointment_date}
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                                        {a.status}
                                    </span>
                                </div>
                                <p className="mt-3 text-lg font-bold text-[#173653]">
                                    {a.patient_name}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Pukul {a.appointment_time.slice(0, 5)} WIB •{' '}
                                    {a.queue_number || '-'}
                                </p>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                        Belum ada jadwal kunjungan pada bulan ini.
                    </div>
                )}
            </main>
        </AdminSidebarLayout>
    );
}
