import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { getStoredUser } from '../lib/api';

export function PublicNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const user = getStoredUser();

    const closeMenu = () => setMenuOpen(false);
    const isActive = (path: string) => location.pathname === path;

    const ctaHref = user
        ? user.role === 'admin'
            ? '/dashboard'
            : '/dashboard-pasien'
        : '/login';
    const ctaLabel = user ? 'Buka Dashboard' : 'Login Admin / Pasien';

    const navLinks = [
        { to: '/', label: 'Beranda' },
        { to: '/tentang-kami', label: 'Tentang Kami' },
        { to: '/jadwal', label: 'Jadwal' },
        { to: '/pendaftaran', label: 'Pendaftaran' },
    ];

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173653] text-lg font-bold text-white sm:h-11 sm:w-11">
                        TO
                    </div>
                    <div>
                        <p className="text-base font-bold text-[#173653] sm:text-lg">
                            Terapi Ori
                        </p>
                        <p className="text-xs text-slate-500">Layanan Terapi</p>
                    </div>
                </Link>

                <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
                    {navLinks.map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`transition hover:text-[#173653] ${
                                isActive(item.to)
                                    ? 'font-bold text-[#173653]'
                                    : 'text-slate-600'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <Link
                    to={ctaHref}
                    className="hidden rounded-xl bg-[#173653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244968] md:inline-flex"
                >
                    {ctaLabel}
                </Link>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={
                        menuOpen
                            ? 'Tutup menu navigasi'
                            : 'Buka menu navigasi'
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#173653] transition hover:bg-slate-100 md:hidden"
                >
                    {menuOpen ? <X size={23} /> : <Menu size={23} />}
                </button>
            </div>

            {menuOpen && (
                <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg sm:px-6 md:hidden">
                    <div className="flex flex-col gap-1 text-sm font-medium">
                        {navLinks.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={closeMenu}
                                className={`rounded-xl px-4 py-3 ${
                                    isActive(item.to)
                                        ? 'bg-[#173653]/5 font-bold text-[#173653]'
                                        : 'hover:bg-slate-100'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                        <Link
                            to={ctaHref}
                            onClick={closeMenu}
                            className="mt-2 rounded-xl bg-[#173653] px-4 py-3 text-center font-semibold text-white hover:bg-[#244968]"
                        >
                            {ctaLabel}
                        </Link>
                    </div>
                </nav>
            )}
        </header>
    );
}
