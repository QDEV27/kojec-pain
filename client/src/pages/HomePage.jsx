import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getBanners, getProducts, getArticles, getProjects } from '../services/api';
import { useCompany } from '../context/CompanyContext';
import { articleExcerpt, stripHtml } from '../utils/text';

// ─── Banner Slider ────────────────────────────────────────────────────────────
function BannerSlider({ banners, speed }) {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef(null);

  const startAuto = () => {
    if (banners.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % banners.length);
    }, speed || 4000);
  };

  useEffect(() => {
    startAuto();
    return () => clearInterval(intervalRef.current);
  }, [banners, speed]);

  const go = (dir) => {
    clearInterval(intervalRef.current);
    setCurrent((c) => (c + dir + banners.length) % banners.length);
    startAuto();
  };

  if (!banners.length) return null;

  return (
    <section style={{ width: '100%', position: 'relative' }}>
      <div className="hero-banner-wrap">
        {banners.map((b, i) => (
          <div key={b.id} className={`banner-slide${i === current ? ' active' : ''}`}>
            <img src={b.image} alt="Kojec Paint Banner" />
          </div>
        ))}
      </div>
      {banners.length > 1 && (
        <>
          <button className="slider-btn prev-btn" onClick={() => go(-1)}>
            <i className="fa-solid fa-chevron-left" />
          </button>
          <button className="slider-btn next-btn" onClick={() => go(1)}>
            <i className="fa-solid fa-chevron-right" />
          </button>
        </>
      )}
    </section>
  );
}

// ─── Hero Classic ─────────────────────────────────────────────────────────────
function HeroSection({ company, hasBanner }) {
  const marginTop = hasBanner ? 5 : 20; // Lề nhỏ khi không có banner vì main đã có padding-top 90px

  // Xóa thẻ <br> để tiêu đề nằm trên một hàng ngang
  const rawTitle = company?.hero_title || 'Sơn Nhật Bản Cho <span>Nhà Việt</span>';
  const inlineTitle = rawTitle.replace(/<br\s*\/?>/gi, ' ');

  return (
    <section
      className="animate-fade-up"
      style={{
        width: '100%',
        background: '#ffffff',
        borderBottom: '2px solid var(--accent-color)',
        marginTop: marginTop,
        marginBottom: 60,
      }}
    >
      <div className="hero-container" style={{
        padding: '24px 24px 60px',
        display: 'flex',
        flexDirection: 'column',
        gap: 40,
        position: 'relative'
      }}>
        {/* Hàng 1: Tiêu đề ngang */}
        <div style={{ textAlign: 'center', width: '100%' }}>
          <h1
            style={{ fontSize: 'clamp(36px, 4.5vw, 60px)', lineHeight: 1.2, margin: 0, color: 'var(--text-dark)' }}
            dangerouslySetInnerHTML={{
              __html: inlineTitle.replace('<span>', '<span style="background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">')
            }}
          />
        </div>

        {/* Hàng 2: Nội dung ngắn (Trái) + Ảnh Lớn (Phải) */}
        <div className="hero-grid-layout">
          <div className="hero-content" style={{ zIndex: 1 }}>
            <p style={{ fontSize: 17, color: 'var(--text-muted)', marginBottom: 32, lineHeight: 1.6 }}>{company?.aboutShort}</p>
            <div className="hero-actions" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <Link to="/phoi-mau" className="btn btn-primary btn-pulse" style={{ padding: '14px 28px', fontSize: 16 }}>
                Trải Nghiệm Phối Màu <i className="fa-solid fa-wand-magic-sparkles" />
              </Link>
              <Link to="/san-pham" className="btn btn-outline" style={{ borderColor: 'var(--border-color)', color: 'var(--text-dark)', padding: '14px 28px', fontSize: 16 }}>
                Xem Sản Phẩm
              </Link>
            </div>
          </div>

          <div className="hero-visual" style={{ position: 'relative', zIndex: 1 }}>
            {(() => {
              const src = company?.hero_image || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80';
              const isVideo = src.match(/\.(mp4|webm|ogg)$/i);
              const style = { borderRadius: 24, boxShadow: 'var(--shadow-lg)', position: 'relative', zIndex: 1, border: 'none', width: '100%', height: 'auto', display: 'block', objectFit: 'cover', maxHeight: 500 };

              if (isVideo) {
                return <video src={src} autoPlay loop muted playsInline style={style} />;
              }
              return <img src={src} alt="Sơn Kojec phòng khách" style={style} />;
            })()}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Tech Section ─────────────────────────────────────────────────────────────
function TechSection() {
  return (
    <section className="tech-section section-padding">
      <div className="content-container">
        <div className="tech-grid animate-fade-up">
          <div className="tech-visual" style={{ borderRadius: 'var(--border-radius)', overflow: 'hidden', position: 'relative', boxShadow: 'var(--shadow-lg)' }}>
            <img
              src="https://images.unsplash.com/photo-1606744824163-985d376605aa?auto=format&fit=crop&w=800&q=80"
              alt="Công nghệ Nano Kojec"
              style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div className="tech-badge-overlay glass-dark-panel" style={{ position: 'absolute', bottom: 20, left: 20, right: 20, padding: 20, borderRadius: 16, color: '#fff' }}>
              <h4 style={{ color: 'var(--success-color)', marginBottom: 8 }}><i className="fa-solid fa-leaf" /> Công Nghệ Xanh Tiên Phong</h4>
              <p style={{ margin: 0, fontSize: 14 }}>Sơn KOJEC bảo vệ gia đình bạn bằng các nguyên liệu sinh học cao cấp nhất.</p>
            </div>
          </div>
          <div className="tech-info">
            <div className="section-header" style={{ textAlign: 'left', marginBottom: 24 }}>
              <span className="tag" style={{ background: 'var(--accent-gradient)', color: '#fff', border: 'none' }}>Công Nghệ Đột Phá</span>
              <h2 style={{ fontSize: 32, lineHeight: 1.25, marginBottom: 12 }}>
                Sơn KOJEC – Công nghệ tiên tiến, an toàn cho mọi công trình
              </h2>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-muted)', margin: 0 }}>
                Sơn KOJEC là thương hiệu sơn uy tín, tiên phong ứng dụng <strong>Công nghệ Xanh</strong> và{' '}
                <strong>Nano Filter</strong>, mang đến sản phẩm chất lượng cao, phù hợp khí hậu Việt Nam.
              </p>
            </div>
            <div className="tech-cards-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              {[
                { icon: 'fa-shield-halved', color: 'var(--accent-color)', title: 'Màng Lọc Nano', desc: 'Tăng chống thấm, bảo vệ màng sơn bền bỉ.' },
                { icon: 'fa-virus-slash', color: 'var(--success-color)', title: 'Kháng Khuẩn Ag+', desc: 'Nano bạc Ag+ tiêu diệt vi khuẩn tới 99.9%.' },
                { icon: 'fa-heart-pulse', color: '#4A90E2', title: 'An Toàn Sức Khỏe', desc: 'VOC cực thấp, an toàn.' },
                { icon: 'fa-droplet', color: '#F39C12', title: 'Bền Màu', desc: 'Chống kiềm, chống rêu mốc tối ưu.' },
              ].map((c) => (
                <div key={c.title} className="tech-card glass-panel" style={{ padding: 20, borderRadius: 16, display: 'flex', gap: 16, alignItems: 'flex-start', background: '#fff' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(0,0,0,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 20 }}>
                    <i className={`fa-solid ${c.icon}`} style={{ color: c.color }} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: 16, marginBottom: 4 }}>{c.title}</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="tech-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
              <p style={{ fontSize: 14, fontWeight: 600 }}><i className="fa-solid fa-award" style={{ color: 'var(--accent-color)' }} /> Giải pháp sơn chất lượng 2026.</p>
              <Link to="/gioi-thieu" className="btn btn-outline btn-sm">Xem Chi Tiết <i className="fa-solid fa-arrow-right-long" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── About Teaser ─────────────────────────────────────────────────────────────
function AboutTeaser({ company }) {
  return (
    <section className="about section-padding">
      <div className="content-container">
        <div className="about-content">
          <div className="about-text">
            <span style={{ color: 'var(--accent-color)', fontWeight: 700, fontSize: 13, textTransform: 'uppercase' }}>Về Chúng Tôi</span>
            <h2 style={{ fontSize: 32, marginTop: 8, marginBottom: 20 }}>Thương Hiệu KOJEC</h2>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-dark)', marginBottom: 20 }}>
              {company?.aboutShort || 'Đang tải thông tin giới thiệu...'}
            </p>
            <Link to="/gioi-thieu" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Tìm Hiểu Thêm Về Chúng Tôi <i className="fa-solid fa-arrow-right-long" />
            </Link>
          </div>
          <div className="about-visual">
            <div className="stats-grid">
              {[
                { value: '10+', label: 'NĂM PHÁT TRIỂN' },
                { value: '500+', label: 'ĐẠI LÝ TOÀN QUỐC' },
                { value: '100%', label: 'CÔNG NGHỆ NHẬT BẢN' },
                { value: 'ISO', label: '9001:2015 CHUẨN MỰC' },
              ].map((s) => (
                <div key={s.label} className="stat-item">
                  <h4>{s.value}</h4>
                  <p>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Featured Products ────────────────────────────────────────────────────────
function FeaturedProducts({ products }) {
  const catLabel = (cat) =>
    cat === 'ngoai-that' ? 'Ngoại thất' : cat === 'noi-that' ? 'Nội thất' : 'Chống thấm';

  return (
    <section className="featured-products section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
      <div className="content-container">
        <div className="section-header">
          <span className="tag">Bộ Sưu Tập Tiêu Biểu</span>
          <h2>Sản Phẩm Sơn Kojec Nổi Bật</h2>
          <p>Khám phá các dòng sơn nội thất, ngoại thất và chống thấm cao cấp.</p>
        </div>
        <div className="product-grid">
          {products.map((p) => (
            <div key={p.id} className="product-card">
              <div className="product-image">
                <span className="product-cat">{catLabel(p.category)}</span>
                <img
                  src={p.image || 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80'}
                  alt={p.name}
                />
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
        <div style={{ textAlign: 'center', marginTop: 50 }}>
          <Link to="/san-pham" className="btn btn-outline">Xem Tất Cả Sản Phẩm <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── Featured Projects ────────────────────────────────────────────────────────
function FeaturedProjectsSection({ projects }) {
  if (!projects.length) return null;
  return (
    <section className="featured-projects-section section-padding" style={{ backgroundColor: '#ffffff' }}>
      <div className="content-container">
        <div className="section-header">
          <span className="tag" style={{ background: 'var(--accent-gradient)', color: '#fff', border: 'none' }}>Dự Án Thực Tế</span>
          <h2>Công Trình Tiêu Biểu</h2>
          <p>Những công trình lớn nhỏ sử dụng dòng sơn cao cấp KOJEC bảo vệ bền bỉ.</p>
        </div>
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
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Link to="/cong-trinh" className="btn btn-outline">Xem Tất Cả Công Trình <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── Featured Articles ────────────────────────────────────────────────────────
function FeaturedArticlesSection({ articles }) {
  if (!articles.length) return null;

  return (
    <section className="featured-articles-section section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
      <div className="content-container">
        <div className="section-header">
          <span className="tag" style={{ background: 'var(--primary-color)', color: '#fff', border: 'none' }}>Tin Tức & Xu Hướng</span>
          <h2>Bài Viết & Tin Tức Nổi Bật</h2>
          <p>Cập nhật xu hướng phối màu nhà cửa và kiến thức thi công sơn mới nhất từ chuyên gia KOJEC.</p>
        </div>
        <div className="product-grid">
          {articles.map((a) => {
            const excerpt = articleExcerpt(a, 140);
            const readMins = Math.max(2, Math.ceil(stripHtml(a.content).length / 500));
            return (
            <div key={a.id} className="product-card" style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div className="article-image">
                <img 
                  src={a.thumbnail || 'https://images.unsplash.com/photo-1502005097973-1a411fe67868?auto=format&fit=crop&w=600&q=80'} 
                  alt={a.title} 
                />
              </div>
              <div className="product-body" style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}><i className="fa-regular fa-calendar" style={{ marginRight: 6 }} /> {new Date(a.created_at).toLocaleDateString('vi-VN')}</div>
                <h3 style={{ margin: '0 0 12px 0', fontSize: 18, color: 'var(--text-dark)', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', fontWeight: 700, overflowWrap: 'anywhere' }}>{a.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', marginBottom: 20, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                  {excerpt}
                </p>
                <div className="product-footer" style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}><i className="fa-solid fa-clock" style={{ marginRight: 4 }} /> {readMins} phút đọc</span>
                  <Link to={`/tin-tuc/${a.id}`} className="view-detail">
                    Chi tiết <i className="fa-solid fa-arrow-right" />
                  </Link>
                </div>
              </div>
            </div>
            );
          })}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Link to="/tin-tuc" className="btn btn-outline">Xem Tất Cả Bài Viết <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </section>
  );
}

// ─── HomePage ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { company } = useCompany();
  const [banners, setBanners] = useState([]);
  const [products, setProducts] = useState([]);
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [featuredArticles, setFeaturedArticles] = useState([]);

  useEffect(() => {
    document.title = 'KOJEC PAINT - Công nghệ Sơn Nhật Bản | Sơn Nhật Anh';
    getBanners().then(setBanners).catch(console.error);
    getProducts().then((all) => setProducts(all.slice(0, 3))).catch(console.error);
    getProjects().then((all) => setFeaturedProjects(all.filter(p => p.is_featured).slice(0, 3))).catch(console.error);
    getArticles().then((all) => setFeaturedArticles(all.filter(a => a.is_featured).slice(0, 3))).catch(console.error);
  }, []);

  return (
    <>
      <BannerSlider banners={banners} speed={company?.banner_speed} />
      <HeroSection company={company} hasBanner={banners.length > 0} />
      <TechSection />
      <AboutTeaser company={company} />
      <FeaturedProducts products={products} />
      <FeaturedProjectsSection projects={featuredProjects} />
      <FeaturedArticlesSection articles={featuredArticles} />
    </>
  );
}
