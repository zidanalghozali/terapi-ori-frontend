import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import {
    getAdminHistoryApi,
    type AdminHistoryAppointment,
} from '../lib/api';

const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(n);

export default function AdminHistory() {
    const [appointments, setAppointments] = useState<AdminHistoryAppointment[]>(
        [],
    );
    const [stats, setStats] = useState({
        totalVisits: 0,
        completedVisits: 0,
        absentVisits: 0,
        cancelledVisits: 0,
        totalRevenue: 0,
    });
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('Semua');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await getAdminHistoryApi({ search, status });
                setAppointments(res.appointments);
                setStats(res.statistics);
            } finally {
                setLoading(false);
            }
        }, 250);
        return () => clearTimeout(timer);
    }, [search, status]);

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#173653]">
                        Riwayat Kunjungan
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Seluruh riwayat pertemuan dan status pembayaran pasien.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-500">Total Kunjungan</p>
                        <p className="mt-2 text-2xl font-bold text-[#173653]">
                            {stats.totalVisits}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-500">Selesai</p>
                        <p className="mt-2 text-2xl font-bold text-emerald-700">
                            {stats.completedVisits}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-500">Tidak Hadir</p>
                        <p className="mt-2 text-2xl font-bold text-amber-700">
                            {stats.absentVisits}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-500">Total Pendapatan</p>
                        <p className="mt-2 text-2xl font-bold text-[#173653]">
                            {formatRupiah(stats.totalRevenue)}
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute top-3 left-3.5 size-4 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama pasien atau antrean..."
                                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFD] py-2 pr-4 pl-10 text-sm"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"
                        >
                            <option value="Semua">Semua Status</option>
                            <option value="Menunggu">Menunggu</option>
                            <option value="Sedang Dilayani">
                                Sedang Dilayani
                            </option>
                            <option value="Selesai">Selesai</option>
                            <option value="Tidak Hadir">Tidak Hadir</option>
                            <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {loading ? (
                        <div className="p-8 text-center text-sm text-slate-500">
                            Memuat riwayat...
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-[#F8FAFD] text-xs font-semibold text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3">Antrean</th>
                                        <th className="px-5 py-3">Pasien</th>
                                        <th className="px-5 py-3">Jadwal</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3">Pembayaran</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {appointments.map((a) => (
                                        <tr key={a.id}>
                                            <td className="px-5 py-3.5 font-semibold text-[#173653]">
                                                {a.queue_number || '-'}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    to={`/patients/${a.patient_id}`}
                                                    className="font-semibold text-[#173653] hover:underline"
                                                >
                                                    {a.patient_name}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600">
                                                {a.appointment_date}{' '}
                                                {a.appointment_time.slice(0, 5)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {a.status}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {a.payment
                                                    ? `${a.payment.method} (${a.payment.status})`
                                                    : 'Belum dicatat'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </AdminSidebarLayout>
    );
}
