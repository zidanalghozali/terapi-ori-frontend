import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, UserRound } from 'lucide-react';
import { PatientSidebarLayout } from '../components/PatientSidebarLayout';
import { getPatientProfileApi, updatePatientProfileApi } from '../lib/api';

export default function PatientProfilePage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        whatsapp: '',
        gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
        birth_date: '',
        address: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        async function load() {
            try {
                const res = await getPatientProfileApi();
                setForm({
                    name: res.user.name,
                    email: res.user.email,
                    whatsapp: res.patient.whatsapp,
                    gender: res.patient.gender,
                    birth_date: res.patient.birth_date || '',
                    address: res.patient.address,
                });
            } catch {
                navigate('/login');
            } finally {
                setLoading(false);
            }
        }
        void load();
    }, [navigate]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const res = await updatePatientProfileApi(form);
            sessionStorage.setItem('auth_user', JSON.stringify(res.user));
            setSuccess(res.message);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Gagal memperbarui profil.',
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <PatientSidebarLayout>
            <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#173653]">
                            <UserRound size={22} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-[#173653]">
                                Profil Pasien
                            </h1>
                            <p className="text-sm text-slate-500">
                                Perbarui data diri dan informasi kontak Anda.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="mt-6 text-sm text-slate-500">
                            Memuat profil...
                        </p>
                    ) : (
                        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm whitespace-pre-line text-red-700">
                                    {error}
                                </div>
                            )}
                            {success && (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                                    <CheckCircle2 size={18} />
                                    {success}
                                </div>
                            )}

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
                                            setForm({
                                                ...form,
                                                name: e.target.value,
                                            })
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
                                        WhatsApp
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
                                        <option value="Laki-laki">
                                            Laki-laki
                                        </option>
                                        <option value="Perempuan">
                                            Perempuan
                                        </option>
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
                                    Alamat
                                </label>
                                <textarea
                                    rows={3}
                                    required
                                    value={form.address}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#173653] focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-[#173653] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#234D75] disabled:opacity-60"
                            >
                                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </form>
                    )}
                </div>
            </main>
        </PatientSidebarLayout>
    );
}
