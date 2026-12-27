import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users, ArrowRight } from 'lucide-react';
import { AdminSidebarLayout } from '../components/AdminSidebarLayout';
import {
    getAdminPatientsApi,
    type AdminPatientSummary,
} from '../lib/api';

export default function AdminPatients() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState<AdminPatientSummary[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = sessionStorage.getItem('auth_token');
        if (!token) {
            navigate('/login');
            return;
        }
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await getAdminPatientsApi(search);
                setPatients(res.patients);
            } catch {
                // Keep empty
            } finally {
                setLoading(false);
            }
        }, 250);
        return () => clearTimeout(timer);
    }, [search, navigate]);

    return (
        <AdminSidebarLayout>
            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#173653]">
                        Data Pasien
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola daftar pasien, tambah pertemuan, dan catat
                        pembayaran.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="relative">
                        <Search className="absolute top-3.5 left-3.5 size-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama pasien, WhatsApp, atau nomor antrean..."
                            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm focus:border-[#173653] focus:bg-white focus:outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {loading ? (
                        <div className="p-8 text-center text-sm text-slate-500">
                            Memuat data pasien...
                        </div>
                    ) : patients.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-[#F8FAFD] text-xs font-semibold text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">Nama</th>
                                        <th className="px-5 py-3.5">
                                            WhatsApp
                                        </th>
                                        <th className="px-5 py-3.5">
                                            Antrean Terakhir
                                        </th>
                                        <th className="px-5 py-3.5">
                                            Total Kunjungan
                                        </th>
                                        <th className="px-5 py-3.5 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {patients.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="px-5 py-4 font-semibold text-[#173653]">
                                                {p.name}
                                            </td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {p.whatsapp}
                                            </td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {p.queue_number || '-'}
                                            </td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {p.appointments_count} kali
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <Link
                                                    to={`/patients/${p.id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#173653] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#234D75]"
                                                >
                                                    Detail
                                                    <ArrowRight size={14} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-12 text-center">
                            <Users className="mx-auto size-10 text-slate-300" />
                            <p className="mt-3 text-sm text-slate-500">
                                Tidak ada data pasien ditemukan.
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </AdminSidebarLayout>
    );
}
