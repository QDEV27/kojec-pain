import { useState, useEffect } from 'react';
import { getStores } from '../services/api';

export default function DaiLyPage() {
  const [all, setAll] = useState([]);
  const [province, setProvince] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Hệ Thống Đại Lý - Sơn KOJEC | Sơn Nhật Anh';
    getStores()
      .then(setAll)
      .finally(() => setLoading(false));
  }, []);

  const provinces = ['all', ...new Set(all.map((s) => s.province?.trim()).filter(Boolean))];
  const filtered = province === 'all' ? all : all.filter((s) => s.province?.trim() === province);

  return (
    <>
      {/* BANNER */}
      <section className="page-header" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url("https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80")' }}>
        <div className="content-container text-center">
          <h1>Hệ Thống Đại Lý Phân Phối</h1>
          <p>Tìm cửa hàng hoặc trung tâm pha màu sơn KOJEC gần bạn nhất để nhận ưu đãi chiết khấu tốt nhất.</p>
        </div>
      </section>

      {/* STORES LIST */}
      <section className="section-padding">
        <div className="content-container">
          {/* Filter tỉnh thành */}
          <div style={{ maxWidth: 500, margin: '0 auto 40px', textAlign: 'center' }}>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 12, fontSize: 18, color: 'var(--primary-color)' }}>
              Chọn Tỉnh / Thành Phố
            </label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              style={{ width: '100%', padding: '12px 20px', borderRadius: 30, border: '2px solid var(--border-color)', outline: 'none', fontSize: 15, fontFamily: 'var(--font-body)', fontWeight: 600 }}
            >
              <option value="all">-- Hiển thị tất cả ({all.length} đại lý) --</option>
              {provinces.filter((p) => p !== 'all').map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Grid đại lý */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 36 }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-store-slash" style={{ fontSize: 48, marginBottom: 16 }} />
              <p>Hiện tại chưa có đại lý chính thức nào tại khu vực bạn vừa chọn.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((s) => (
                <div key={s.id} className="product-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', minHeight: 250 }}>
                  <div style={{ fontSize: 32, color: 'var(--accent-color)', marginBottom: 16 }}>
                    <i className="fa-solid fa-store" />
                  </div>
                  <h3 style={{ fontSize: 18, marginBottom: 12, height: 50, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {s.name}
                  </h3>
                  <p style={{ color: 'var(--text-dark)', fontSize: 14, marginBottom: 8, flexGrow: 1 }}>
                    <i className="fa-solid fa-location-dot" style={{ color: 'var(--text-muted)', marginRight: 6 }} /> {s.address}
                  </p>
                  <p style={{ color: 'var(--text-dark)', fontSize: 14, marginBottom: 20 }}>
                    <i className="fa-solid fa-phone" style={{ color: 'var(--text-muted)', marginRight: 6 }} /> {s.phone}
                  </p>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16, marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="detail-cat" style={{ margin: 0, padding: '4px 10px', fontSize: 11 }}>
                      Khu vực: {s.province}
                    </span>
                    {s.maps_link && (
                      <a href={s.maps_link} target="_blank" rel="noreferrer" style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        Xem bản đồ <i className="fa-solid fa-map-location-dot" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
