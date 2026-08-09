import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import ArticleEditor from '../components/ArticleEditor';

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [tk, setTk] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.login(tk, pw);
      if (res.token) onLogin(res.token);
      else setError('Sai tài khoản, mật khẩu hoặc lỗi server.');
    } catch {
      setError('Sai tài khoản hoặc mật khẩu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-page section-padding" style={{ display: 'flex', alignItems: 'center', minHeight: '100vh' }}>
      <div className="content-container" style={{ maxWidth: 450 }}>
        <div className="admin-card" style={{ padding: 40, textAlign: 'center' }}>
          <h2 style={{ marginBottom: 8, color: 'var(--primary-color)' }}>ĐĂNG NHẬP HỆ THỐNG</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>Trang dành riêng cho Quản trị viên</p>
          {error && <p style={{ color: 'var(--danger-color)', marginBottom: 16, fontSize: 14 }}><i className="fa-solid fa-circle-xmark" /> {error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label>Tài Khoản Admin</label>
              <input type="text" value={tk} onChange={(e) => setTk(e.target.value)} placeholder="Nhập tên tài khoản..." required autoFocus />
            </div>
            <div className="admin-form-group" style={{ marginTop: 16, marginBottom: 24 }}>
              <label>Mật Khẩu</label>
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Nhập mật khẩu..." required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? <><i className="fa-solid fa-spinner fa-spin" /> Đang xác thực...</> : <><i className="fa-solid fa-lock-open" /> Đăng Nhập</>}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

// ─── Admin Tab: Thông Tin Công Ty ─────────────────────────────────────────────
function CompanyTab() {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [uploadingField, setUploadingField] = useState(null);

  useEffect(() => { api.getCompanyInfo().then(setForm); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateCompanyInfo(form);
      setMsg({ type: 'success', text: 'Lưu thông tin thành công!' });
    } catch {
      setMsg({ type: 'error', text: 'Lỗi khi lưu. Vui lòng thử lại.' });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const handleUpload = async (e, fieldKey) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const res = await api.uploadImage(file);
      handleChange(fieldKey, res.url || res.path);
      setMsg({ type: 'success', text: 'Tải ảnh lên thành công! Bấm Lưu Thay Đổi để áp dụng.' });
    } catch {
      setMsg({ type: 'error', text: 'Lỗi tải ảnh lên.' });
    } finally {
      setUploadingField(null);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const fields = [
    { key: 'name', label: 'Tên thương hiệu', type: 'text' },
    { key: 'address', label: 'Địa chỉ', type: 'text' },
    { key: 'phone', label: 'Số điện thoại', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'hero_title', label: 'Tiêu đề Hero (Hỗ trợ thẻ HTML <span>)', type: 'text' },
    { key: 'aboutShort', label: 'Mô tả ngắn', type: 'text' },
    { key: 'hero_image', label: 'Ảnh Hero (URL hoặc Upload)', type: 'image' },
    { key: 'logo', label: 'Logo Website (URL hoặc Upload)', type: 'image' },
  ];

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>Thông Tin Công Ty & Giao Diện Hero</h3>
      {msg && <div style={{ padding: '12px 16px', borderRadius: 8, marginBottom: 16, backgroundColor: msg.type === 'success' ? '#d4edda' : '#f8d7da', color: msg.type === 'success' ? '#155724' : '#721c24' }}>{msg.text}</div>}
      <form onSubmit={handleSave} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {fields.map((f) => (
            <div key={f.key} className="admin-form-group" style={{ gridColumn: f.type === 'image' ? '1 / -1' : 'auto' }}>
              <label>{f.label}</label>
              {f.type === 'image' ? (
                <div style={{ display: 'flex', gap: 12 }}>
                  <input type="text" value={form[f.key] || ''} onChange={(e) => handleChange(f.key, e.target.value)} placeholder={`Nhập URL ảnh ${f.key}...`} style={{ flex: 1 }} />
                  <label className="btn btn-outline" style={{ cursor: 'pointer', margin: 0, padding: '8px 16px' }}>
                    {uploadingField === f.key ? <i className="fa-solid fa-spinner fa-spin" /> : <i className="fa-solid fa-upload" />} Tải Lên
                    <input type="file" accept="image/*,video/*" style={{ display: 'none' }} onChange={(e) => handleUpload(e, f.key)} />
                  </label>
                </div>
              ) : (
                <input type="text" value={form[f.key] || ''} onChange={(e) => handleChange(f.key, e.target.value)} />
              )}
            </div>
          ))}
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Giới thiệu chi tiết (aboutLong)</label>
            <ReactQuill theme="snow" value={form.aboutLong || ''} onChange={(val) => handleChange('aboutLong', val)} style={{ backgroundColor: '#fff', borderRadius: 8 }} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ marginTop: 16 }}>
          {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Đang lưu...</> : <><i className="fa-solid fa-floppy-disk" /> Lưu Thay Đổi</>}
        </button>
      </form>
    </div>
  );
}

// ─── Admin Tab: Banners ───────────────────────────────────────────────────────
function BannersTab() {
  const [banners, setBanners] = useState([]);
  const [url, setUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => api.getBanners().then(setBanners);
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!url) return;
    await api.createBanner({ image: url });
    setUrl('');
    load();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      await api.createBanner({ image: res.url || res.path });
      load();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa banner này?')) return;
    await api.deleteBanner(id);
    load();
  };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>Quản Lý Banners</h3>
      <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 24 }}>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Nhập URL ảnh banner..." style={{ flex: 1, minWidth: 200, padding: '10px 16px', border: '1px solid var(--border-color)', borderRadius: 8 }} />
          <button type="submit" className="btn btn-primary btn-sm"><i className="fa-solid fa-plus" /> Thêm URL</button>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            {uploading ? <><i className="fa-solid fa-spinner fa-spin" /> Đang tải...</> : <><i className="fa-solid fa-upload" /> Upload Ảnh</>}
            <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
          </label>
        </form>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {banners.map((b) => (
          <div key={b.id} style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <img src={b.image} alt="banner" style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} />
            <button onClick={() => handleDelete(b.id)} style={{ position: 'absolute', top: 8, right: 8, background: 'var(--danger-color)', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 12 }}>
              <i className="fa-solid fa-trash" />
            </button>
          </div>
        ))}
        {banners.length === 0 && <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1' }}>Chưa có banner nào. Thêm banner bên trên.</p>}
      </div>
    </div>
  );
}

// ─── Admin Tab: Products ──────────────────────────────────────────────────────
function ProductsTab() {
  const EMPTY = { name: '', description: '', category: 'noi-that', durability: '', coverage: 12, image: '' };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = () => api.getProducts().then(setItems);
  useEffect(() => { load(); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) { await api.updateProduct(editing, form); setEditing(null); }
    else await api.createProduct(form);
    setForm(EMPTY);
    load();
  };

  const handleEdit = (p) => { setForm(p); setEditing(p.id); window.scrollTo(0, 0); };
  const handleDelete = async (id) => { if (!window.confirm('Xóa sản phẩm này?')) return; await api.deleteProduct(id); load(); };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try { const res = await api.uploadImage(file); handleChange('image', res.url || res.path); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>{editing ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}</h3>
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[{ k: 'name', l: 'Tên sản phẩm' }, { k: 'durability', l: 'Độ bền' }, { k: 'coverage', l: 'Độ phủ (m²/Lít)' }].map(({ k, l }) => (
            <div key={k} className="admin-form-group">
              <label>{l}</label>
              <input type={k === 'coverage' ? 'number' : 'text'} value={form[k] || ''} onChange={(e) => handleChange(k, e.target.value)} required />
            </div>
          ))}
          <div className="admin-form-group">
            <label>Danh mục</label>
            <select value={form.category} onChange={(e) => handleChange('category', e.target.value)}>
              <option value="noi-that">Sơn Nội Thất</option>
              <option value="ngoai-that">Sơn Ngoại Thất</option>
              <option value="chong-tham">Chống Thấm</option>
            </select>
          </div>
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Mô tả</label>
            <ReactQuill theme="snow" value={form.description || ''} onChange={(val) => handleChange('description', val)} style={{ backgroundColor: '#fff', borderRadius: 8 }} />
          </div>
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Ảnh sản phẩm</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input type="text" value={form.image || ''} onChange={(e) => handleChange('image', e.target.value)} placeholder="URL ảnh..." style={{ flex: 1 }} />
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                {uploading ? 'Đang tải...' : <><i className="fa-solid fa-upload" /> Upload</>}
                <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
              </label>
            </div>
            {form.image && <img src={form.image} style={{ height: 80, borderRadius: 8, marginTop: 8 }} />}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="btn btn-primary btn-sm"><i className={`fa-solid ${editing ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editing ? 'Lưu Thay Đổi' : 'Thêm Sản Phẩm'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Hủy</button>}
        </div>
      </form>

      <h3 style={{ marginBottom: 16 }}>Danh Sách Sản Phẩm ({items.length})</h3>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead><tr><th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Độ bền</th><th>Thao tác</th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td><img src={p.image} style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 6 }} /></td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.durability}</td>
                <td>
                  <button className="btn btn-outline btn-sm" style={{ marginRight: 8, fontSize: 12 }} onClick={() => handleEdit(p)}><i className="fa-solid fa-pen" /></button>
                  <button className="btn btn-sm" style={{ background: 'var(--danger-color)', color: '#fff', fontSize: 12 }} onClick={() => handleDelete(p.id)}><i className="fa-solid fa-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Admin Tab: Colors ────────────────────────────────────────────────────────
function ColorsTab() {
  const EMPTY = { name: '', hex: '#ED3137', code: '', category: 'main' };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);

  const load = () => api.getColors().then(setItems);
  useEffect(() => { load(); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) { await api.updateColor(editing, form); setEditing(null); }
    else await api.createColor(form);
    setForm(EMPTY);
    load();
  };

  const handleEdit = (c) => { setForm(c); setEditing(c.id); };
  const handleDelete = async (id) => { if (!window.confirm('Xóa màu này?')) return; await api.deleteColor(id); load(); };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>{editing ? 'Sửa Màu' : 'Thêm Màu Mới'}</h3>
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          <div className="admin-form-group"><label>Tên màu</label><input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required /></div>
          <div className="admin-form-group"><label>Mã hex</label><div style={{ display: 'flex', gap: 8 }}><input type="color" value={form.hex} onChange={(e) => handleChange('hex', e.target.value)} style={{ height: 42, width: 50, padding: 0, border: 'none' }} /><input type="text" value={form.hex} onChange={(e) => handleChange('hex', e.target.value)} /></div></div>
          <div className="admin-form-group"><label>Mã sơn</label><input type="text" value={form.code} onChange={(e) => handleChange('code', e.target.value)} placeholder="KOJEC-001" /></div>
          <div className="admin-form-group"><label>Nhóm màu</label>
            <select value={form.category} onChange={(e) => handleChange('category', e.target.value)}>
              <option value="main">Màu Thương Hiệu</option>
              <option value="pastel">Màu Nhẹ Nhàng</option>
              <option value="earth">Màu Ấm Áp</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="btn btn-primary btn-sm"><i className={`fa-solid ${editing ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editing ? 'Lưu' : 'Thêm'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Hủy</button>}
        </div>
      </form>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
        {items.map((c) => (
          <div key={c.id} style={{ padding: 16, backgroundColor: '#fff', borderRadius: 10, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 6, backgroundColor: c.hex, flexShrink: 0, border: '1px solid rgba(0,0,0,0.1)' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.code}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-color)', fontSize: 13 }} onClick={() => handleEdit(c)}><i className="fa-solid fa-pen" /></button>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger-color)', fontSize: 13 }} onClick={() => handleDelete(c.id)}><i className="fa-solid fa-trash" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Admin Tab: Stores ────────────────────────────────────────────────────────
function StoresTab() {
  const EMPTY = { name: '', address: '', phone: '', province: '', maps_link: '' };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);

  const load = () => api.getStores().then(setItems);
  useEffect(() => { load(); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) { await api.updateStore(editing, form); setEditing(null); }
    else await api.createStore(form);
    setForm(EMPTY);
    load();
  };

  const handleEdit = (s) => { setForm(s); setEditing(s.id); };
  const handleDelete = async (id) => { if (!window.confirm('Xóa đại lý này?')) return; await api.deleteStore(id); load(); };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>{editing ? 'Sửa Đại Lý' : 'Thêm Đại Lý Mới'}</h3>
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[{ k: 'name', l: 'Tên đại lý' }, { k: 'phone', l: 'Số điện thoại' }, { k: 'province', l: 'Tỉnh / Thành phố' }, { k: 'maps_link', l: 'Link Google Maps' }].map(({ k, l }) => (
            <div key={k} className="admin-form-group"><label>{l}</label><input type="text" value={form[k] || ''} onChange={(e) => handleChange(k, e.target.value)} required={k !== 'maps_link'} /></div>
          ))}
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Địa chỉ</label>
            <input type="text" value={form.address || ''} onChange={(e) => handleChange('address', e.target.value)} required />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="btn btn-primary btn-sm"><i className={`fa-solid ${editing ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editing ? 'Lưu Thay Đổi' : 'Thêm Đại Lý'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Hủy</button>}
        </div>
      </form>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead><tr><th>Tên đại lý</th><th>Địa chỉ</th><th>Tỉnh</th><th>Điện thoại</th><th>Thao tác</th></tr></thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td style={{ fontSize: 13 }}>{s.address}</td>
                <td>{s.province}</td>
                <td>{s.phone}</td>
                <td>
                  <button className="btn btn-outline btn-sm" style={{ marginRight: 8, fontSize: 12 }} onClick={() => handleEdit(s)}><i className="fa-solid fa-pen" /></button>
                  <button className="btn btn-sm" style={{ background: 'var(--danger-color)', color: '#fff', fontSize: 12 }} onClick={() => handleDelete(s.id)}><i className="fa-solid fa-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Admin Tab: Tổng Quan (Dashboard) ──────────────────────────────────────────
function DashboardTab() {
  const [stats, setStats] = useState({ products: 0, colors: 0, stores: 0, articles: 0, projects: 0, contacts: 0 });

  useEffect(() => {
    Promise.all([
      api.getProducts(),
      api.getColors(),
      api.getStores(),
      api.getArticles(),
      api.getProjects(),
      api.getContacts()
    ]).then(([prods, cols, stores, arts, projs, conts]) => {
      setStats({
        products: prods.length,
        colors: cols.length,
        stores: stores.length,
        articles: arts.length,
        projects: projs.length,
        contacts: conts.length,
      });
    }).catch(console.error);
  }, []);

  const cards = [
    { label: 'Sản Phẩm', value: stats.products, icon: 'fa-paint-roller', color: '#3b82f6' },
    { label: 'Bảng Màu', value: stats.colors, icon: 'fa-palette', color: '#10b981' },
    { label: 'Đại Lý', value: stats.stores, icon: 'fa-store', color: '#f59e0b' },
    { label: 'Tin Tức', value: stats.articles, icon: 'fa-newspaper', color: '#8b5cf6' },
    { label: 'Công Trình', value: stats.projects, icon: 'fa-city', color: '#ec4899' },
    { label: 'Liên Hệ', value: stats.contacts, icon: 'fa-envelope-open-text', color: '#ef4444' }
  ];

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>Tổng Quan Hệ Thống</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 32 }}>
        {cards.map((c, i) => (
          <div key={i} style={{ backgroundColor: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', backgroundColor: `${c.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color, fontSize: 24 }}>
              <i className={`fa-solid ${c.icon}`} />
            </div>
            <div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{c.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-dark)' }}>{c.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Admin Tab: Cài Đặt (Settings) ─────────────────────────────────────────────
function SettingsTab() {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      return setMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp!' });
    }
    if (form.newPassword.length < 6) {
      return setMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự!' });
    }

    setSaving(true);
    try {
      await api.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      setMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Sai mật khẩu cũ hoặc có lỗi xảy ra.' });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h3 style={{ marginBottom: 24 }}>Đổi Mật Khẩu Đăng Nhập</h3>
      {msg && <div style={{ padding: '12px 16px', borderRadius: 8, marginBottom: 16, backgroundColor: msg.type === 'success' ? '#d4edda' : '#f8d7da', color: msg.type === 'success' ? '#155724' : '#721c24' }}>{msg.text}</div>}
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24 }}>
        <div className="admin-form-group">
          <label>Mật khẩu hiện tại</label>
          <input type="password" value={form.oldPassword} onChange={(e) => handleChange('oldPassword', e.target.value)} required />
        </div>
        <div className="admin-form-group">
          <label>Mật khẩu mới</label>
          <input type="password" value={form.newPassword} onChange={(e) => handleChange('newPassword', e.target.value)} required />
        </div>
        <div className="admin-form-group">
          <label>Xác nhận mật khẩu mới</label>
          <input type="password" value={form.confirmPassword} onChange={(e) => handleChange('confirmPassword', e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
          {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Đang lưu...</> : <><i className="fa-solid fa-key" /> Đổi Mật Khẩu</>}
        </button>
      </form>
    </div>
  );
}

// ─── Admin Tab: Tin Tức (Articles) ───────────────────────────────────────────
function ArticlesTab() {
  const EMPTY = { title: '', summary: '', content: '', thumbnail: '', is_featured: false };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = () => api.getArticles().then(setItems);
  useEffect(() => { load(); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, is_featured: form.is_featured ? 1 : 0 };
    if (editing) { await api.updateArticle(editing, payload); setEditing(null); }
    else await api.createArticle(payload);
    setForm(EMPTY);
    load();
  };

  const handleEdit = (p) => {
    setForm({ ...p, summary: p.summary || '', is_featured: !!p.is_featured });
    setEditing(p.id);
    window.scrollTo(0, 0);
  };
  const handleDelete = async (id) => { if (!window.confirm('Xóa bài viết này?')) return; await api.deleteArticle(id); load(); };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try { const res = await api.uploadImage(file); handleChange('thumbnail', res.url || res.path); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>{editing ? 'Sửa Bài Viết' : 'Thêm Bài Viết Mới'}</h3>
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="admin-form-group">
            <label>Tiêu đề bài viết</label>
            <input type="text" value={form.title || ''} onChange={(e) => handleChange('title', e.target.value)} required />
          </div>
          <div className="admin-form-group">
            <label>Mô tả ngắn</label>
            <textarea
              value={form.summary || ''}
              onChange={(e) => handleChange('summary', e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Hiện dưới tiêu đề ở trang chi tiết và làm đoạn trích ở danh sách tin tức..."
              style={{ width: '100%', resize: 'vertical' }}
            />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              {(form.summary || '').length}/300 ký tự
            </div>
          </div>
          <div className="admin-form-group">
            <label>Ảnh bìa (Thumbnail)</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input type="text" value={form.thumbnail || ''} onChange={(e) => handleChange('thumbnail', e.target.value)} placeholder="URL ảnh..." style={{ flex: 1 }} />
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                {uploading ? 'Đang tải...' : <><i className="fa-solid fa-upload" /> Upload</>}
                <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
              </label>
            </div>
            {form.thumbnail && <img src={form.thumbnail} style={{ height: 80, borderRadius: 8, marginTop: 8, objectFit: 'cover' }} />}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
            <input 
              type="checkbox" 
              id="is_featured" 
              checked={!!form.is_featured} 
              onChange={(e) => handleChange('is_featured', e.target.checked)} 
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
            <label htmlFor="is_featured" style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text-dark)' }}>Hiển thị trên Trang chủ (Bài viết nổi bật)</label>
          </div>
          <div className="admin-form-group">
            <label>Nội dung bài viết</label>
            <ArticleEditor value={form.content || ''} onChange={(val) => handleChange('content', val)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button type="submit" className="btn btn-primary btn-sm"><i className={`fa-solid ${editing ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editing ? 'Lưu Thay Đổi' : 'Đăng Bài Viết'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Hủy</button>}
        </div>
      </form>

      <h3 style={{ marginBottom: 16 }}>Danh Sách Bài Viết ({items.length})</h3>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead><tr><th>Ảnh</th><th>Tiêu đề</th><th>Mô tả ngắn</th><th>Nổi bật</th><th>Ngày đăng</th><th>Thao tác</th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td><img src={p.thumbnail} style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} /></td>
                <td style={{ fontWeight: 600 }}>{p.title}</td>
                <td style={{ maxWidth: 220, fontSize: 13, color: 'var(--text-muted)' }}>
                  {(p.summary || '').slice(0, 80)}{(p.summary || '').length > 80 ? '…' : ''}
                </td>
                <td>
                  {p.is_featured ? (
                    <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 500 }}><i className="fa-solid fa-star" /> Bật</span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Tắt</span>
                  )}
                </td>
                <td>{new Date(p.created_at).toLocaleDateString('vi-VN')}</td>
                <td>
                  <button className="btn btn-outline btn-sm" style={{ marginRight: 8, fontSize: 12 }} onClick={() => handleEdit(p)}><i className="fa-solid fa-pen" /></button>
                  <button className="btn btn-sm" style={{ background: 'var(--danger-color)', color: '#fff', fontSize: 12 }} onClick={() => handleDelete(p.id)}><i className="fa-solid fa-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Admin Tab: Công Trình (Projects) ──────────────────────────────────────────
function ProjectsTab() {
  const EMPTY = { name: '', location: '', description: '', image: '', is_featured: false };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = () => api.getProjects().then(setItems);
  useEffect(() => { load(); }, []);

  const handleChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, is_featured: form.is_featured ? 1 : 0 };
    if (editing) { await api.updateProject(editing, payload); setEditing(null); }
    else await api.createProject(payload);
    setForm(EMPTY);
    load();
  };

  const handleEdit = (p) => { 
    setForm({ ...p, is_featured: !!p.is_featured }); 
    setEditing(p.id); 
    window.scrollTo(0, 0); 
  };
  const handleDelete = async (id) => { if (!window.confirm('Xóa công trình này?')) return; await api.deleteProject(id); load(); };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try { const res = await api.uploadImage(file); handleChange('image', res.url || res.path); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>{editing ? 'Sửa Công Trình' : 'Thêm Công Trình'}</h3>
      <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="admin-form-group">
            <label>Tên công trình</label>
            <input type="text" value={form.name || ''} onChange={(e) => handleChange('name', e.target.value)} required />
          </div>
          <div className="admin-form-group">
            <label>Địa điểm</label>
            <input type="text" value={form.location || ''} onChange={(e) => handleChange('location', e.target.value)} />
          </div>
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Mô tả ngắn</label>
            <textarea rows={3} value={form.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
          </div>
          <div className="admin-form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Hình ảnh thực tế</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input type="text" value={form.image || ''} onChange={(e) => handleChange('image', e.target.value)} placeholder="URL ảnh..." style={{ flex: 1 }} />
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                {uploading ? 'Đang tải...' : <><i className="fa-solid fa-upload" /> Upload</>}
                <input type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
              </label>
            </div>
            {form.image && <img src={form.image} style={{ height: 100, borderRadius: 8, marginTop: 8, objectFit: 'cover' }} />}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, gridColumn: '1 / -1', margin: '8px 0' }}>
            <input 
              type="checkbox" 
              id="proj_is_featured" 
              checked={!!form.is_featured} 
              onChange={(e) => handleChange('is_featured', e.target.checked)} 
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
            <label htmlFor="proj_is_featured" style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text-dark)' }}>Hiển thị trên Trang chủ (Công trình nổi bật)</label>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button type="submit" className="btn btn-primary btn-sm"><i className={`fa-solid ${editing ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editing ? 'Lưu Thay Đổi' : 'Thêm Mới'}</button>
          {editing && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(EMPTY); }}>Hủy</button>}
        </div>
      </form>

      <h3 style={{ marginBottom: 16 }}>Danh Sách Công Trình ({items.length})</h3>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead><tr><th>Ảnh</th><th>Tên công trình</th><th>Nổi bật</th><th>Địa điểm</th><th>Thao tác</th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td><img src={p.image} style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} /></td>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>
                  {p.is_featured ? (
                    <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 500 }}><i className="fa-solid fa-star" /> Bật</span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Tắt</span>
                  )}
                </td>
                <td>{p.location}</td>
                <td>
                  <button className="btn btn-outline btn-sm" style={{ marginRight: 8, fontSize: 12 }} onClick={() => handleEdit(p)}><i className="fa-solid fa-pen" /></button>
                  <button className="btn btn-sm" style={{ background: 'var(--danger-color)', color: '#fff', fontSize: 12 }} onClick={() => handleDelete(p.id)}><i className="fa-solid fa-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Admin Tab: Khách Liên Hệ (Contacts) ─────────────────────────────────────
function ContactsTab() {
  const [items, setItems] = useState([]);

  const load = () => api.getContacts().then(setItems);
  useEffect(() => { load(); }, []);

  const handleMarkRead = async (id) => {
    await api.markContactRead(id);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa tin nhắn này?')) return;
    await api.deleteContact(id);
    load();
  };

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>Danh Sách Khách Liên Hệ ({items.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((c) => (
          <div key={c.id} style={{ backgroundColor: '#fff', borderRadius: 12, border: c.is_read ? '1px solid var(--border-color)' : '1px solid var(--accent-color)', padding: 20, boxShadow: 'var(--shadow-sm)', opacity: c.is_read ? 0.8 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: 18, color: c.is_read ? 'var(--text-dark)' : 'var(--accent-color)' }}>{c.name} {c.is_read ? '' : <span style={{ fontSize: 12, background: 'var(--accent-color)', color: '#fff', padding: '2px 6px', borderRadius: 10, marginLeft: 8 }}>Mới</span>}</h4>
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  <i className="fa-solid fa-phone" style={{ marginRight: 6 }} /> {c.phone} &nbsp;|&nbsp; 
                  <i className="fa-regular fa-clock" style={{ marginRight: 6 }} /> {new Date(c.created_at).toLocaleString('vi-VN')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {!c.is_read && <button className="btn btn-outline btn-sm" onClick={() => handleMarkRead(c.id)}><i className="fa-solid fa-check" /> Đã xử lý</button>}
                <button className="btn btn-outline btn-sm" style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }} onClick={() => handleDelete(c.id)}><i className="fa-solid fa-trash" /></button>
              </div>
            </div>
            <div style={{ backgroundColor: 'var(--bg-light)', padding: 12, borderRadius: 8, color: 'var(--text-dark)', whiteSpace: 'pre-wrap' }}>
              {c.message || <i>(Không để lại lời nhắn)</i>}
            </div>
          </div>
        ))}
        {items.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Chưa có tin nhắn nào từ khách hàng.</p>}
      </div>
    </div>
  );
}

// ─── Admin Page (Main) ────────────────────────────────────────────────────────
const TABS = [
  { key: 'dashboard', label: 'Tổng Quan', icon: 'fa-chart-pie', component: DashboardTab },
  { key: 'company', label: 'Thông Tin', icon: 'fa-building', component: CompanyTab },
  { key: 'banners', label: 'Banners', icon: 'fa-images', component: BannersTab },
  { key: 'products', label: 'Sản Phẩm', icon: 'fa-paint-roller', component: ProductsTab },
  { key: 'colors', label: 'Bảng Màu', icon: 'fa-palette', component: ColorsTab },
  { key: 'stores', label: 'Đại Lý', icon: 'fa-store', component: StoresTab },
  { key: 'articles', label: 'Tin Tức', icon: 'fa-newspaper', component: ArticlesTab },
  { key: 'projects', label: 'Công Trình', icon: 'fa-city', component: ProjectsTab },
  { key: 'contacts', label: 'Liên Hệ', icon: 'fa-envelope-open-text', component: ContactsTab },
  { key: 'settings', label: 'Bảo Mật', icon: 'fa-shield-halved', component: SettingsTab },
];

export default function AdminPage() {
  const { isAuthenticated, loginSuccess, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => { document.title = 'Quản Trị - Hãng Sơn KOJEC'; }, []);

  if (!isAuthenticated) return <LoginScreen onLogin={loginSuccess} />;

  const ActiveComponent = TABS.find((t) => t.key === activeTab)?.component;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--light-color)' }}>
      {/* SIDEBAR FIXED BÊN TRÁI */}
      <aside style={{ 
        width: 260, 
        backgroundColor: '#fff', 
        borderRight: '1px solid var(--border-color)', 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        height: '100vh', 
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-sm)',
        zIndex: 100
      }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, margin: 0, display: 'flex', alignItems: 'center', color: 'var(--primary-color)' }}>
            <i className="fa-solid fa-shield-halved" style={{ color: 'var(--accent-color)', marginRight: 10 }} /> 
            KOJEC Admin
          </h2>
        </div>
        
        <div className="admin-tabs" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 16px', flex: 1 }}>
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`admin-tab-btn${activeTab === t.key ? ' active' : ''}`}
              onClick={() => setActiveTab(t.key)}
              style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
            >
              <i className={`fa-solid ${t.icon}`} style={{ width: 24, textAlign: 'center' }} /> {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={logout}>
            <i className="fa-solid fa-right-from-bracket" /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* KHU VỰC NỘI DUNG CHÍNH (Chiếm phần còn lại) */}
      <main style={{ flex: 1, marginLeft: 260, padding: 32 }}>
        <div className="admin-content-panel" style={{ padding: 32, backgroundColor: '#fff', borderRadius: 12, border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)', minHeight: 'calc(100vh - 64px)' }}>
          {ActiveComponent && <ActiveComponent />}
        </div>
      </main>
    </div>
  );
}
