import { Link } from 'react-router-dom';
import { useCompany } from '../../context/CompanyContext';
export default function Footer() {
  const { company } = useCompany();
  const LOGO_SRC = company?.logo || '/uploads/logo.png';

  return (
    <footer>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
        <div className="footer-grid" style={{ paddingBottom: 40 }}>

          {/* CỘT 1: LOGO + THÔNG TIN */}
          <div className="footer-col">
            <Link to="/" style={{ display: 'inline-block', marginBottom: 24 }}>
              <img
                src={LOGO_SRC}
                alt="Kojec Paint Logo"
                style={{ height: 48, display: 'block', objectFit: 'contain', background: 'rgba(255,255,255,0.95)', padding: '8px 16px', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  document.getElementById('footer-logo-fallback').style.display = 'block';
                }}
              />
              <span
                id="footer-logo-fallback"
                style={{ display: 'none', fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 800, color: '#fff' }}
              >
                K<span style={{ color: '#ED3137' }}>o</span>jec
              </span>
            </Link>
            <h3 style={{ color: '#fff', fontSize: 14, fontWeight: 700, textTransform: 'uppercase', marginBottom: 16 }}>
              {company ? company.name.toUpperCase() : 'KOJEC'}
            </h3>
            {company?.address && (
              <p><i className="fa-solid fa-location-dot" /> {company.address}</p>
            )}
            {company?.phone && (
              <p><i className="fa-solid fa-phone" /> Hotline: {company.phone}</p>
            )}
            {company?.email && (
              <p><i className="fa-solid fa-envelope" /> Email: {company.email}</p>
            )}
            <p><i className="fa-solid fa-globe" /> Website: www.kojec.vn</p>
          </div>

          {/* CỘT 2: LIÊN KẾT MXH */}
          <div className="footer-col">
            <h3>Liên Kết Với Chúng Tôi</h3>
            <div className="footer-social-kova">
              <a href="#" title="Facebook"><i className="fa-brands fa-facebook-f" /></a>
              <a href="#" title="Tiktok"><i className="fa-brands fa-tiktok" /></a>
              <a href="#" title="Shopee"><i className="fa-solid fa-bag-shopping" /></a>
              <a href="#" title="Youtube"><i className="fa-brands fa-youtube" /></a>
            </div>
          </div>

          {/* CỘT 3: CÁC KÊNH MUA SẮM & MXH */}
          <div className="footer-col">
            <h3 style={{ marginBottom: 16 }}>Hệ sinh thái KOJEC</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* FACEBOOK */}
              <div className="fb-page-mock">
                <div className="fb-cover">
                  <div className="fb-avatar">
                    <img src={LOGO_SRC} alt="Kojec Logo" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                  <div className="fb-title-info">
                    <h4>Sơn và Chống thấm KOJEC</h4>
                    <p><i className="fa-brands fa-facebook" /> 13.905 người theo dõi</p>
                  </div>
                </div>
                <div className="fb-actions">
                  <a href="#" className="fb-btn" style={{ textDecoration: 'none', flex: 1, justifyContent: 'center' }}>
                    <i className="fa-brands fa-facebook" style={{ color: '#1877F2' }} /> Theo dõi Trang
                  </a>
                  <a href="#" className="fb-btn" style={{ textDecoration: 'none', flex: 1, justifyContent: 'center' }}>
                    <i className="fa-solid fa-share" /> Chia sẻ
                  </a>
                </div>
              </div>

              {/* SHOPEE */}
              <div className="fb-page-mock">
                <div className="fb-cover" style={{ background: 'linear-gradient(135deg, #EE4D2D 0%, #ff7337 100%)' }}>
                  <div className="fb-avatar">
                    <img src={LOGO_SRC} alt="Kojec Logo" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                  <div className="fb-title-info">
                    <h4>KOJEC Paint Official</h4>
                    <p><i className="fa-solid fa-bag-shopping" /> Shopee Mall</p>
                  </div>
                </div>
                <div className="fb-actions">
                  <a href="#" className="fb-btn" style={{ textDecoration: 'none', color: '#EE4D2D', flex: 1, justifyContent: 'center' }}>
                    <i className="fa-solid fa-store" /> Truy cập Shopee Mall
                  </a>
                </div>
              </div>

              {/* TIKTOK */}
              <div className="fb-page-mock">
                <div className="fb-cover" style={{ background: 'linear-gradient(135deg, #000000 0%, #333333 100%)' }}>
                  <div className="fb-avatar">
                    <img src={LOGO_SRC} alt="Kojec Logo" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                  <div className="fb-title-info">
                    <h4>@kojecpaint.vn</h4>
                    <p><i className="fa-brands fa-tiktok" /> Tiktok Shop</p>
                  </div>
                </div>
                <div className="fb-actions">
                  <a href="#" className="fb-btn" style={{ textDecoration: 'none', color: '#000', flex: 1, justifyContent: 'center' }}>
                    <i className="fa-brands fa-tiktok" /> Theo dõi Tiktok Shop
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="footer-bottom-kova">
        <p>Bản quyền &copy; 2026 thuộc tập đoàn sơn KOJEC &mdash; Chỉ được phát hành lại thông tin khi có sự đồng ý bằng văn bản của tập đoàn sơn KOJEC</p>
      </div>
    </footer>
  );
}
