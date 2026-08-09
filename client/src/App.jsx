import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CompanyProvider } from './context/CompanyContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout/Layout';

import HomePage from './pages/HomePage';
import GioiThieuPage from './pages/GioiThieuPage';
import SanPhamPage from './pages/SanPhamPage';
import ChiTietPage from './pages/ChiTietPage';
import PhoiMauPage from './pages/PhoiMauPage';
import CongTrinhPage from './pages/CongTrinhPage';
import TinTucPage from './pages/TinTucPage';
import ChiTietTinTucPage from './pages/ChiTietTinTucPage';
import LienHePage from './pages/LienHePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CompanyProvider>
          <Routes>
            {/* Trang admin: không có Header/Footer chung, tự có header riêng */}
            <Route path="/admin" element={<AdminPage />} />

            {/* Tất cả trang public: dùng chung Layout (Header + Footer) */}
            <Route
              path="/*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/gioi-thieu" element={<GioiThieuPage />} />
                    <Route path="/san-pham" element={<SanPhamPage />} />
                    <Route path="/san-pham/:id" element={<ChiTietPage />} />
                    <Route path="/cong-trinh" element={<CongTrinhPage />} />
                    <Route path="/tin-tuc" element={<TinTucPage />} />
                    <Route path="/tin-tuc/:id" element={<ChiTietTinTucPage />} />
                    <Route path="/phoi-mau" element={<PhoiMauPage />} />
                    <Route path="/dai-ly" element={<LienHePage />} />
                    <Route path="/lien-he" element={<LienHePage />} />
                  </Routes>
                </Layout>
              }
            />
          </Routes>
        </CompanyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
