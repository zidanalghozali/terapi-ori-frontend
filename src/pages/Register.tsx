import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, HeartPulse, ShieldCheck } from 'lucide-react';
import { registerApi } from '../lib/api';

export default function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        whatsapp: '',
        gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
        birth_date: '',
        address: '',
        password: '',
        password_confirmation: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await registerApi(form);
            sessionStorage.setItem('auth_token', response.token);
            sessionStorage.setItem('auth_user', JSON.stringify(response.user));
            navigate('/dashboard-pasien');
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Registrasi gagal. Periksa kembali data Anda.',
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-10">
            <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 md:grid md:grid-cols-5">
                <div className="relative hidden flex-col justify-between overflow-hidden bg-[#173653] p-8 text-white md:col-span-2 md:flex">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-base font-bold text-[#173653]">
                                TO
                            </div>
                            <div>
                                <p className="font-bold">Terapi Ori</p>
                                <p className="text-xs text-blue-100">
                                    Registrasi Pasien
                                </p>
                            </div>
                        </Link>
                    </div>

                    <div className="py-10">
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                            <HeartPulse size={30} />
                        </div>
                        <h1 className="text-2xl font-bold leading-snug">
                            Buat Akun Pasien Terapi Ori
                        </h1>
                        <p className="mt-3 text-sm leading-6 text-blue-100">
                            Setelah mendaftar, Anda dapat memilih jadwal
                            kunjungan terapi, memantau antrean, dan melihat
                            kuitansi pembayaran secara online.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-blue-100">
                        <ShieldCheck size={16} />
                        Data pribadi Anda tersimpan dengan aman
                    </div>
                </div>

                <div className="px-6 py-8 sm:px-10 md:col-span-3">
                    <Link
                        to="/"
                        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#173653]"
                    >
                        <ArrowLeft size={16} />
                        Kembali ke Beranda
                    </Link>

                    <h2 className="text-2xl font-bold text-[#173653]">
                        Daftar Akun Pasien
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Lengkapi identitas Anda untuk membuat akun baru.
                    </p>

                    {error && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm whitespace-pre-line text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Nomor WhatsApp
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.whatsapp}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            whatsapp: e.target.value,
                                        })
                                    }
                                    placeholder="0812..."
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Jenis Kelamin
                                </label>
                                <select
                                    value={form.gender}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            gender: e.target.value as
                                                | 'Laki-laki'
                                                | 'Perempuan',
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                >
                                    <option value="Laki-laki">Laki-laki</option>
                                    <option value="Perempuan">Perempuan</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Tanggal Lahir
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={form.birth_date}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            birth_date: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                Alamat Lengkap
                            </label>
                            <textarea
                                rows={2}
                                required
                                value={form.address}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        address: e.target.value,
                                    })
                                }
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#173653] focus:outline-none"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        minLength={8}
                                        value={form.password}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                password: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-[#173653] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute right-3 top-2.5 text-slate-400"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Konfirmasi Password
                                </label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    minLength={8}
                                    value={form.password_confirmation}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            password_confirmation:
                                                e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-[#173653] py-3 text-sm font-semibold text-white transition hover:bg-[#244968] disabled:opacity-60"
                        >
                            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Sudah memiliki akun?{' '}
                        <Link
                            to="/login"
                            className="font-semibold text-[#173653] hover:underline"
                        >
                            Masuk di sini
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
