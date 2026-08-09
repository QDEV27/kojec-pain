import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../services/api';

const catLabel = (cat) =>
  cat === 'ngoai-that' ? 'Ngoại thất' : cat === 'noi-that' ? 'Nội thất' : 'Chống thấm';

export default function ChiTietPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProductById(id)
      .then((p) => {
        setProduct(p);
        document.title = `${p.name} - Sơn KOJEC`;
      })
      .catch(() => setError('Sản phẩm không tồn tại hoặc đã bị xóa.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="detail-page section-padding">
        <div className="content-container" style={{ textAlign: 'center', paddingTop: 80 }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 48, color: 'var(--text-muted)' }} />
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="detail-page section-padding">
        <div className="content-container" style={{ textAlign: 'center' }}>
          <i className="fa-solid fa-circle-xmark" style={{ fontSize: 48, color: 'var(--danger-color)', marginBottom: 20 }} />
          <p>{error || 'Không tìm thấy sản phẩm.'}</p>
          <Link to="/san-pham" className="btn btn-primary btn-sm" style={{ marginTop: 15 }}>Quay lại danh sách</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-page section-padding">
      <div className="content-container">
        <div className="detail-container">
          <div className="detail-image">
            <img src={product.image} alt={product.name} />
          </div>
          <div className="detail-info">
            <h1>{product.name}</h1>
            <span className="detail-cat">{catLabel(product.category)}</span>
            <p className="detail-description">{product.description}</p>
            <div className="detail-specs">
              <div className="spec-box">
                <i className="fa-solid fa-shield-halved" />
                <div>
                  <p>Độ bền màng sơn</p>
                  <h4>{product.durability}</h4>
                </div>
              </div>
              <div className="spec-box">
                <i className="fa-solid fa-ruler-combined" />
                <div>
                  <p>Độ phủ</p>
                  <h4>{product.coverage} m²/Lít / lớp</h4>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/phoi-mau" className="btn btn-primary">
                <i className="fa-solid fa-palette" /> Phối Màu Ngay
              </Link>
              <Link to="/san-pham" className="btn btn-outline">
                <i className="fa-solid fa-arrow-left" /> Quay Lại
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
