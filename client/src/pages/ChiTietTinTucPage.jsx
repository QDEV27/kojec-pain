import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as api from '../services/api';

const ADS = [
  "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80"
];

export default function ChiTietTinTucPage() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [hotPosts, setHotPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ADS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.getArticleById(id)
      .then((data) => {
        setArticle(data);
        document.title = `${data.title} - Tin Tức KOJEC`;
      })
      .catch((err) => {
        console.error(err);
        setError('Bài viết không tồn tại hoặc đã bị xóa.');
      })
      .finally(() => setLoading(false));

    api.getArticles()
      .then((data) => {
        setHotPosts(data.filter((a) => a.id !== parseInt(id, 10)).slice(0, 5));
      })
      .catch(console.error);

    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 36, color: 'var(--text-muted)' }} />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="content-container text-center" style={{ padding: '100px 24px' }}>
        <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: 48, color: 'var(--accent-color)', marginBottom: 20 }} />
        <h3>Lỗi tải bài viết</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: 30 }}>{error}</p>
        <Link to="/tin-tuc" className="btn btn-primary">Quay lại Tin Tức</Link>
      </div>
    );
  }

  const publishedDate = new Date(article.created_at).toLocaleDateString('vi-VN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <article className="article-detail-page">
      <style>{`
        .article-detail-page {
          background: var(--light-color);
          min-height: 60vh;
          padding: 28px 0 72px;
        }

        /* DÙNG CONTENT-CONTAINER GIỐNG TRANG TIN TỨC ĐỂ RỘNG 85% */
        @media (min-width: 1200px) {
          .article-detail-page .content-container {
            max-width: 85% !important;
            width: 100%;
          }
        }

        .article-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          margin-bottom: 20px;
          transition: color 0.2s;
        }
        .article-back:hover {
          color: var(--accent-color);
        }

        .article-layout {
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
          min-width: 0;
        }
        @media (min-width: 992px) {
          .article-layout {
            display: grid;
            grid-template-columns: minmax(0, 22%) minmax(0, 1fr) minmax(0, 280px);
            gap: 40px;
            align-items: start;
          }
        }

        /* SIDEBARS */
        .sidebar-left, .sidebar-right {
          display: none;
          min-width: 0;
        }
        @media (min-width: 992px) {
          .sidebar-left, .sidebar-right {
            display: block;
            position: sticky;
            top: 100px;
            overflow-y: auto;
            scrollbar-width: none;
          }
          .sidebar-left {
            height: 85vh; /* Chiều cao cố định 85% màn hình giống trang Tin tức */
            overflow: hidden; /* Bỏ scroll cho banner */
          }
          .sidebar-right {
            max-height: calc(100vh - 120px);
          }
          .sidebar-left::-webkit-scrollbar, .sidebar-right::-webkit-scrollbar {
            display: none;
          }
        }

        .sidebar-title {
          font-family: var(--font-heading);
          font-size: 18px;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--primary-color);
          margin: 0 0 18px;
          padding-bottom: 10px;
          border-bottom: 2px solid var(--accent-color);
          display: inline-block;
        }

        .article-panel {
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 16px;
          box-shadow: var(--shadow-sm);
          overflow: hidden;
          animation: fadeInUp 0.6s ease-out backwards;
          min-width: 0;
          width: 100%;
          max-width: 100%;
        }

        .article-hero {
          padding: 20px 16px 0;
        }
        @media (min-width: 480px) {
          .article-hero {
            padding: 28px 28px 0;
          }
        }
        @media (min-width: 768px) {
          .article-hero {
            padding: 40px 48px 0;
          }
        }

        .article-kicker {
          display: inline-block;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--accent-color);
          margin-bottom: 12px;
        }

        .article-title {
          font-family: var(--font-heading);
          font-size: clamp(22px, 5vw, 40px);
          font-weight: 800;
          line-height: 1.3;
          color: var(--primary-color);
          margin: 0 0 12px;
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .article-summary-text {
          margin: 0 0 18px;
          font-size: clamp(15px, 2.5vw, 17px);
          line-height: 1.65;
          color: var(--text-muted);
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .article-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px 18px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
          font-size: 13px;
          color: var(--text-muted);
        }
        .article-meta-author {
          color: var(--accent-color);
          font-weight: 700;
        }
        .article-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .article-cover {
          margin: 24px 0 0;
          border-radius: 12px;
          overflow: hidden;
          aspect-ratio: 16 / 9;
          background: #ececec;
        }
        .article-cover img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .article-prose-wrap {
          padding: 20px 16px 32px;
          min-width: 0;
          max-width: 100%;
        }
        @media (min-width: 480px) {
          .article-prose-wrap {
            padding: 28px;
          }
        }
        @media (min-width: 768px) {
          .article-prose-wrap {
            padding: 32px 48px 48px;
          }
        }
        
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .article-prose {
          max-width: 100%;
          width: 100%;
          font-size: clamp(15px, 2.4vw, 17px);
          line-height: 1.8;
          color: #333;
          overflow-wrap: anywhere;
          word-break: break-word;
          word-wrap: break-word;
          white-space: normal;
          hyphens: auto;
        }
        .article-prose * {
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .article-prose p,
        .article-prose li,
        .article-prose span,
        .article-prose strong,
        .article-prose em {
          white-space: normal !important;
        }
        .article-prose p {
          margin: 0 0 1.15em;
        }
        .article-prose p:last-child {
          margin-bottom: 0;
        }
        .article-prose h2,
        .article-prose h3,
        .article-prose h4 {
          font-family: var(--font-heading);
          color: var(--primary-color);
          line-height: 1.35;
          margin: 1.6em 0 0.65em;
          overflow-wrap: anywhere;
        }
        .article-prose h2 { font-size: clamp(1.2em, 3vw, 1.45em); }
        .article-prose h3 { font-size: clamp(1.1em, 2.6vw, 1.25em); }
        .article-prose img {
          max-width: 100%;
          height: auto;
          border-radius: 10px;
          display: block;
          margin: 1.4em auto;
        }
        .article-prose table {
          display: block;
          width: 100%;
          max-width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .article-prose pre,
        .article-prose code {
          white-space: pre-wrap !important;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .article-prose .article-media,
        .article-prose figure.article-media {
          display: block;
          margin: 1.6em auto;
          text-align: center;
          max-width: 100%;
        }
        .article-prose .article-media-img,
        .article-prose .article-media img {
          max-width: 100%;
          height: auto;
          border-radius: 10px;
          display: block;
          margin: 0 auto;
          box-shadow: var(--shadow-md);
        }
        .article-prose .article-media-video,
        .article-prose .article-media video,
        .article-prose .article-media iframe {
          width: 100%;
          max-width: 100%;
          aspect-ratio: 16 / 9;
          border: 0;
          border-radius: 10px;
          display: block;
          background: #000;
        }
        .article-prose .article-media figcaption,
        .article-prose figcaption {
          margin-top: 10px;
          font-size: 14px;
          color: var(--text-muted);
          font-style: italic;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }
        .article-prose ul,
        .article-prose ol {
          margin: 0 0 1.15em;
          padding-left: 1.35em;
        }
        .article-prose ul { list-style: disc; }
        .article-prose ol { list-style: decimal; }
        .article-prose li {
          margin-bottom: 0.45em;
        }
        .article-prose blockquote {
          margin: 1.4em 0;
          padding: 14px 18px;
          border-left: 3px solid var(--accent-color);
          background: var(--light-color);
          color: var(--text-muted);
          font-style: italic;
          overflow-wrap: anywhere;
        }
        .article-prose a {
          color: var(--accent-color);
          text-decoration: underline;
          text-underline-offset: 2px;
          word-break: break-all;
        }

        /* Bỏ class article-sidebar cũ vì đã thay thế bằng sidebar-left/right */

        /* ADS SLIDER */
        .ad-slider-container {
          width: 100%;
          height: 100%; /* Chiếm toàn bộ height của sidebar-left */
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



        .related-item {
          display: grid;
          grid-template-columns: 88px 1fr;
          gap: 12px;
          text-decoration: none;
          margin-bottom: 18px;
          align-items: start;
        }
        .related-item:last-child {
          margin-bottom: 0;
        }
        .related-thumb {
          width: 88px;
          height: 66px;
          object-fit: cover;
          border-radius: 8px;
          background: #e8e8e8;
        }
        .related-title {
          font-size: 14px;
          font-weight: 650;
          line-height: 1.45;
          color: var(--text-dark);
          margin: 0 0 6px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.2s;
        }
        .related-item:hover .related-title {
          color: var(--accent-color);
        }
        .related-date {
          font-size: 12px;
          color: var(--text-muted);
        }

        .article-footer-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-top: 24px;
          padding: 0 4px;
        }
        .article-footer-nav a {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 700;
          color: var(--primary-color);
          text-decoration: none;
        }
        .article-footer-nav a:hover {
          color: var(--accent-color);
        }
      `}</style>

      <div className="content-container">
        <Link to="/tin-tuc" className="article-back">
          <i className="fa-solid fa-arrow-left" />
          Trở về Tin tức
        </Link>

        <div className="article-layout">
          {/* CỘT TRÁI: BANNER */}
          <aside className="sidebar-left">
            <h3 className="sidebar-title">Tài Trợ</h3>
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

          {/* CỘT GIỮA: NỘI DUNG CHÍNH (TRONG NỀN TRẮNG) */}
          <div className="article-panel">
            <div className="article-hero">
              <span className="article-kicker">Tin tức</span>
              <h1 className="article-title">{article.title}</h1>
              {article.summary && (
                <p className="article-summary-text">{article.summary}</p>
              )}
              <div className="article-meta">
                <span className="article-meta-author">KOJEC Paint</span>
                <span className="article-meta-item">
                  <i className="fa-regular fa-calendar" />
                  {publishedDate}
                </span>
              </div>
              {article.thumbnail && (
                <figure className="article-cover">
                  <img src={article.thumbnail} alt={article.title} />
                </figure>
              )}
            </div>

            <div className="article-prose-wrap">
              <div
                className="article-prose quill-html-content"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>
          </div>

          {/* CỘT PHẢI: BÀI VIẾT KHÁC */}
          <aside className="sidebar-right">
            <h3 className="sidebar-title">Bài viết khác</h3>
            {hotPosts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>
                Chưa có bài viết khác.
              </p>
            ) : (
              hotPosts.map((hp) => (
                <Link to={`/tin-tuc/${hp.id}`} key={hp.id} className="related-item">
                  <img
                    src={hp.thumbnail || 'https://images.unsplash.com/photo-1502005097973-1a411fe67868?auto=format&fit=crop&w=200&q=80'}
                    alt={hp.title}
                    className="related-thumb"
                  />
                  <div>
                    <h4 className="related-title">{hp.title}</h4>
                    <div className="related-date">
                      {new Date(hp.created_at).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </aside>
        </div>

        <div className="article-footer-nav">
          <Link to="/tin-tuc">
            <i className="fa-solid fa-arrow-left" />
            Tất cả tin tức
          </Link>
          <Link to="/lien-he">
            Liên hệ tư vấn
            <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>
      </div>
    </article>
  );
}
