import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../services/api';
import { articleExcerpt } from '../utils/text';

const ADS = [
  "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80"
];

export default function TinTucPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const itemsPerPage = isMobile ? 3 : 5;

  // Banner slider
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  useEffect(() => {
    document.title = 'Tin Tức & Sự Kiện - Hãng Sơn KOJEC';
    api.getArticles()
      .then(setArticles)
      .catch(console.error)
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ADS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const featured = articles[0];
  const list = articles.slice(1);
  const hotPosts = articles.slice(0, 4);

  const totalPages = Math.ceil(list.length / itemsPerPage);
  const currentList = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className="news-page-wrapper">
      <style>
        {`
          /* OVERRIDE CONTAINER CHO TRANG TIN TỨC: RỘNG 80% MÀN HÌNH Ở PC */
          @media (min-width: 1200px) {
            .news-page-wrapper .content-container {
              max-width: 85% !important;
              width: 100%;
            }
          }

          .news-layout {
            display: flex;
            flex-direction: column;
            gap: 24px;
          }
          /* Desktop Layout */
          @media (min-width: 992px) {
            .news-layout {
              display: grid;
              grid-template-columns: 22% 1fr 280px; /* Banner to hơn 22% */
              gap: 40px;
              align-items: start;
            }
          }
          
          /* BANNER BÊN TRÁI ĐỨNG YÊN (STICKY) */
          .news-sidebar-left {
            display: none; /* Ẩn banner trái trên mobile */
          }
          @media (min-width: 992px) {
            .news-sidebar-left {
              display: block;
              position: sticky;
              top: 100px;
              height: 85vh; /* Chiều cao cố định 85% màn hình */
            }
          }

          .news-sidebar-right {
            margin-top: 30px;
          }
          @media (min-width: 992px) {
            .news-sidebar-right {
              margin-top: 0;
              position: sticky;
              top: 100px;
            }
          }

          .news-sidebar h3 {
            font-size: 18px;
            font-weight: 800;
            color: var(--primary-color);
            margin-bottom: 20px;
            text-transform: uppercase;
            border-bottom: 2px solid var(--accent-color);
            padding-bottom: 10px;
            display: inline-block;
          }

          /* ADS SLIDER */
          .ad-slider-container {
            width: 100%;
            height: 100%; /* Chiếm toàn bộ height của sidebar */
            border-radius: 12px;
            overflow: hidden;
            position: relative;
            box-shadow: var(--shadow-md);
            background: #000;
          }
          .ad-slide {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0;
            transition: opacity 1s ease-in-out;
          }
          .ad-slide.active {
            opacity: 1;
          }
          
          /* FEATURED CARD - NGANG Ở PC, DỌC Ở MOBILE GỌN NHẸ */
          .news-featured-card {
            border-radius: 0;
            overflow: hidden;
            background-color: transparent;
            box-shadow: none;
            margin-bottom: 24px;
            border: none;
            border-bottom: 1px solid var(--border-color);
            transition: var(--transition);
            display: flex;
            flex-direction: column;
            padding-bottom: 16px;
            text-decoration: none;
          }
          @media (min-width: 992px) {
            .news-featured-card {
              flex-direction: row; /* Hình chữ nhật ngang ở PC */
              height: 380px;
              background-color: #fff;
              border: 1px solid var(--border-color);
              border-radius: 16px;
              box-shadow: var(--shadow-md);
              padding-bottom: 0;
              margin-bottom: 32px;
            }
            .news-featured-card:hover {
              transform: translateY(-4px);
              box-shadow: var(--shadow-lg);
            }
          }
          
          .featured-img-wrapper {
            position: relative;
            overflow: hidden;
            width: 100%;
            height: 200px;
            border-radius: 8px; /* Mobile rounded corners */
          }
          @media (min-width: 992px) {
            .featured-img-wrapper {
              width: 55%;
              height: 100%;
              border-radius: 0;
            }
          }
          .news-featured-card img.main-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.5s ease;
          }
          .news-featured-card:hover img.main-img {
            transform: scale(1.03);
          }
          .featured-content {
            padding: 16px 0 0 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
          @media (min-width: 992px) {
            .featured-content {
              width: 45%;
              padding: 32px;
            }
          }
          
          .featured-summary, .btn-featured-readmore {
            display: none;
          }
          @media (min-width: 992px) {
            .featured-summary {
              display: -webkit-box;
              color: var(--text-muted);
              font-size: 15px;
              line-height: 1.6;
              flex: 1;
              overflow: hidden;
              -webkit-line-clamp: 4;
              -webkit-box-orient: vertical;
              margin-bottom: 20px;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
            .btn-featured-readmore {
              display: inline-flex;
            }
          }

          /* HORIZONTAL ARTICLE CARD - RESPONSIVE CẢ MOBILE CŨNG NẰM NGANG */
          .article-horizontal-card {
            display: flex;
            flex-direction: row;
            background: transparent;
            border: none;
            border-bottom: 1px solid var(--border-color);
            border-radius: 0;
            box-shadow: none;
            transition: var(--transition);
            padding: 16px 0;
            margin-bottom: 0;
            align-items: flex-start;
          }
          .article-horizontal-card:last-child {
            border-bottom: none;
          }
          @media (min-width: 768px) {
            .article-horizontal-card {
              background: #fff;
              border-radius: 12px;
              box-shadow: var(--shadow-sm);
              border: 1px solid var(--border-color);
              padding: 0;
              margin-bottom: 24px;
              height: 220px;
              overflow: hidden;
            }
            .article-horizontal-card:hover {
              box-shadow: var(--shadow-md);
              transform: translateY(-4px);
            }
          }
          
          .article-img-wrapper {
            width: 130px; 
            height: 85px; 
            flex-shrink: 0;
            overflow: hidden;
            border-radius: 8px;
            margin-right: 12px;
          }
          @media (min-width: 768px) {
            .article-img-wrapper {
              width: 280px;
              height: 100%;
              border-radius: 0;
              margin-right: 0;
            }
          }
          .article-img-wrapper img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.5s ease;
          }
          .article-horizontal-card:hover .article-img-wrapper img {
            transform: scale(1.05);
          }
          .article-content {
            padding: 0; 
            display: flex;
            flex-direction: column;
            flex: 1;
            justify-content: flex-start;
          }
          @media (min-width: 768px) {
            .article-content {
              padding: 24px;
              justify-content: space-between;
            }
          }
          .article-title {
            font-size: 15px;
            font-weight: 600;
            color: var(--text-dark);
            margin: 0 0 8px 0;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            line-height: 1.4;
          }
          @media (min-width: 768px) {
            .article-title {
              font-size: 20px;
              font-weight: 700;
              margin: 0 0 12px 0;
              -webkit-line-clamp: 2;
            }
          }
          .article-summary {
            display: none;
          }
          @media (min-width: 768px) {
            .article-summary {
              display: -webkit-box;
              font-size: 14px;
              color: var(--text-muted);
              line-height: 1.6;
              -webkit-line-clamp: 3; 
              -webkit-box-orient: vertical;
              overflow: hidden;
              margin-bottom: 16px;
              flex: 1;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
          }
          .article-readmore {
            display: none;
          }
          @media (min-width: 768px) {
            .article-readmore {
              display: flex;
              align-items: center;
              color: var(--accent-color);
              font-weight: 700;
              font-size: 13px;
              text-decoration: none;
            }
          }
          .article-date {
            font-size: 12px;
            color: var(--text-muted);
            margin-top: 4px;
          }
          @media (min-width: 768px) {
            .article-date {
              display: none;
            }
          }

          /* HOT POSTS */
          .hot-post-item {
            display: flex;
            gap: 12px;
            margin-bottom: 20px;
            align-items: flex-start;
          }
          .hot-post-img {
            width: 80px;
            height: 70px;
            object-fit: cover;
            border-radius: 8px;
            box-shadow: var(--shadow-sm);
          }
          .hot-post-content {
            flex: 1;
          }
          .hot-post-title {
            font-size: 14px;
            font-weight: 700;
            line-height: 1.4;
            color: var(--text-dark);
            margin: 0 0 6px 0;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            transition: var(--transition);
          }
          .hot-post-item:hover .hot-post-title {
            color: var(--accent-color);
          }
          .hot-post-date {
            font-size: 12px;
            color: var(--text-muted);
          }

          /* PAGINATION */
          .pagination {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-top: 40px;
            flex-wrap: wrap;
          }
          .page-btn {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            border: 1px solid var(--border-color);
            background: #fff;
            color: var(--text-dark);
            font-weight: 600;
            cursor: pointer;
            transition: var(--transition);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .page-btn:hover {
            background: var(--light-color);
            border-color: var(--accent-color);
            color: var(--accent-color);
          }
          .page-btn.active {
            background: var(--accent-color);
            color: #fff;
            border-color: var(--accent-color);
          }
        `}
      </style>

      {/* BANNER HEADER */}
      <section className="page-header" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url("/uploads/news-banner.jpg")' }}>
        <div className="content-container text-center">
          <h1>Tin Tức & Sự Kiện</h1>
          <p>Xu hướng thiết kế không gian sống, phong thủy màu sắc và các hoạt động nổi bật từ KOJEC Paint.</p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
        <div className="content-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 36, color: 'var(--text-muted)' }} />
            </div>
          ) : (
            <div className="news-layout">
              {/* SIDEBAR TRÁI: QUẢNG CÁO 85vh SLIDER - STICKY ĐỨNG YÊN */}
              <aside className="news-sidebar news-sidebar-left">
                <h3>Tài Trợ</h3>
                <div className="ad-slider-container">
                  {ADS.map((src, idx) => (
                    <img 
                      key={idx}
                      src={src} 
                      alt="Quảng cáo" 
                      className={`ad-slide ${idx === currentAdIndex ? 'active' : ''}`}
                    />
                  ))}
                </div>
              </aside>

              {/* CỘT GIỮA: NỘI DUNG CHÍNH */}
              <div className="news-main-content">
                {articles.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Chưa có bài viết nào được đăng.</div>
                ) : (
                  <>
                    {/* FEATURED ARTICLE - GỌN NHẸ TRÊN MOBILE */}
                    {featured && currentPage === 1 && (
                      <Link to={`/tin-tuc/${featured.id}`} className="news-featured-card">
                        <div className="featured-img-wrapper">
                          <img
                            src={featured.thumbnail || 'https://images.unsplash.com/photo-1502005097973-1a411fe67868?auto=format&fit=crop&w=1200&q=80'}
                            alt={featured.title}
                            className="main-img"
                          />
                          <span style={{ position: 'absolute', top: 12, left: 12, backgroundColor: 'var(--accent-color)', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, boxShadow: 'var(--shadow-accent)', zIndex: 2 }}>MỚI NHẤT</span>
                        </div>
                        <div className="featured-content">
                          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>
                            <i className="fa-regular fa-calendar" style={{ marginRight: 6 }} />
                            {new Date(featured.created_at).toLocaleDateString('vi-VN')}
                          </div>
                          <h2 style={{ fontSize: 20, margin: '0 0 12px 0', color: 'var(--text-dark)', lineHeight: 1.4, fontWeight: 800 }}>{featured.title}</h2>
                          <p className="featured-summary">
                            {articleExcerpt(featured, 220)}
                          </p>
                          <div className="btn btn-primary btn-featured-readmore" style={{ alignSelf: 'flex-start' }}>Đọc Chi Tiết <i className="fa-solid fa-arrow-right" /></div>
                        </div>
                      </Link>
                    )}

                    {/* ARTICLE LIST - LAYOUT NGANG RESPONSIVE */}
                    {currentList.length > 0 && (
                      <div>
                        {currentList.map((a) => (
                          <Link to={`/tin-tuc/${a.id}`} key={a.id} className="article-horizontal-card" style={{ textDecoration: 'none' }}>
                            <div className="article-img-wrapper">
                              <img
                                src={a.thumbnail || 'https://images.unsplash.com/photo-1502005097973-1a411fe67868?auto=format&fit=crop&w=600&q=80'}
                                alt={a.title}
                              />
                            </div>
                            <div className="article-content">
                              <div>
                                <h3 className="article-title">
                                  {a.title}
                                </h3>
                                <p className="article-summary">
                                  {articleExcerpt(a, 160)}
                                </p>
                              </div>
                              <div className="article-date">
                                {new Date(a.created_at).toLocaleDateString('vi-VN')}
                              </div>
                              <div className="article-readmore">
                                Xem thêm <i className="fa-solid fa-arrow-right" style={{ marginLeft: 6, fontSize: 11 }} />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* PAGINATION CONTROLS */}
                    {totalPages > 1 && (
                      <div className="pagination">
                        {Array.from({ length: totalPages }).map((_, i) => (
                          <button
                            key={i}
                            className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                            onClick={() => handlePageChange(i + 1)}
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* SIDEBAR PHẢI: BÀI NỔI BẬT */}
              <aside className="news-sidebar news-sidebar-right">
                <h3>Bài Viết Nổi Bật</h3>
                {hotPosts.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)' }}>Chưa có tin tức.</div>
                ) : (
                  <div className="hot-posts-list">
                    {hotPosts.map((hp) => (
                      <Link to={`/tin-tuc/${hp.id}`} key={hp.id} className="hot-post-item" style={{ textDecoration: 'none' }}>
                        <img 
                          src={hp.thumbnail || 'https://images.unsplash.com/photo-1502005097973-1a411fe67868?auto=format&fit=crop&w=200&q=80'} 
                          alt={hp.title} 
                          className="hot-post-img"
                        />
                        <div className="hot-post-content">
                          <h4 className="hot-post-title">{hp.title}</h4>
                          <div className="hot-post-date">
                            <i className="fa-regular fa-calendar" style={{ marginRight: 4 }} /> 
                            {new Date(hp.created_at).toLocaleDateString('vi-VN')}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
