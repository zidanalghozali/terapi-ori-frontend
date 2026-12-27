import { Link } from 'react-router-dom';
import { HelpCircle, Clock3, CreditCard, CalendarPlus } from 'lucide-react';
import { PatientSidebarLayout } from '../components/PatientSidebarLayout';

export default function PatientHelp() {
    return (
        <PatientSidebarLayout>
            <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                            <HelpCircle size={22} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-[#173653]">
                                Pusat Bantuan Pasien
                            </h1>
                            <p className="text-sm text-slate-500">
                                Panduan singkat penggunaan layanan Terapi Ori.
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5">
                            <CalendarPlus className="size-6 text-[#173653]" />
                            <h2 className="mt-3 font-bold text-[#173653]">
                                Cara Mendaftar Kunjungan
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Buka menu Daftar Kunjungan, pilih tanggal dan
                                jam yang tersedia, lalu konfirmasi untuk
                                mendapatkan nomor antrean.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5">
                            <Clock3 className="size-6 text-[#173653]" />
                            <h2 className="mt-3 font-bold text-[#173653]">
                                Jam Operasional
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Layanan buka setiap hari pada sesi sore (16:00 –
                                17:15 WIB) dan sesi malam (20:00 – 21:45 WIB).
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5 sm:col-span-2">
                            <CreditCard className="size-6 text-[#173653]" />
                            <h2 className="mt-3 font-bold text-[#173653]">
                                Pembayaran & Kuitansi
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Setelah pertemuan berstatus Selesai, pembayaran
                                dapat dilakukan secara Tunai, QRIS, atau
                                Transfer Bank Virtual Account. Jika pembayaran
                                online kedaluwarsa, Anda dapat langsung membuat
                                ulang transaksi dari Dashboard atau Riwayat
                                Kunjungan.
                            </p>
                        </div>
                    </div>

                    <div className="mt-8">
                        <Link
                            to="/pendaftaran"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#173653] px-5 py-3 text-sm font-semibold text-white hover:bg-[#234D75]"
                        >
                            Buat Kunjungan Baru
                        </Link>
                    </div>
                </div>
            </main>
        </PatientSidebarLayout>
    );
}
