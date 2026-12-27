import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import { MidtransPaymentBox } from '../components/MidtransPaymentBox';
import {
    addPatientAppointmentApi,
    createAdminPaymentApi,
    getAdminPatientDetailApi,
    getAvailableTimesApi,
    rescheduleAppointmentApi,
    type AdminPatientDetail,
    type PatientAppointment,
} from '../lib/api';

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function AppointmentCard({
    appointment,
    onRefresh,
}: {
    appointment: PatientAppointment;
    onRefresh: () => void;
}) {
    const [method, setMethod] = useState<'Tunai' | 'Transfer Bank' | 'QRIS'>(
        'Tunai',
    );
    const [bank, setBank] = useState('bca');
    const [processing, setProcessing] = useState(false);
    const [payError, setPayError] = useState('');

    const [showReschedule, setShowReschedule] = useState(false);
    const [resDate, setResDate] = useState('');
    const [resTime, setResTime] = useState('');
    const [resTimes, setResTimes] = useState<string[]>([]);
    const [resMsg, setResMsg] = useState('');
    const [resSaving, setResSaving] = useState(false);

    const payment = appointment.payment;
    const isPaid = payment?.status === 'Lunas';
    const isPending = payment?.status === 'Belum Dibayar';
    const canRecordPayment =
        appointment.status === 'Selesai' &&
        (!payment || (!isPaid && !isPending));
    const canReschedule =
        !payment && ['Menunggu', 'Tidak Hadir'].includes(appointment.status);

    useEffect(() => {
        if (!resDate) return;
        let active = true;
        getAvailableTimesApi(resDate)
            .then((res) => {
                if (!active) return;
                setResTimes(res.availableTimes || []);
                setResMsg(res.message || '');
            })
            .catch(() => {
                if (active) setResMsg('Gagal memuat jadwal.');
            });
        return () => {
            active = false;
        };
    }, [resDate]);

    async function handlePay(e: React.FormEvent) {
        e.preventDefault();
        setProcessing(true);
        setPayError('');
        try {
            await createAdminPaymentApi(appointment.id, {
                method,
                bank: method === 'Transfer Bank' ? bank : undefined,
            });
            onRefresh();
        } catch (err) {
            setPayError(
                err instanceof Error
                    ? err.message
                    : 'Gagal mencatat pembayaran.',
            );
        } finally {
            setProcessing(false);
        }
    }

    async function handleReschedule(e: React.FormEvent) {
        e.preventDefault();
        setResSaving(true);
        try {
            await rescheduleAppointmentApi(appointment.id, {
                appointment_date: resDate,
                appointment_time: resTime,
            });
            setShowReschedule(false);
            onRefresh();
        } catch (err) {
            setResMsg(
                err instanceof Error ? err.message : 'Gagal ubah jadwal.',
            );
        } finally {
            setResSaving(false);
        }
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500">
                        {appointment.appointment_date}
                    </p>
                    <h4 className="mt-1 text-lg font-bold text-[#173653]">
                        {appointment.appointment_time.slice(0, 5)} WIB
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                        Nomor antrean: {appointment.queue_number || '-'}
                    </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {appointment.status}
                </span>
            </div>

            {canReschedule && (
                <div className="mt-4">
                    <button
                        type="button"
                        onClick={() => setShowReschedule(!showReschedule)}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700"
                    >
                        {showReschedule ? 'Tutup Form' : 'Ubah Jadwal'}
                    </button>

                    {showReschedule && (
                        <form
                            onSubmit={handleReschedule}
                            className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                        >
                            <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                    type="date"
                                    required
                                    value={resDate}
                                    onChange={(e) => setResDate(e.target.value)}
                                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                                <select
                                    required
                                    value={resTime}
                                    onChange={(e) => setResTime(e.target.value)}
                                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                >
                                    <option value="">Pilih jam...</option>
                                    {resTimes.map((t) => (
                                        <option key={t} value={t}>
                                            {t} WIB
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {resMsg && (
                                <p className="text-xs text-slate-600">
                                    {resMsg}
                                </p>
                            )}
                            <button
                                type="submit"
                                disabled={resSaving || !resDate || !resTime}
                                className="rounded-lg bg-[#173653] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                            >
                                {resSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </form>
                    )}
                </div>
            )}

            <div className="mt-4 border-t border-slate-100 pt-4">
                <h5 className="font-semibold text-[#173653]">
                    Informasi Pembayaran
                </h5>

                {payment && (
                    <div
                        className={`mt-3 rounded-xl p-4 ${
                            isPaid
                                ? 'bg-green-50'
                                : isPending
                                  ? 'bg-amber-50'
                                  : 'bg-red-50'
                        }`}
                    >
                        <div className="flex justify-between text-sm">
                            <span>Total</span>
                            <span className="font-bold">
                                {formatCurrency(payment.amount)}
                            </span>
                        </div>
                        <p className="mt-1 text-sm">Metode: {payment.method}</p>
                        <p className="mt-1 text-sm">Status: {payment.status}</p>
                        <p className="mt-1 text-sm">
                            Kuitansi: {payment.receipt_number || '-'}
                        </p>

                        <MidtransPaymentBox
                            payment={payment}
                            onUpdated={onRefresh}
                        />

                        {isPaid && (
                            <Link
                                to={`/payments/${payment.id}/receipt`}
                                className="mt-3 inline-block rounded-lg bg-green-700 px-4 py-2 text-xs font-semibold text-white"
                            >
                                Lihat / Cetak Kuitansi
                            </Link>
                        )}
                    </div>
                )}

                {canRecordPayment && (
                    <form onSubmit={handlePay} className="mt-3 space-y-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                Metode Pembayaran
                            </label>
                            <select
                                value={method}
                                onChange={(e) =>
                                    setMethod(
                                        e.target.value as
                                            | 'Tunai'
                                            | 'Transfer Bank'
                                            | 'QRIS',
                                    )
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            >
                                <option value="Tunai">Tunai</option>
                                <option value="Transfer Bank">
                                    Transfer Bank
                                </option>
                                <option value="QRIS">QRIS</option>
                            </select>
                        </div>

                        {method === 'Transfer Bank' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Bank Virtual Account
                                </label>
                                <select
                                    value={bank}
                                    onChange={(e) => setBank(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                >
                                    <option value="bca">
                                        BCA Virtual Account
                                    </option>
                                    <option value="bni">
                                        BNI Virtual Account
                                    </option>
                                    <option value="bri">
                                        BRI Virtual Account
                                    </option>
                                    <option value="permata">
                                        Permata Virtual Account
                                    </option>
                                </select>
                            </div>
                        )}

                        {payError && (
                            <p className="text-xs font-medium text-red-600">
                                {payError}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-[#173653] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#234D75] disabled:opacity-50"
                        >
                            {processing
                                ? 'Menyimpan Pembayaran...'
                                : 'Catat Pembayaran & Buat Kuitansi'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function AdminPatientDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [patient, setPatient] = useState<AdminPatientDetail | null>(null);
    const [loading, setLoading] = useState(true);

    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [addMsg, setAddMsg] = useState('');
    const [adding, setAdding] = useState(false);

    const loadPatient = useCallback(async () => {
        if (!id) return;
        try {
            const res = await getAdminPatientDetailApi(id);
            setPatient(res.patient);
        } catch {
            navigate('/pasien');
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        void loadPatient();
    }, [loadPatient]);

    useEffect(() => {
        if (!newDate) return;
        getAvailableTimesApi(newDate).then((res) => {
            setAvailableTimes(res.availableTimes || []);
            setAddMsg(res.message || '');
        });
    }, [newDate]);

    async function handleAddAppointment(e: React.FormEvent) {
        e.preventDefault();
        if (!patient) return;
        setAdding(true);
        try {
            const res = await addPatientAppointmentApi(patient.id, {
                appointment_date: newDate,
                appointment_time: newTime,
            });
            setNewDate('');
            setNewTime('');
            setAddMsg(res.message);
            void loadPatient();
        } catch (err) {
            setAddMsg(
                err instanceof Error ? err.message : 'Gagal menambah pertemuan.',
            );
        } finally {
            setAdding(false);
        }
    }

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-[#173653]">
                        Detail Pasien
                    </h1>
                    <Link
                        to="/pasien"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                        <ArrowLeft size={15} />
                        Kembali
                    </Link>
                </div>

                {loading || !patient ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Memuat detail pasien...
                    </div>
                ) : (
                    <>
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Nama Lengkap
                                    </p>
                                    <p className="font-bold text-[#173653]">
                                        {patient.name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        WhatsApp
                                    </p>
                                    <p className="font-semibold">
                                        {patient.whatsapp}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Jenis Kelamin
                                    </p>
                                    <p className="font-semibold">
                                        {patient.gender}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Alamat
                                    </p>
                                    <p className="font-semibold">
                                        {patient.address}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <form
                            onSubmit={handleAddAppointment}
                            className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
                        >
                            <h2 className="text-lg font-bold text-[#173653]">
                                Tambah Pertemuan Baru
                            </h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <input
                                    type="date"
                                    required
                                    value={newDate}
                                    onChange={(e) => setNewDate(e.target.value)}
                                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                                />
                                <select
                                    required
                                    value={newTime}
                                    onChange={(e) => setNewTime(e.target.value)}
                                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                >
                                    <option value="">Pilih jam...</option>
                                    {availableTimes.map((t) => (
                                        <option key={t} value={t}>
                                            {t} WIB
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    disabled={adding || !newDate || !newTime}
                                    className="rounded-xl bg-[#173653] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {adding ? 'Menyimpan...' : 'Tambah Jadwal'}
                                </button>
                            </div>
                            {addMsg && (
                                <p className="mt-2 text-xs text-slate-600">
                                    {addMsg}
                                </p>
                            )}
                        </form>

                        <div className="space-y-4">
                            <h2 className="text-lg font-bold text-[#173653]">
                                Riwayat Pertemuan & Pembayaran
                            </h2>
                            {patient.appointments.map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    appointment={appointment}
                                    onRefresh={() => void loadPatient()}
                                />
                            ))}
                        </div>
                    </>
                )}
            </main>
        </AdminSidebarLayout>
    );
}
