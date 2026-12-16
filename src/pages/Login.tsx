import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Eye,
    EyeOff,
    HeartPulse,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import { loginApi } from '../lib/api';

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await loginApi(email, password);

            sessionStorage.setItem('auth_token', response.token);
            sessionStorage.setItem('auth_user', JSON.stringify(response.user));

            if (response.user.role === 'admin') {
                navigate('/dashboard');
            } else if (response.user.role === 'patient') {
                navigate('/dashboard-pasien');
            } else {
                sessionStorage.removeItem('auth_token');
                sessionStorage.removeItem('auth_user');
                setError('Role akun tidak dikenali.');
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Login gagal. Silakan coba kembali.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-10">
            <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 md:grid md:grid-cols-2">
                <div className="relative hidden flex-col justify-between overflow-hidden bg-[#173653] p-10 text-white md:flex">
                    <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#315D80]/40" />
                    <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#315D80]/30" />

                    <div className="relative z-10">
                        <Link to="/" className="inline-flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-lg font-bold text-[#173653]">
                                TO
                            </div>
                            <div>
                                <p className="text-lg font-bold">Terapi Ori</p>
                                <p className="text-sm text-blue-100">
                                    Layanan Terapi
                                </p>
                            </div>
                        </Link>
                    </div>

                    <div className="relative z-10 py-12">
                        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
                            <HeartPulse size={34} />
                        </div>
                        <h1 className="text-3xl font-bold leading-tight">
                            Selamat Datang Kembali
                        </h1>
                        <p className="mt-4 max-w-sm text-base leading-7 text-blue-100">
                            Masuk ke akun Terapi Ori untuk mengakses layanan
                            pendaftaran, jadwal terapi, dan informasi kunjungan.
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 text-sm text-blue-100">
                        <ShieldCheck size={18} />
                        Sistem Informasi Terapi Ori
                    </div>
                </div>

                <div className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12">
                    <Link
                        to="/"
                        className="mb-8 inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#173653]"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Beranda
                    </Link>

                    <div className="mb-8">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EEF5] text-[#173653] md:hidden">
                            <HeartPulse size={25} />
                        </div>

                        <p className="text-sm font-semibold uppercase tracking-wider text-[#315D80]">
                            Akun Terapi Ori
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-800">
                            Masuk ke Akun
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            Silakan masukkan email dan kata sandi untuk
                            melanjutkan.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Alamat Email
                            </label>
                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="nama@email.com"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#315D80] focus:ring-4 focus:ring-[#315D80]/10"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Kata Sandi
                            </label>
                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Masukkan kata sandi"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#315D80] focus:ring-4 focus:ring-[#315D80]/10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Tampilkan kata sandi'
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#173653]"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-[#173653] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#173653]/15 transition hover:bg-[#28547C] focus:outline-none focus:ring-4 focus:ring-[#315D80]/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-8 border-t border-slate-100 pt-6 text-center">
                        <p className="text-sm text-slate-500">
                            Belum memiliki akun pasien?
                        </p>
                        <Link
                            to="/pendaftaran"
                            className="mt-2 inline-block text-sm font-semibold text-[#28547C] transition hover:text-[#173653]"
                        >
                            Buat Akun Pasien
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
