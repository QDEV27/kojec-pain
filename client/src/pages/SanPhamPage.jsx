import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/api';

const FILTERS = [
  { key: 'all', label: 'Tất Cả Sản Phẩm' },
  { key: 'ngoai-that', label: 'Sơn Ngoại Thất' },
  { key: 'noi-that', label: 'Sơn Nội Thất' },
  { key: 'chong-tham', label: 'Chống Thấm' },
];

const catLabel = (cat) =>
  cat === 'ngoai-that' ? 'Ngoại thất' : cat === 'noi-that' ? 'Nội thất' : 'Chống thấm';

export default function SanPhamPage() {
  const [all, setAll] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Sản Phẩm - Hãng Sơn KOJEC';
    getProducts()
      .then(setAll)
      .finally(() => setLoading(false));
  }, []);

  const filtered = all.filter((p) => {
    const matchCat = filter === 'all' || p.category === filter;
    const q = search.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* BANNER */}
      <section className="page-header" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url("https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80")' }}>
        <div className="content-container text-center">
          <h1>Sản Phẩm Sơn KOJEC</h1>
          <p>Sở hữu công nghệ bảo vệ màng sơn tối ưu cùng bảng màu phong phú trên 1000 sắc thái khác nhau.</p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
        <div className="content-container">

        {/* Thanh tìm kiếm + lọc */}
        <div style={{ maxWidth: 800, margin: '0 auto 40px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nhập tên sản phẩm sơn cần tìm kiếm (Ví dụ: K800, sơn bóng...)"
              style={{ width: '100%', padding: '14px 20px 14px 50px', borderRadius: 30, border: '1px solid var(--border-color)', outline: 'none', fontSize: 15, boxShadow: 'var(--shadow-sm)', transition: 'var(--transition)' }}
            />
            <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 18 }} />
          </div>
          <div className="filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`filter-btn${filter === f.key ? ' active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 36, marginBottom: 16 }} />
            <p>Đang tải sản phẩm...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <i className="fa-solid fa-box-open" style={{ fontSize: 48, marginBottom: 16 }} />
            <p>Không tìm thấy sản phẩm sơn nào phù hợp với từ khóa của bạn.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => (
              <div key={p.id} className="product-card">
                <div className="product-image">
                  <span className="product-cat">{catLabel(p.category)}</span>
                  <img src={p.image} alt={p.name} />
                </div>
                <div className="product-body">
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <div className="product-footer">
                    <span className="durability"><i className="fa-solid fa-shield-halved" /> {p.durability}</span>
                    <Link to={`/san-pham/${p.id}`} className="view-detail">
                      Chi tiết <i className="fa-solid fa-arrow-right" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  </div>
  );
}
