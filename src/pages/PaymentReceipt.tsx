import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { getPaymentReceiptApi, type ReceiptResponse } from '../lib/api';

const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(n);

export default function PaymentReceipt() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [receipt, setReceipt] = useState<ReceiptResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        getPaymentReceiptApi(Number(id))
            .then(setReceipt)
            .catch(() => navigate('/login'))
            .finally(() => setLoading(false));
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] text-sm text-slate-500">
                Memuat kuitansi...
            </div>
        );
    }

    if (!receipt) return null;

    const { payment, isAdmin } = receipt;

    return (
        <div className="min-h-screen bg-[#F5F7FB] px-4 py-10">
            <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="mb-6 flex items-center justify-between print:hidden">
                    <Link
                        to={isAdmin ? '/dashboard' : '/dashboard-pasien'}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#173653]"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-4 py-2 text-xs font-semibold text-white"
                    >
                        <Printer size={15} />
                        Cetak Kuitansi
                    </button>
                </div>

                <div className="border-b border-slate-200 pb-5">
                    <h1 className="text-2xl font-bold text-[#173653]">
                        Kuitansi Pembayaran Terapi Ori
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Nomor: {payment.receipt_number || '-'}
                    </p>
                </div>

                <div className="mt-6 space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Nama Pasien</span>
                        <span className="font-semibold text-[#173653]">
                            {payment.appointment?.patient?.name || '-'}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Nomor Antrean</span>
                        <span className="font-semibold">
                            {payment.appointment?.queue_number || '-'}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Metode</span>
                        <span className="font-semibold">{payment.method}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Status</span>
                        <span className="font-bold text-emerald-700">
                            {payment.status}
                        </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                        <span className="font-bold text-[#173653]">
                            Total Dibayar
                        </span>
                        <span className="font-bold text-[#173653]">
                            {formatRupiah(payment.amount)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
