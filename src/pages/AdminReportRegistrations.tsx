import { useEffect, useState } from 'react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import { getAdminReportRegistrationsApi } from '../lib/api';

export default function AdminReportRegistrations() {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [patients, setPatients] = useState<
        {
            id: number;
            name: string;
            whatsapp: string;
            queue_number: string | null;
            appointment_date: string | null;
            appointment_time: string;
            status: string;
        }[]
    >([]);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        getAdminReportRegistrationsApi({
            start_date: startDate || undefined,
            end_date: endDate || undefined,
        }).then((res) => {
            setPatients(res.patients);
            setTotal(res.totalPatients);
        });
    }, [startDate, endDate]);

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[#173653]">
                            Laporan Pendaftaran
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Total kunjungan tercatat: {total}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-[#F8FAFD] text-xs font-semibold text-slate-500 uppercase">
                                <tr>
                                    <th className="px-5 py-3">Antrean</th>
                                    <th className="px-5 py-3">Nama Pasien</th>
                                    <th className="px-5 py-3">WhatsApp</th>
                                    <th className="px-5 py-3">Jadwal</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {patients.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-5 py-3.5 font-semibold text-[#173653]">
                                            {p.queue_number || '-'}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.name}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.whatsapp}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.appointment_date}{' '}
                                            {p.appointment_time.slice(0, 5)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </AdminSidebarLayout>
    );
}
