import { useEffect, useState } from 'react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import { getAdminReportFinanceApi } from '../lib/api';

const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(n);

export default function AdminReportFinance() {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [payments, setPayments] = useState<
        {
            id: number;
            receipt_number: string | null;
            amount: number;
            method: string;
            paid_at: string | null;
            patient_name: string;
            queue_number: string;
        }[]
    >([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalTransactions, setTotalTransactions] = useState(0);

    useEffect(() => {
        getAdminReportFinanceApi({
            start_date: startDate || undefined,
            end_date: endDate || undefined,
        }).then((res) => {
            setPayments(res.payments);
            setTotalRevenue(res.totalRevenue);
            setTotalTransactions(res.totalTransactions);
        });
    }, [startDate, endDate]);

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[#173653]">
                            Laporan Keuangan
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {totalTransactions} transaksi lunas • Total:{' '}
                            <span className="font-bold text-[#173653]">
                                {formatRupiah(totalRevenue)}
                            </span>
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
                                    <th className="px-5 py-3">Kuitansi</th>
                                    <th className="px-5 py-3">Pasien</th>
                                    <th className="px-5 py-3">Metode</th>
                                    <th className="px-5 py-3">Nominal</th>
                                    <th className="px-5 py-3">Tanggal Bayar</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {payments.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-5 py-3.5 font-semibold text-[#173653]">
                                            {p.receipt_number || '-'}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.patient_name}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {p.method}
                                        </td>
                                        <td className="px-5 py-3.5 font-bold text-emerald-700">
                                            {formatRupiah(p.amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-500">
                                            {p.paid_at
                                                ? new Date(
                                                      p.paid_at,
                                                  ).toLocaleString('id-ID')
                                                : '-'}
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
