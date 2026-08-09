import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCompany } from '../context/CompanyContext';
import { stripHtml } from '../utils/text';

const COMPANY_PROFILE = {
  name: 'CÔNG TY TNHH HD PHÚC YÊN',
  taxCode: '2500779194',
  taxAddress: 'Số 125, đường Trần Phú, Phường Phúc Yên, Tỉnh Phú Thọ, Việt Nam',
  address: 'Số 125, đường Trần Phú, Phường Phúc Yên, Tỉnh Phú Thọ, Việt Nam',
  status: 'Đang hoạt động',
  internationalName: 'HD PHUC YEN COMPANY LIMITED',
  representative: 'NGUYỄN VĂN HUỲNH',
  phone: '0985 612 950',
  operatingDate: '30/06/2026',
  managedBy: 'Thuế cơ sở 7 tỉnh Phú Thọ',
  companyType: 'Công ty trách nhiệm hữu hạn ngoài NN',
  mainIndustry: 'Hoàn thiện công trình xây dựng',
  branch: 'VĂN PHÒNG ĐẠI DIỆN SỐ 1 - CÔNG TY TNHH HD PHÚC YÊN',
};

const STORY_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80',
    alt: 'Thi công hoàn thiện và sơn tường công trình',
  },
  {
    src: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1200&q=80',
    alt: 'Công nghệ sơn và chất phủ hiện đại',
  },
  {
    src: 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1400&q=80',
    alt: 'Không gian nội thất sau hoàn thiện',
  },
  {
    src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    alt: 'Công trình xây dựng đang hoàn thiện',
  },
  {
    src: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80',
    alt: 'Ngôi nhà sau khi sơn hoàn thiện',
  },
];

function getParagraphs(htmlOrText) {
  if (!htmlOrText) return [];
  const text = stripHtml(
    String(htmlOrText)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
  );
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function GioiThieuPage() {
  const { company } = useCompany();

  useEffect(() => {
    document.title = 'Giới Thiệu - CÔNG TY TNHH HD PHÚC YÊN | KOJEC Paint';
  }, []);

  const paragraphs = useMemo(
    () => getParagraphs(company?.aboutLong),
    [company?.aboutLong]
  );

  const closingMatchers = [
    /rất mong trở thành/i,
    /chúc quý khách/i,
    /xin chân thành cảm ơn/i,
  ];
  const isClosing = (p) => closingMatchers.some((re) => re.test(p));

  const intro = paragraphs.find((p) => !isClosing(p)) || paragraphs[0];
  const body = paragraphs.filter((p) => p !== intro && !isClosing(p));
  const chunkSize = Math.max(1, Math.ceil(body.length / 3) || 1);
  const chunks = [
    body.slice(0, chunkSize),
    body.slice(chunkSize, chunkSize * 2),
    body.slice(chunkSize * 2),
  ].filter((c) => c.length);

  const profileRows = [
    { label: 'Mã số thuế', value: COMPANY_PROFILE.taxCode },
    { label: 'Địa chỉ thuế', value: company?.address || COMPANY_PROFILE.taxAddress },
    { label: 'Địa chỉ', value: company?.address || COMPANY_PROFILE.address },
    { label: 'Tình trạng', value: COMPANY_PROFILE.status },
    { label: 'Tên quốc tế', value: COMPANY_PROFILE.internationalName },
    { label: 'Người đại diện', value: COMPANY_PROFILE.representative },
    { label: 'Điện thoại', value: company?.phone || COMPANY_PROFILE.phone, href: `tel:${(company?.phone || COMPANY_PROFILE.phone).replace(/\s/g, '')}` },
    { label: 'Ngày hoạt động', value: COMPANY_PROFILE.operatingDate },
    { label: 'Quản lý bởi', value: COMPANY_PROFILE.managedBy },
    { label: 'Loại hình DN', value: COMPANY_PROFILE.companyType },
    { label: 'Ngành nghề chính', value: COMPANY_PROFILE.mainIndustry },
  ];

  return (
    <div className="about-page">
      <style>{`
        .about-page {
          overflow-x: hidden;
        }

        .about-profile {
          padding: 48px 0 56px;
          background: #fff;
        }
        .about-profile-kicker {
          display: inline-block;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--accent-color);
          margin-bottom: 10px;
        }
        .about-profile-name {
          font-family: var(--font-heading);
          font-size: clamp(26px, 4vw, 40px);
          font-weight: 800;
          color: var(--primary-color);
          line-height: 1.25;
          margin: 0 0 8px;
          overflow-wrap: anywhere;
        }
        .about-profile-brand {
          color: var(--text-muted);
          font-size: 15px;
          margin: 0 0 28px;
        }
        .about-profile-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
          align-items: start;
        }
        @media (min-width: 900px) {
          .about-profile-grid {
            grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
            gap: 48px;
          }
        }
        .about-info-list {
          border-top: 1px solid var(--border-color);
        }
        .about-info-row {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 12px 16px;
          padding: 14px 0;
          border-bottom: 1px solid var(--border-color);
          align-items: start;
        }
        @media (min-width: 600px) {
          .about-info-row {
            grid-template-columns: 160px 1fr;
          }
        }
        .about-info-label {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .about-info-value {
          font-size: 15px;
          color: var(--text-dark);
          line-height: 1.55;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .about-info-value a {
          color: var(--accent-color);
          font-weight: 700;
          text-decoration: none;
        }
        .about-info-value a:hover {
          text-decoration: underline;
        }
        .about-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #166534;
          font-weight: 700;
        }
        .about-status-pill::before {
          content: '';
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
        }
        .about-branch {
          margin-top: 18px;
          padding: 16px 18px;
          background: var(--light-color);
          border-left: 3px solid var(--accent-color);
        }
        .about-branch strong {
          display: block;
          font-size: 13px;
          color: var(--accent-color);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 6px;
        }
        .about-branch p {
          margin: 0;
          font-size: 15px;
          color: var(--text-dark);
          line-height: 1.5;
          overflow-wrap: anywhere;
        }
        .about-profile-visual {
          position: relative;
          min-width: 0;
        }
        .about-profile-visual img {
          width: 100%;
          aspect-ratio: 4 / 5;
          object-fit: cover;
          border-radius: 16px;
          display: block;
          box-shadow: var(--shadow-md);
        }
        @media (max-width: 899px) {
          .about-profile-visual img {
            aspect-ratio: 16 / 10;
          }
        }
        .about-profile-badge {
          position: absolute;
          left: 16px;
          bottom: 16px;
          right: 16px;
          background: rgba(54, 52, 53, 0.92);
          color: #fff;
          padding: 14px 16px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.45;
        }
        .about-profile-badge strong {
          display: block;
          font-size: 15px;
          margin-bottom: 4px;
          color: #fff;
        }

        .about-story {
          background: var(--light-color);
          padding: 56px 0 72px;
        }
        .about-story-intro {
          max-width: 760px;
          margin: 0 auto 40px;
          text-align: center;
        }
        .about-story-intro h2 {
          font-size: clamp(24px, 3.5vw, 34px);
          margin: 8px 0 16px;
          color: var(--primary-color);
        }
        .about-story-intro p {
          font-size: clamp(15px, 2.2vw, 18px);
          line-height: 1.75;
          color: #4A5568;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .about-story-block {
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
          margin-bottom: 48px;
          align-items: center;
          min-width: 0;
        }
        @media (min-width: 900px) {
          .about-story-block {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 48px;
            margin-bottom: 64px;
          }
          .about-story-block.reverse .about-story-copy {
            order: 2;
          }
          .about-story-block.reverse .about-story-media {
            order: 1;
          }
        }
        .about-story-media {
          min-width: 0;
        }
        .about-story-media img {
          width: 100%;
          aspect-ratio: 5 / 4;
          object-fit: cover;
          border-radius: 16px;
          display: block;
          box-shadow: var(--shadow-sm);
        }
        .about-story-copy p {
          font-size: 16px;
          line-height: 1.8;
          color: #4A5568;
          margin: 0 0 16px;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .about-story-copy p:last-child {
          margin-bottom: 0;
        }

        .about-story-band {
          margin: 8px 0 56px;
          border-radius: 16px;
          overflow: hidden;
          position: relative;
          min-height: 240px;
        }
        @media (min-width: 768px) {
          .about-story-band {
            min-height: 360px;
          }
        }
        .about-story-band img {
          width: 100%;
          height: 100%;
          min-height: 240px;
          object-fit: cover;
          display: block;
        }
        @media (min-width: 768px) {
          .about-story-band img {
            min-height: 360px;
          }
        }
        .about-story-band-caption {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 28px 24px;
          background: linear-gradient(transparent, rgba(18,18,18,0.85));
          color: #fff;
          font-size: clamp(16px, 2.5vw, 22px);
          font-weight: 700;
          font-family: var(--font-heading);
          line-height: 1.35;
          overflow-wrap: anywhere;
        }

        .about-closing {
          max-width: 720px;
          margin: 0 auto;
          text-align: center;
          padding-top: 8px;
        }
        .about-closing p {
          font-size: 16px;
          line-height: 1.8;
          color: #4A5568;
          margin: 0 0 14px;
          overflow-wrap: anywhere;
        }
        .about-closing-cta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: center;
          margin-top: 28px;
        }

        .about-vm {
          padding: 56px 0 72px;
          background: #fff;
        }
        .about-vm-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }
        @media (min-width: 768px) {
          .about-vm-grid {
            grid-template-columns: 1fr 1fr;
            gap: 32px;
          }
        }
        .about-vm-item {
          padding: 28px 0 0;
          border-top: 2px solid var(--primary-color);
          min-width: 0;
        }
        .about-vm-item.accent {
          border-top-color: var(--accent-color);
        }
        .about-vm-item h3 {
          font-size: 22px;
          margin: 0 0 12px;
          color: var(--primary-color);
        }
        .about-vm-item.accent h3 {
          color: var(--accent-color);
        }
        .about-vm-item p {
          margin: 0;
          color: var(--text-dark);
          line-height: 1.75;
          overflow-wrap: anywhere;
        }
      `}</style>

      <section
        className="page-header"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.72)), url("https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80")',
        }}
      >
        <div className="content-container text-center">
          <h1>Giới thiệu doanh nghiệp</h1>
          <p>Thông tin pháp lý và hành trình thương hiệu sơn KOJEC của Công ty TNHH HD Phúc Yên.</p>
        </div>
      </section>

      {/* THÔNG TIN CÔNG TY — ĐẦU TRANG */}
      <section className="about-profile">
        <div className="content-container">
          <div className="about-profile-grid">
            <div>
              <span className="about-profile-kicker">Thông tin doanh nghiệp</span>
              <h2 className="about-profile-name">{company?.name || COMPANY_PROFILE.name}</h2>
              <p className="about-profile-brand">
                Thương hiệu sơn KOJEC · {COMPANY_PROFILE.internationalName}
              </p>

              <div className="about-info-list">
                {profileRows.map((row) => (
                  <div className="about-info-row" key={row.label}>
                    <div className="about-info-label">{row.label}</div>
                    <div className="about-info-value">
                      {row.label === 'Tình trạng' ? (
                        <span className="about-status-pill">{row.value}</span>
                      ) : row.href ? (
                        <a href={row.href}>{row.value}</a>
                      ) : (
                        row.value
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="about-branch">
                <strong>Đơn vị liên quan</strong>
                <p>
                  Ông {COMPANY_PROFILE.representative} đồng thời đại diện{' '}
                  {COMPANY_PROFILE.branch}.
                </p>
              </div>
            </div>

            <div className="about-profile-visual">
              <img src={STORY_IMAGES[0].src} alt={STORY_IMAGES[0].alt} />
              <div className="about-profile-badge">
                <strong>{COMPANY_PROFILE.mainIndustry}</strong>
                Đại diện pháp luật: {COMPANY_PROFILE.representative}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NỘI DUNG DÀI + ẢNH XEN KẼ */}
      <section className="about-story">
        <div className="content-container">
          <div className="about-story-intro">
            <span className="about-profile-kicker">Thương hiệu KOJEC</span>
            <h2>Công nghệ xanh & Nano Filter</h2>
            {intro ? <p>{intro}</p> : (
              <p>{company?.aboutShort || 'Đang tải nội dung giới thiệu...'}</p>
            )}
          </div>

          {chunks[0] && (
            <div className="about-story-block">
              <div className="about-story-media">
                <img src={STORY_IMAGES[1].src} alt={STORY_IMAGES[1].alt} />
              </div>
              <div className="about-story-copy">
                {chunks[0].map((p, i) => (
                  <p key={`c0-${i}`}>{p}</p>
                ))}
              </div>
            </div>
          )}

          <div className="about-story-band">
            <img src={STORY_IMAGES[2].src} alt={STORY_IMAGES[2].alt} />
            <div className="about-story-band-caption">
              Hoàn thiện công trình — bảo vệ ngôi nhà Việt với công nghệ sơn tiên tiến
            </div>
          </div>

          {chunks[1] && (
            <div className="about-story-block reverse">
              <div className="about-story-copy">
                {chunks[1].map((p, i) => (
                  <p key={`c1-${i}`}>{p}</p>
                ))}
              </div>
              <div className="about-story-media">
                <img src={STORY_IMAGES[3].src} alt={STORY_IMAGES[3].alt} />
              </div>
            </div>
          )}

          {chunks[2] && (
            <div className="about-story-block">
              <div className="about-story-media">
                <img src={STORY_IMAGES[4].src} alt={STORY_IMAGES[4].alt} />
              </div>
              <div className="about-story-copy">
                {chunks[2].map((p, i) => (
                  <p key={`c2-${i}`}>{p}</p>
                ))}
              </div>
            </div>
          )}

          <div className="about-closing">
            <p>
              Sơn KOJEC rất mong trở thành người bạn đồng hành tin cậy cùng các công trình của quý khách hàng.
            </p>
            <p>Chúc quý khách thành công và thịnh vượng.</p>
            <div className="about-closing-cta">
              <Link to="/san-pham" className="btn btn-primary">
                Xem sản phẩm <i className="fa-solid fa-arrow-right" />
              </Link>
              <Link to="/lien-he" className="btn btn-outline">
                Liên hệ tư vấn
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-vm">
        <div className="content-container">
          <div className="about-vm-grid">
            <div className="about-vm-item">
              <h3>Tầm nhìn</h3>
              <p>
                Trở thành thương hiệu sơn và chất phủ đồng hành vững chắc với các công trình hoàn thiện tại Việt Nam,
                mang công nghệ xanh và tiêu chuẩn an toàn đến từng không gian sống.
              </p>
            </div>
            <div className="about-vm-item accent">
              <h3>Sứ mệnh</h3>
              <p>
                Nghiên cứu và cung cấp giải pháp sơn chất lượng cao, thân thiện môi trường, phù hợp khí hậu nhiệt đới,
                cùng dịch vụ tư vấn và hệ thống đại lý phủ rộng trên toàn quốc.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
