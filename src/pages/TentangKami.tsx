import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HeartPulse, ShieldCheck, Users } from 'lucide-react';
import { PublicNavbar } from '../components/PublicNavbar';

export default function TentangKami() {
    useEffect(() => {
        document.title = 'Tentang Kami - Terapi Ori';
    }, []);

    return (
        <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
            <PublicNavbar />

            <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
                <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
                    <span className="inline-flex rounded-full bg-[#173653]/5 px-4 py-1.5 text-xs font-semibold text-[#173653]">
                        Profil Layanan
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold text-[#173653] sm:text-4xl">
                        Tentang Terapi Ori
                    </h1>
                    <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
                        Terapi Ori adalah layanan terapi kesehatan yang
                        mengedepankan pelayanan terstruktur, nyaman, dan tepat
                        waktu melalui sistem pendaftaran serta antrean online.
                    </p>

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-6">
                            <HeartPulse className="size-8 text-[#173653]" />
                            <h2 className="mt-4 text-lg font-bold text-[#173653]">
                                Pelayanan Terarah
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Setiap sesi terapi dijadwalkan secara khusus
                                untuk memastikan penanganan maksimal bagi setiap
                                pasien.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-6">
                            <Users className="size-8 text-[#173653]" />
                            <h2 className="mt-4 text-lg font-bold text-[#173653]">
                                Sistem Antrean Jelas
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Pasien langsung memperoleh nomor antrean dan jam
                                kunjungan pasti setelah mendaftar.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-6">
                            <ShieldCheck className="size-8 text-[#173653]" />
                            <h2 className="mt-4 text-lg font-bold text-[#173653]">
                                Data & Pembayaran Aman
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Riwayat kunjungan dan kuitansi pembayaran
                                tercatat rapi serta mendukung pembayaran QRIS
                                maupun Transfer Bank.
                            </p>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#173653] p-6 text-white sm:p-8">
                        <div>
                            <h3 className="text-xl font-bold">
                                Siap Menjadwalkan Kunjungan?
                            </h3>
                            <p className="mt-1 text-sm text-blue-100">
                                Cek jadwal tersedia atau lakukan pendaftaran
                                online sekarang.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/jadwal"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                            >
                                Lihat Jadwal
                            </Link>
                            <Link
                                to="/pendaftaran"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#173653] transition hover:bg-blue-50"
                            >
                                <CheckCircle2 size={17} />
                                Daftar Sekarang
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
