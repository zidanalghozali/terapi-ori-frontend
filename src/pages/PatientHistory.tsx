import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    CalendarDays,
    CreditCard,
    History,
    ReceiptText,
    Search,
} from 'lucide-react';
import {
    MidtransPaymentBox,
    PatientPaymentAction,
} from '../components/MidtransPaymentBox';
import { PatientSidebarLayout } from '../components/PatientSidebarLayout';
import { getPatientDashboard, type PatientAppointment } from '../lib/api';

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function statusStyle(status: string) {
    switch (status) {
        case 'Menunggu':
            return 'bg-amber-50 text-amber-700 ring-amber-600/20';
        case 'Sedang Dilayani':
            return 'bg-blue-50 text-blue-700 ring-blue-600/20';
        case 'Selesai':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
        case 'Tidak Hadir':
            return 'bg-orange-50 text-orange-700 ring-orange-600/20';
        case 'Dibatalkan':
            return 'bg-red-50 text-red-700 ring-red-600/20';
        default:
            return 'bg-slate-100 text-slate-600 ring-slate-500/20';
    }
}

export default function PatientHistory() {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<PatientAppointment[]>([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        const token = sessionStorage.getItem('auth_token');
        if (!token) {
            navigate('/login');
            return;
        }
        try {
            const res = await getPatientDashboard();
            setAppointments(res.appointments);
        } catch {
            navigate('/login');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const filtered = useMemo(() => {
        return appointments.filter((item) => {
            const matchesStatus =
                statusFilter === 'Semua' || item.status === statusFilter;
            const q = search.toLowerCase();
            const matchesSearch =
                !q ||
                (item.queue_number || '').toLowerCase().includes(q) ||
                item.appointment_date.includes(q) ||
                item.status.toLowerCase().includes(q);
            return matchesStatus && matchesSearch;
        });
    }, [appointments, search, statusFilter]);

    return (
        <PatientSidebarLayout>
            <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#173653]">
                        Riwayat Kunjungan & Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Pantau seluruh riwayat terapi dan selesaikan tagihan
                        pembayaran Anda.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="relative">
                        <Search className="absolute top-3.5 left-3.5 size-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nomor antrean, tanggal, atau status..."
                            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm focus:border-[#173653] focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                        {[
                            'Semua',
                            'Menunggu',
                            'Sedang Dilayani',
                            'Selesai',
                            'Tidak Hadir',
                            'Dibatalkan',
                        ].map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setStatusFilter(status)}
                                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                                    statusFilter === status
                                        ? 'bg-[#173653] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-blue-50'
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Memuat riwayat kunjungan...
                    </div>
                ) : filtered.length > 0 ? (
                    <div className="space-y-4">
                        {filtered.map((appointment) => (
                            <article
                                key={appointment.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                                            <CalendarDays size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#173653]">
                                                {appointment.appointment_date}
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                Pukul{' '}
                                                {appointment.appointment_time.slice(
                                                    0,
                                                    5,
                                                )}{' '}
                                                WIB
                                            </p>
                                            <p className="mt-1 text-xs font-semibold text-[#1E4770]">
                                                Antrean:{' '}
                                                {appointment.queue_number ||
                                                    '—'}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle(appointment.status)}`}
                                    >
                                        {appointment.status}
                                    </span>
                                </div>

                                <div className="mt-4 rounded-xl border border-slate-200 bg-[#F8FAFD] p-4">
                                    <div className="flex items-center gap-2 text-sm font-bold text-[#173653]">
                                        <CreditCard size={16} />
                                        Informasi Pembayaran
                                    </div>

                                    {appointment.payment ? (
                                        <div className="mt-3 space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">
                                                    Jumlah
                                                </span>
                                                <span className="font-bold text-[#173653]">
                                                    {formatCurrency(
                                                        appointment.payment
                                                            .amount,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">
                                                    Metode
                                                </span>
                                                <span className="font-medium">
                                                    {appointment.payment.method}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">
                                                    Status
                                                </span>
                                                <span
                                                    className={`font-semibold ${
                                                        appointment.payment
                                                            .status === 'Lunas'
                                                            ? 'text-emerald-700'
                                                            : appointment
                                                                    .payment
                                                                    .status ===
                                                                'Belum Dibayar'
                                                              ? 'text-amber-700'
                                                              : 'text-red-700'
                                                    }`}
                                                >
                                                    {appointment.payment.status}
                                                </span>
                                            </div>

                                            <MidtransPaymentBox
                                                payment={appointment.payment}
                                                onUpdated={() =>
                                                    void loadData()
                                                }
                                            />

                                            <PatientPaymentAction
                                                appointmentId={appointment.id}
                                                appointmentStatus={
                                                    appointment.status
                                                }
                                                payment={appointment.payment}
                                                onCreated={() =>
                                                    void loadData()
                                                }
                                            />

                                            {appointment.payment
                                                .receipt_number && (
                                                <div className="border-t border-slate-200 pt-3">
                                                    <Link
                                                        to={`/payments/${appointment.payment.id}/receipt`}
                                                        className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-4 py-2 text-xs font-semibold text-white hover:bg-[#234D75]"
                                                    >
                                                        <ReceiptText
                                                            size={15}
                                                        />
                                                        Lihat Kuitansi (
                                                        {
                                                            appointment.payment
                                                                .receipt_number
                                                        }
                                                        )
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <>
                                            <p className="mt-2 text-sm text-slate-500">
                                                {appointment.status ===
                                                'Selesai'
                                                    ? 'Pembayaran untuk kunjungan ini belum dicatat.'
                                                    : 'Pembayaran dilakukan setelah kunjungan selesai.'}
                                            </p>
                                            <PatientPaymentAction
                                                appointmentId={appointment.id}
                                                appointmentStatus={
                                                    appointment.status
                                                }
                                                payment={null}
                                                onCreated={() =>
                                                    void loadData()
                                                }
                                            />
                                        </>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                        <History className="mx-auto size-10 text-slate-300" />
                        <p className="mt-3 text-sm text-slate-500">
                            Belum ada data kunjungan yang sesuai.
                        </p>
                    </div>
                )}
            </main>
        </PatientSidebarLayout>
    );
}
