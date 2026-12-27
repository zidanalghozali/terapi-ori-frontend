import { Navigate, Route, Routes } from 'react-router-dom';
import AdminCalendar from './pages/AdminCalendar';
import AdminHistory from './pages/AdminHistory';
import AdminPatientDetail from './pages/AdminPatientDetail';
import AdminPatients from './pages/AdminPatients';
import AdminReportFinance from './pages/AdminReportFinance';
import AdminReportRegistrations from './pages/AdminReportRegistrations';
import Dashboard from './pages/Dashboard';
import Jadwal from './pages/Jadwal';
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import PatientHelp from './pages/PatientHelp';
import PatientHistory from './pages/PatientHistory';
import PatientProfilePage from './pages/PatientProfilePage';
import PaymentReceipt from './pages/PaymentReceipt';
import Pendaftaran from './pages/Pendaftaran';
import Register from './pages/Register';
import TentangKami from './pages/TentangKami';
import Welcome from './pages/Welcome';

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/tentang-kami" element={<TentangKami />} />
            <Route path="/jadwal" element={<Jadwal />} />
            <Route path="/pendaftaran" element={<Pendaftaran />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Portal Pasien */}
            <Route path="/dashboard-pasien" element={<PatientDashboard />} />
            <Route
                path="/dashboard-pasien/riwayat-kunjungan"
                element={<PatientHistory />}
            />
            <Route path="/profil-pasien" element={<PatientProfilePage />} />
            <Route path="/dashboard-pasien/bantuan" element={<PatientHelp />} />

            {/* Panel Admin */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/riwayat-kunjungan" element={<AdminHistory />} />
            <Route path="/kalender-jadwal" element={<AdminCalendar />} />
            <Route path="/pasien" element={<AdminPatients />} />
            <Route path="/patients/:id" element={<AdminPatientDetail />} />
            <Route
                path="/laporan-pendaftaran"
                element={<AdminReportRegistrations />}
            />
            <Route path="/laporan-keuangan" element={<AdminReportFinance />} />

            {/* Kuitansi */}
            <Route path="/payments/:id/receipt" element={<PaymentReceipt />} />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
