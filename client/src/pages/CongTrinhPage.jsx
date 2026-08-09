import { useState, useEffect } from 'react';
import * as api from '../services/api';

export default function CongTrinhPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    document.title = 'Công Trình Tiêu Biểu - Hãng Sơn KOJEC';
    api.getProjects().then(setProjects).catch(console.error);
    window.scrollTo(0, 0);
  }, []);

  return (
    <div>
      <section className="page-header" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80")' }}>
        <div className="content-container text-center">
          <h1>Công Trình Tiêu Biểu</h1>
          <p>Những dự án khẳng định chất lượng và đẳng cấp của sơn KOJEC</p>
        </div>
      </section>
      <section className="section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
        <div className="content-container">
          <div className="product-grid">
            {projects.map((p) => (
              <div key={p.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="article-image">
                  <img src={p.image || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80'} alt={p.name} />
                </div>
                <div className="product-body" style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: 20, color: 'var(--text-dark)', fontWeight: 700 }}>{p.name}</h3>
                  <div style={{ color: 'var(--accent-color)', fontSize: 14, marginBottom: 12, fontWeight: 600 }}><i className="fa-solid fa-location-dot" style={{ marginRight: 6 }} /> {p.location}</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>{p.description}</p>
                </div>
              </div>
            ))}
            {projects.length === 0 && <p style={{ textAlign: 'center', gridColumn: '1 / -1', color: 'var(--text-muted)', padding: '40px 0' }}>Chưa có dữ liệu công trình.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
