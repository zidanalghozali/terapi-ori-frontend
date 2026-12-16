import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Menu, X } from 'lucide-react';

export default function Welcome() {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        document.title = 'Terapi Ori - Beranda';
    }, []);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#F5F7FB] text-slate-800">
            {/* NAVBAR */}
            <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
                    <Link to="/" onClick={closeMenu} className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173653] text-lg font-bold text-white sm:h-11 sm:w-11">
                            TO
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-[#173653] sm:text-lg">
                                Terapi Ori
                            </h1>
                            <p className="text-xs text-slate-500">Layanan Terapi</p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                        <Link to="/" className="font-bold text-[#173653]">Beranda</Link>
                        <Link to="/tentang-kami" className="transition hover:text-[#173653]">Tentang Kami</Link>
                        <Link to="/jadwal" className="transition hover:text-[#173653]">Jadwal</Link>
                        <Link to="/pendaftaran" className="transition hover:text-[#173653]">Pendaftaran</Link>
                    </nav>

                    <Link
                        to="/login"
                        className="hidden rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244968] md:inline-flex"
                    >
                        Login Admin / Pasien
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        aria-expanded={menuOpen}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#173653] transition hover:bg-slate-100 md:hidden"
                    >
                        {menuOpen ? <X size={23} /> : <Menu size={23} />}
                    </button>
                </div>

                {menuOpen && (
                    <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden sm:px-6">
                        <div className="flex flex-col gap-1 text-sm font-medium">
                            <Link to="/" onClick={closeMenu} className="rounded-xl bg-[#173653]/5 px-4 py-3 font-bold text-[#173653]">
                                Beranda
                            </Link>
                            <Link to="/tentang-kami" onClick={closeMenu} className="rounded-xl px-4 py-3 hover:bg-slate-100">
                                Tentang Kami
                            </Link>
                            <Link to="/jadwal" onClick={closeMenu} className="rounded-xl px-4 py-3 hover:bg-slate-100">
                                Jadwal
                            </Link>
                            <Link to="/pendaftaran" onClick={closeMenu} className="rounded-xl px-4 py-3 hover:bg-slate-100">
                                Pendaftaran
                            </Link>
                            <Link to="/login" onClick={closeMenu} className="mt-2 rounded-xl bg-[#173653] px-4 py-3 text-center font-semibold text-white hover:bg-[#244968]">
                                Login Admin / Pasien
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main>
                {/* HERO */}
                <section className="overflow-hidden bg-white">
                    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-12 md:py-28">
                        <div>
                            <span className="inline-flex rounded-full border border-[#173653]/10 bg-[#173653]/5 px-4 py-2 text-xs font-semibold text-[#173653] sm:text-sm">
                                Selamat Datang di Terapi Ori
                            </span>

                            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#173653] sm:mt-6 sm:text-4xl md:text-5xl">
                                Pelayanan Terapi dengan
                                <span className="text-[#315D80]">
                                    {' '}Sistem Pendaftaran Online
                                </span>
                            </h2>

                            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
                                Terapi Ori menyediakan layanan terapi dengan sistem
                                pendaftaran dan penjadwalan agar pasien dapat memilih
                                waktu kunjungan sebelum datang.
                            </p>

                            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">
                                <Link to="/pendaftaran" className="inline-flex w-full items-center justify-center rounded-xl bg-[#173653] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#244968] sm:w-auto sm:text-base">
                                    Daftar Sekarang
                                </Link>
                                <Link to="/jadwal" className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-[#173653] hover:bg-[#173653]/5 hover:text-[#173653] sm:w-auto sm:text-base">
                                    Lihat Jadwal
                                </Link>
                                <Link to="/login" className="inline-flex w-full items-center justify-center rounded-xl border border-[#173653]/30 px-6 py-3.5 text-sm font-semibold text-[#173653] transition hover:bg-[#173653]/5 sm:w-auto sm:text-base">
                                    Login Admin / Pasien
                                </Link>
                            </div>
                        </div>

                        <div className="relative min-w-0">
                            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-blue-200/60 blur-3xl" />
                            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-slate-300/70 blur-3xl" />

                            <div className="relative rounded-3xl bg-gradient-to-br from-[#173653] to-[#315D80] p-6 text-white shadow-xl shadow-[#173653]/15 sm:p-8 md:p-10">
                                <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl font-bold sm:mb-10 sm:h-16 sm:w-16">
                                    TO
                                </div>
                                <p className="text-xs font-medium tracking-wider text-blue-100 sm:text-sm">
                                    INFORMASI LAYANAN
                                </p>
                                <h3 className="mt-3 text-2xl font-bold sm:text-3xl">
                                    Satu Layanan,<br />Jadwal Lebih Teratur.
                                </h3>
                                <p className="mt-4 text-sm leading-7 text-blue-100 sm:text-base">
                                    Pasien dapat melakukan pendaftaran dan memilih
                                    jadwal kunjungan sesuai slot yang tersedia.
                                </p>

                                <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4">
                                    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4">
                                        <p className="text-2xl font-bold sm:text-3xl">15</p>
                                        <p className="mt-1 text-xs text-blue-100 sm:text-sm">Menit per slot</p>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4">
                                        <p className="text-2xl font-bold sm:text-3xl">14</p>
                                        <p className="mt-1 text-xs text-blue-100 sm:text-sm">Slot per hari</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* TENTANG KAMI */}
                <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
                    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-[#315D80] sm:text-sm">
                                Tentang Kami
                            </span>
                            <h2 className="mt-3 text-2xl font-bold text-[#173653] sm:text-3xl md:text-4xl">
                                Mengenal Terapi Ori
                            </h2>
                            <p className="mt-5 text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
                                Terapi Ori merupakan layanan terapi yang menggunakan
                                metode aliran listrik secara langsung antara praktisi
                                dan pasien. Prosedur, keamanan, dan kesesuaian terapi
                                perlu dikonsultasikan terlebih dahulu dengan praktisi.
                            </p>
                            <Link to="/tentang-kami" className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-[#173653] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#244968] sm:mt-7 sm:w-auto sm:text-base">
                                Selengkapnya Tentang Kami
                            </Link>
                        </div>

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 md:p-12">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#173653] text-2xl font-bold text-white shadow-sm sm:h-16 sm:w-16">
                                TO
                            </div>
                            <h3 className="mt-5 text-xl font-bold text-[#173653] sm:mt-6 sm:text-2xl">
                                Pelayanan Terorganisir
                            </h3>
                            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                                Sistem informasi berbasis web membantu proses
                                pendaftaran, penjadwalan, dan pengelolaan antrean
                                pasien menjadi lebih terstruktur.
                            </p>
                        </div>
                    </div>
                </section>

                {/* JADWAL OPERASIONAL */}
                <section className="border-y border-slate-200 bg-white px-4 py-14 sm:px-6 sm:py-20">
                    <div className="mx-auto max-w-7xl">
                        <div className="text-center">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#315D80] sm:text-sm">
                                Waktu Pelayanan
                            </span>
                            <h2 className="mt-3 text-2xl font-bold text-[#173653] sm:text-3xl md:text-4xl">
                                Jadwal Operasional
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                                Pelayanan tersedia setiap hari, Senin sampai Minggu.
                            </p>
                        </div>

                        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2">
                            <div className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-6 shadow-sm transition hover:shadow-md sm:p-8">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                    <Clock size={22} />
                                </div>
                                <p className="mt-4 text-sm font-semibold text-[#315D80]">Sesi Pertama</p>
                                <p className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                                    16.00 – 17.15
                                </p>
                                <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                                    6 slot pasien, masing-masing 15 menit
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-6 shadow-sm transition hover:shadow-md sm:p-8">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-[#173653]/5 text-[#173653]">
                                    <Clock size={22} />
                                </div>
                                <p className="mt-4 text-sm font-semibold text-[#315D80]">Sesi Kedua</p>
                                <p className="mt-2 text-2xl font-bold text-[#173653] sm:text-3xl">
                                    20.00 – 21.45
                                </p>
                                <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                                    8 slot pasien, masing-masing 15 menit
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 text-center sm:mt-10">
                            <Link to="/jadwal" className="inline-flex w-full items-center justify-center rounded-xl border border-[#173653] px-6 py-3 text-sm font-semibold text-[#173653] transition hover:bg-[#173653] hover:text-white sm:w-auto sm:text-base">
                                Lihat Informasi Jadwal Lengkap
                            </Link>
                        </div>
                    </div>
                </section>

                {/* PENDAFTARAN */}
                <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
                    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#173653] to-[#315D80] px-5 py-10 text-center text-white shadow-lg shadow-[#173653]/10 sm:px-8 sm:py-12 md:px-16 md:py-16">
                        <h2 className="text-2xl font-bold sm:text-3xl">
                            Ingin Melakukan Pendaftaran?
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
                            Pasien dapat melakukan pendaftaran secara online dan
                            memilih jadwal kunjungan yang masih tersedia. Silakan
                            isi formulir pendaftaran sebelum datang ke tempat pelayanan.
                        </p>
                        <Link to="/pendaftaran" className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#173653] shadow-sm transition hover:bg-blue-50 sm:mt-8 sm:w-auto sm:text-base">
                            Daftar Sekarang
                        </Link>
                    </div>
                </section>
            </main>

            {/* FOOTER */}
            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-center sm:px-6 sm:py-8 md:flex-row md:items-center md:justify-between md:text-left">
                    <div className="flex items-center justify-center gap-2 md:justify-start">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#173653] text-xs font-bold text-white">
                            TO
                        </div>
                        <p className="font-bold text-[#173653]">Terapi Ori</p>
                    </div>
                    <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                        © {new Date().getFullYear()} Terapi Ori. Seluruh hak cipta dilindungi.
                    </p>
                </div>
            </footer>
        </div>
    );
}
