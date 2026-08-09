import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as api from '../services/api';

export default function LienHePage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', subject: '', message: '' });
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: '' }
  const [submitting, setSubmitting] = useState(false);
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(true);

  useEffect(() => {
    document.title = 'Thông Tin Liên Hệ - Hãng Sơn KOJEC';
    window.scrollTo(0, 0);
    
    // Fetch stores
    api.getStores()
      .then(setStores)
      .catch(console.error)
      .finally(() => setLoadingStores(false));

    const color = searchParams.get('color');
    const hex = searchParams.get('hex');
    const liters = searchParams.get('liters');
    const buckets = searchParams.get('buckets');
    if (color || liters || buckets) {
      const parts = [
        color ? `Mã màu quan tâm: ${color}${hex ? ` (${hex})` : ''}` : '',
        liters ? `Lượng sơn dự toán: ~${liters}L` : '',
        buckets ? `Số thùng gợi ý: ${buckets} thùng (~5L)` : '',
        'Tôi muốn được tư vấn thêm.',
      ].filter(Boolean);
      setForm((f) => ({ ...f, message: parts.join('\n') }));
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.address) return setStatus({ type: 'error', text: 'Vui lòng điền đủ thông tin bắt buộc!' });
    
    setSubmitting(true);
    try {
      await api.submitContact(form);
      setStatus({ type: 'success', text: 'Cảm ơn bạn! Chúng tôi đã nhận được thông tin và sẽ liên hệ lại sớm nhất.' });
      setForm({ name: '', email: '', phone: '', address: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: 'Có lỗi xảy ra, vui lòng thử lại sau.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#fff' }}>
      <section className="section-padding">
        <div className="content-container">
          <h1 style={{ textAlign: 'center', fontSize: 32, fontWeight: 700, color: '#333', marginBottom: 48, textTransform: 'uppercase' }}>Thông Tin Liên Hệ</h1>
          
          <style>{`
            .contact-form-row {
              display: grid;
              grid-template-columns: 140px 1fr;
              gap: 16px;
              align-items: center;
            }
            @media (max-width: 576px) {
              .contact-form-row { grid-template-columns: 1fr; gap: 4px; align-items: start; }
            }
            .contact-label {
              font-weight: 700;
              color: #333;
              font-size: 14px;
            }
            .contact-label span { color: #e53935; }
            .contact-input {
              width: 100%;
              padding: 12px 16px;
              border-radius: 24px;
              border: 1px solid #ddd;
              outline: none;
              font-size: 14px;
              transition: 0.2s;
            }
            .contact-input:focus { border-color: var(--accent-color); }
            .contact-textarea {
              width: 100%;
              padding: 16px;
              border-radius: 16px;
              border: 1px solid #ddd;
              outline: none;
              font-size: 14px;
              resize: vertical;
              min-height: 120px;
              transition: 0.2s;
            }
            .contact-textarea:focus { border-color: var(--accent-color); }
            
            .agencies-grid {
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
              gap: 24px;
              margin-top: 24px;
            }
          `}</style>
          
          {/* Phần trên: Form */}
          <div style={{ backgroundColor: '#f2f2f2', padding: '40px 32px', borderRadius: 8, maxWidth: 800, margin: '0 auto 60px' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#333', textTransform: 'uppercase' }}>Đăng Ký Thông Tin</h3>
            <p style={{ color: '#555', fontSize: 14, lineHeight: 1.6, marginBottom: 32 }}>
              Bạn muốn trở thành đại lý chính thức của sơn Kojec hay cần tư vấn về sản phẩm, màu sắc? Liên hệ ngay với chúng tôi để được hỗ trợ kịp thời nhé!
            </p>
            
            {status && (
              <div style={{ padding: '12px 16px', borderRadius: 8, marginBottom: 24, backgroundColor: status.type === 'success' ? '#dcfce7' : '#fee2e2', color: status.type === 'success' ? '#166534' : '#991b1b', fontSize: 14 }}>
                {status.text}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="contact-form-row">
                <div className="contact-label">Họ và tên <span>*</span></div>
                <input type="text" className="contact-input" placeholder="Họ và tên..." value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="contact-form-row">
                <div className="contact-label">Email <span>*</span></div>
                <input type="email" className="contact-input" placeholder="Email..." value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="contact-form-row">
                <div className="contact-label">Số điện thoại <span>*</span></div>
                <input type="tel" className="contact-input" placeholder="Số điện thoại..." value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
              </div>
              <div className="contact-form-row">
                <div className="contact-label">Địa chỉ <span>*</span></div>
                <input type="text" className="contact-input" placeholder="Địa chỉ..." value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} required />
              </div>
              <div className="contact-form-row">
                <div className="contact-label">Tiêu đề</div>
                <input type="text" className="contact-input" placeholder="Mở đại lý, yêu cầu khác..." value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
              <div className="contact-form-row" style={{ alignItems: 'start' }}>
                <div className="contact-label" style={{ paddingTop: 16 }}>Nội dung</div>
                <textarea className="contact-textarea" placeholder="Nhập nội dung..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16, flexWrap: 'wrap', gap: 16 }}>
                {/* Dummy recaptcha */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: 4, width: 'fit-content' }}>
                  <input type="checkbox" style={{ width: 18, height: 18 }} />
                  <span style={{ fontSize: 13, color: '#333' }}>Tôi không phải là người máy</span>
                  <img src="https://www.gstatic.com/recaptcha/api2/logo_48.png" width="24" alt="recaptcha" style={{ marginLeft: 16 }} />
                </div>
                
                <button type="submit" disabled={submitting} style={{ 
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px', 
                  borderRadius: 30, border: '1px solid #d32f2f', backgroundColor: '#fff', 
                  color: '#d32f2f', fontWeight: 600, cursor: 'pointer', transition: '0.2s', outline: 'none'
                }}>
                  {submitting ? 'ĐANG GỬI...' : 'GỬI'}
                  <div style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#d32f2f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                    <i className="fa-solid fa-arrow-right"></i>
                  </div>
                </button>
              </div>
            </form>
          </div>
          
          {/* Phần dưới: Branches (từ DB) */}
          <div style={{ borderTop: '1px solid #eee', paddingTop: 48 }}>
            <h3 style={{ fontSize: 24, fontWeight: 700, color: '#333', textAlign: 'center', textTransform: 'uppercase', marginBottom: 12 }}>Hệ Thống Đại Lý & Phân Phối</h3>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: 24 }}>Tìm cửa hàng hoặc trung tâm pha màu sơn gần bạn nhất.</p>

            {loadingStores ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: 24 }}></i> Đang tải dữ liệu...
              </div>
            ) : stores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                Chưa có dữ liệu đại lý trong hệ thống.
              </div>
            ) : (
              <div className="agencies-grid">
                {stores.map((s, i) => (
                  <div key={s.id || i} style={{ backgroundColor: '#f9f9f9', padding: '24px', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                    <h4 style={{ fontSize: 16, fontWeight: 700, color: '#333', marginBottom: 16, textTransform: 'uppercase' }}>{s.name}</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <i className="fa-solid fa-location-dot" style={{ color: '#777', marginTop: 4, width: 16, textAlign: 'center' }}></i>
                        <span style={{ fontSize: 14, color: '#555', lineHeight: 1.5 }}>{s.address} {s.province ? `- ${s.province}` : ''}</span>
                      </div>
                      {s.phone && (
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                          <i className="fa-solid fa-phone" style={{ color: '#777', width: 16, textAlign: 'center' }}></i>
                          <span style={{ fontSize: 14, color: '#555' }}>{s.phone}</span>
                        </div>
                      )}
                      {s.maps_link && (
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 4 }}>
                          <i className="fa-solid fa-map-location-dot" style={{ color: 'var(--accent-color)', width: 16, textAlign: 'center' }}></i>
                          <a href={s.maps_link} target="_blank" rel="noreferrer" style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-color)' }}>
                            Xem bản đồ
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
