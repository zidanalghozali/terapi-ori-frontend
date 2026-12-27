import { useState } from 'react';
import {
    Building2,
    Check,
    Copy,
    ExternalLink,
    QrCode,
    RefreshCw,
} from 'lucide-react';
import {
    checkPaymentStatusApi,
    createPatientPaymentApi,
    type PatientPayment,
} from '../lib/api';

export function MidtransPaymentBox({
    payment,
    onUpdated,
}: {
    payment: PatientPayment;
    onUpdated: () => void;
}) {
    const [checking, setChecking] = useState(false);
    const [copiedText, setCopiedText] = useState<'va' | 'qr' | null>(null);
    const [feedback, setFeedback] = useState('');

    if (payment.status !== 'Belum Dibayar') {
        return null;
    }

    const checkoutUrl = payment.payment_url || null;
    const expiresAtDate = payment.expires_at
        ? new Date(payment.expires_at)
        : null;
    const isLocallyExpired =
        expiresAtDate !== null &&
        !Number.isNaN(expiresAtDate.getTime()) &&
        expiresAtDate.getTime() <= Date.now();
    const formattedExpiresAt =
        expiresAtDate !== null && !Number.isNaN(expiresAtDate.getTime())
            ? expiresAtDate.toLocaleString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
              }) + ' WIB'
            : null;

    async function handleCheckStatus() {
        setChecking(true);
        setFeedback('');
        try {
            const res = await checkPaymentStatusApi(payment.id);
            setFeedback(res.message);
            onUpdated();
        } catch (err) {
            setFeedback(
                err instanceof Error
                    ? err.message
                    : 'Gagal memeriksa status pembayaran.',
            );
        } finally {
            setChecking(false);
        }
    }

    function handleCopy(value: string, type: 'va' | 'qr') {
        void navigator.clipboard.writeText(value);
        setCopiedText(type);
        setTimeout(() => setCopiedText(null), 2000);
    }

    return (
        <div className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-white p-4">
            {payment.method === 'QRIS' && payment.qr_code_url && (
                <div className="text-center">
                    <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#173653]">
                        <QrCode className="size-4" />
                        Pindai QRIS untuk menyelesaikan pembayaran
                    </div>

                    <img
                        src={payment.qr_code_url}
                        alt="QR Code Pembayaran QRIS"
                        className="mx-auto h-48 w-48 rounded-xl border border-slate-200 bg-white object-contain p-2"
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                handleCopy(payment.qr_code_url!, 'qr')
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                            {copiedText === 'qr' ? (
                                <>
                                    <Check className="size-3.5 text-emerald-600" />
                                    URL QR Disalin
                                </>
                            ) : (
                                <>
                                    <Copy className="size-3.5" />
                                    Salin URL QR (Sandbox)
                                </>
                            )}
                        </button>

                        <a
                            href="https://simulator.sandbox.midtrans.com/v2/qris/index"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#173653] transition hover:bg-blue-100"
                        >
                            <ExternalLink className="size-3.5" />
                            Simulator QRIS Midtrans
                        </a>
                    </div>
                </div>
            )}

            {payment.va_bank && payment.va_number && (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFD] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <Building2 className="size-4 text-[#173653]" />
                        Virtual Account {payment.va_bank}
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-base font-bold tracking-wider text-[#173653]">
                            {payment.va_number}
                        </span>

                        <button
                            type="button"
                            onClick={() => handleCopy(payment.va_number!, 'va')}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                            {copiedText === 'va' ? (
                                <>
                                    <Check className="size-3.5 text-emerald-600" />
                                    Disalin
                                </>
                            ) : (
                                <>
                                    <Copy className="size-3.5" />
                                    Salin
                                </>
                            )}
                        </button>
                    </div>

                    <div className="mt-3 flex justify-end">
                        <a
                            href="https://simulator.sandbox.midtrans.com/v2/va/index"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#173653] transition hover:bg-blue-100"
                        >
                            <ExternalLink className="size-3.5" />
                            Simulator VA Midtrans
                        </a>
                    </div>
                </div>
            )}

            {payment.midtrans_order_id && (
                <p className="text-center text-[11px] text-slate-400">
                    Order ID: {payment.midtrans_order_id}
                </p>
            )}

            {formattedExpiresAt && (
                <p
                    className={`text-center text-[11px] font-medium ${
                        isLocallyExpired ? 'text-red-600' : 'text-slate-500'
                    }`}
                >
                    {isLocallyExpired
                        ? `Waktu pembayaran berakhir pada ${formattedExpiresAt}. Klik "Cek Status Pembayaran" untuk memperbarui status.`
                        : `Berlaku hingga: ${formattedExpiresAt}`}
                </p>
            )}

            {feedback && (
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-center text-xs font-medium text-[#173653]">
                    {feedback}
                </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
                {checkoutUrl && (
                    <a
                        href={checkoutUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#173653] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#234D75]"
                    >
                        <ExternalLink className="size-3.5" />
                        Buka Halaman Pembayaran Midtrans
                    </a>
                )}

                <button
                    type="button"
                    onClick={handleCheckStatus}
                    disabled={checking}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#173653] transition hover:bg-slate-100 disabled:opacity-60"
                >
                    <RefreshCw
                        className={`size-3.5 ${checking ? 'animate-spin' : ''}`}
                    />
                    {checking ? 'Memeriksa...' : 'Cek Status Pembayaran'}
                </button>
            </div>
        </div>
    );
}

export function PatientPaymentAction({
    appointmentId,
    appointmentStatus,
    payment,
    onCreated,
}: {
    appointmentId: number;
    appointmentStatus: string;
    payment: PatientPayment | null;
    onCreated: () => void;
}) {
    const [method, setMethod] = useState<'QRIS' | 'Transfer Bank'>(
        payment?.method === 'Transfer Bank' ? 'Transfer Bank' : 'QRIS',
    );
    const [bank, setBank] = useState('bca');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');

    const canPay =
        appointmentStatus === 'Selesai' &&
        (!payment || ['Kedaluwarsa', 'Gagal'].includes(payment.status));

    if (!canPay) {
        return null;
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setProcessing(true);
        setError('');
        try {
            await createPatientPaymentApi(appointmentId, {
                method,
                bank: method === 'Transfer Bank' ? bank : undefined,
            });
            onCreated();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Gagal membuat transaksi pembayaran.',
            );
        } finally {
            setProcessing(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-3 rounded-xl border border-blue-100 bg-white p-4"
        >
            <p className="text-xs font-medium text-slate-600">
                {payment
                    ? `Pembayaran sebelumnya berstatus ${payment.status}. Silakan buat transaksi baru untuk menyelesaikan pembayaran.`
                    : 'Pertemuan telah selesai. Pilih metode pembayaran online di bawah ini.'}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Metode Pembayaran
                    </label>
                    <select
                        value={method}
                        onChange={(e) =>
                            setMethod(
                                e.target.value as 'QRIS' | 'Transfer Bank',
                            )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#173653] focus:outline-none"
                    >
                        <option value="QRIS">QRIS</option>
                        <option value="Transfer Bank">
                            Transfer Bank (Virtual Account)
                        </option>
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
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#173653] focus:outline-none"
                        >
                            <option value="bca">BCA Virtual Account</option>
                            <option value="bni">BNI Virtual Account</option>
                            <option value="bri">BRI Virtual Account</option>
                            <option value="permata">
                                Permata Virtual Account
                            </option>
                        </select>
                    </div>
                )}
            </div>

            {error && (
                <p className="text-xs font-medium text-red-600">{error}</p>
            )}

            <button
                type="submit"
                disabled={processing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173653] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#234D75] disabled:cursor-not-allowed disabled:opacity-60"
            >
                <RefreshCw
                    className={`size-3.5 ${processing ? 'animate-spin' : ''}`}
                />
                {processing
                    ? 'Membuat Transaksi...'
                    : payment
                      ? 'Buat Ulang Pembayaran'
                      : 'Bayar Sekarang'}
            </button>
        </form>
    );
}
