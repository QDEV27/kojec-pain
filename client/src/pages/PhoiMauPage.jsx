import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getColors, getProducts } from '../services/api';
import { VISUALIZER_ROOMS } from '../data/visualizerRooms';
import ColorCanvas from '../components/visualizer/ColorCanvas';

const TABS = [
  { key: 'main', label: 'Thương hiệu' },
  { key: 'pastel', label: 'Nhẹ nhàng' },
  { key: 'earth', label: 'Ấm áp' },
];

const DEFAULT_COLOR = { hex: '#363435', name: 'Xám Than Đá', code: 'KOJEC Charcoal 01' };

const EMPTY_CALC = {
  width: '',
  length: '',
  height: '',
  doors: '',
  productId: '',
  paintCeiling: true,
  paintWalls: true,
};

function toNum(v) {
  if (v === '' || v == null) return NaN;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

function formatArea(n) {
  if (!Number.isFinite(n)) return '—';
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function formatLiters(n) {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(2);
}

function computePaint(inputs, products) {
  const w = toNum(inputs.width);
  const l = toNum(inputs.length);
  const h = toNum(inputs.height);
  const doorsRaw = toNum(inputs.doors);
  const doorsSafe = Number.isFinite(doorsRaw) ? Math.max(0, doorsRaw) : 0;

  const product = products.find((p) => String(p.id) === String(inputs.productId));
  const coverage = Number(product?.coverage) || 10;

  if (!inputs.paintCeiling && !inputs.paintWalls) {
    return { ok: false, errors: ['Chọn ít nhất một hạng mục: trần hoặc tường.'], coverage };
  }

  const hasRoom = Number.isFinite(w) && Number.isFinite(l) && w > 0 && l > 0;
  if (!hasRoom) {
    return { ok: false, errors: ['Nhập chiều rộng và chiều dài phòng (> 0).'], coverage };
  }

  if (inputs.paintWalls) {
    const hasHeight = Number.isFinite(h) && h > 0;
    if (!hasHeight) {
      return { ok: false, errors: ['Nhập chiều cao tường (> 0) để tính tường.'], coverage };
    }
  }

  const ceilingArea = inputs.paintCeiling ? w * l : 0;
  const wallArea = inputs.paintWalls ? Math.max(0, 2 * (w + l) * h - doorsSafe) : 0;
  const ceil1 = ceilingArea / coverage;
  const wall1 = wallArea / coverage;

  return {
    ok: true,
    errors: [],
    coverage,
    paintCeiling: inputs.paintCeiling,
    paintWalls: inputs.paintWalls,
    ceilingArea,
    wallArea,
    ceiling1: ceil1,
    ceiling2: ceil1 * 2,
    wall1,
    wall2: wall1 * 2,
  };
}

function RoomIcon({ variant }) {
  const highlight = '#f4b8c0';
  const edge = '#c9c9c9';
  const isCeiling = variant === 'ceiling';
  return (
    <svg viewBox="0 0 120 90" width="100%" height="100%" aria-hidden="true">
      <polygon points="20,55 60,35 100,55 60,75" fill="#f0f0f0" stroke={edge} strokeWidth="1.2" />
      <polygon points="20,55 60,75 60,95 20,75" fill="#e8e8e8" stroke={edge} strokeWidth="1.2" />
      <polygon points="100,55 60,75 60,95 100,75" fill="#dedede" stroke={edge} strokeWidth="1.2" />
      {isCeiling ? (
        <polygon points="28,42 60,26 92,42 60,58" fill={highlight} stroke="#e08a96" strokeWidth="1" opacity="0.95" />
      ) : (
        <>
          <polygon points="22,52 58,70 58,90 22,72" fill={highlight} stroke="#e08a96" strokeWidth="1" opacity="0.9" />
          <polygon points="98,52 62,70 62,90 98,72" fill={highlight} stroke="#e08a96" strokeWidth="1" opacity="0.85" />
        </>
      )}
      <polyline points="20,55 60,35 100,55 60,75 20,55" fill="none" stroke={edge} strokeWidth="1.2" />
      <line x1="60" y1="75" x2="60" y2="95" stroke={edge} strokeWidth="1.2" />
    </svg>
  );
}

function ResultCard({ variant, title, area, coat1, coat2, enabled, hasResult }) {
  return (
    <article className={`calc-part-card ${variant}${enabled ? '' : ' is-off'}`}>
      <div className="calc-part-head">
        <h4>{title}</h4>
        <div className="calc-part-icon">
          <RoomIcon variant={variant === 'ceiling' ? 'ceiling' : 'walls'} />
        </div>
      </div>
      {!hasResult ? (
        <p className="calc-pending">Nhập thông số rồi bấm Tính toán</p>
      ) : !enabled ? (
        <p className="calc-pending">Không tính hạng mục này</p>
      ) : (
        <>
          <div className="calc-metric">
            <label>Diện tích</label>
            <strong>{formatArea(area)} m²</strong>
          </div>
          <div className="calc-metric">
            <label>Lượng sơn phủ (Áp dụng cho 1 lớp)</label>
            <strong>{formatLiters(coat1)} lít</strong>
          </div>
          <div className="calc-metric">
            <label>Lượng sơn phủ (Áp dụng cho 2 lớp)</label>
            <strong>{formatLiters(coat2)} lít</strong>
          </div>
        </>
      )}
    </article>
  );
}

export default function PhoiMauPage() {
  const [colors, setColors] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('main');
  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLOR);
  const [hoverColor, setHoverColor] = useState(null);

  const [roomId, setRoomId] = useState(VISUALIZER_ROOMS[0].id);
  const [wallColors, setWallColors] = useState({});
  const [activeWallId, setActiveWallId] = useState(VISUALIZER_ROOMS[0].walls[0]?.id);

  const [calc, setCalc] = useState(EMPTY_CALC);
  const [result, setResult] = useState(null);
  const [formError, setFormError] = useState('');

  const room = useMemo(() => VISUALIZER_ROOMS.find((r) => r.id === roomId), [roomId]);
  const displayColor = hoverColor || selectedColor;

  useEffect(() => {
    document.title = 'Phối Màu & Dự Toán - Hãng Sơn KOJEC';
    getColors().then(setColors).catch(console.error);
    getProducts().then(setProducts).catch(console.error);
  }, []);

  useEffect(() => {
    const first = colors.find((c) => c.category === 'main');
    if (first) setSelectedColor({ hex: first.hex, name: first.name, code: first.code });
  }, [colors]);

  useEffect(() => {
    if (!products.length) return;
    setCalc((prev) => ({
      ...prev,
      productId: prev.productId || String(products[0].id),
    }));
  }, [products]);

  useEffect(() => {
    if (!room) return;
    setActiveWallId(room.walls[0]?.id);
    setWallColors((prev) => {
      const next = { ...prev };
      room.walls.forEach((w) => {
        if (!next[w.id]) next[w.id] = selectedColor.hex;
      });
      return next;
    });
  }, [roomId]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyColor = useCallback(
    (color) => {
      setSelectedColor(color);
      if (!activeWallId) return;
      setWallColors((prev) => ({ ...prev, [activeWallId]: color.hex }));
    },
    [activeWallId]
  );

  const filteredColors = useMemo(
    () => colors.filter((c) => c.category === activeTab),
    [colors, activeTab]
  );

  const updateCalc = (patch) => {
    setCalc((prev) => ({ ...prev, ...patch }));
    setResult(null);
    setFormError('');
  };

  const runCalculate = (e) => {
    e?.preventDefault?.();
    const computed = computePaint(calc, products);
    if (!computed.ok) {
      setResult(null);
      setFormError(computed.errors[0] || 'Vui lòng kiểm tra lại thông số.');
      return;
    }
    setFormError('');
    setResult(computed);
  };

  const resetCalc = () => {
    setCalc({
      ...EMPTY_CALC,
      productId: products[0] ? String(products[0].id) : '',
    });
    setResult(null);
    setFormError('');
  };

  return (
    <div className="phoi-mau-page">
      <style>{`
        .phoi-mau-page { overflow-x: hidden; }
        .viz-shell {
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 20px;
          box-shadow: var(--shadow-md);
          padding: 16px;
          margin-bottom: 48px;
        }
        @media (min-width: 768px) { .viz-shell { padding: 24px; } }
        .viz-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        @media (min-width: 992px) {
          .viz-layout {
            grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.75fr);
            gap: 28px;
            align-items: start;
          }
        }
        .viz-room-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
        .viz-room-tab {
          border: 1px solid var(--border-color);
          background: #fff;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: var(--font-heading);
        }
        .viz-room-tab.active {
          background: var(--primary-color);
          color: #fff;
          border-color: var(--primary-color);
        }
        .viz-canvas-box {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--border-color);
          background: #111;
        }
        .viz-badge {
          position: absolute;
          left: 12px;
          bottom: 12px;
          z-index: 2;
          background: rgba(54,52,53,0.8);
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 20px;
          pointer-events: none;
        }
        .viz-wall-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
        .viz-wall-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 6px 10px;
          background: #fff;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }
        .viz-wall-chip.active {
          border-color: var(--accent-color);
          box-shadow: 0 0 0 2px rgba(237,49,55,0.15);
        }
        .viz-wall-dot {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid rgba(0,0,0,0.12);
        }
        .palette-panel {
          background: var(--light-color);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 18px;
          min-width: 0;
        }
        .palette-panel h3 { margin: 0 0 12px; font-size: 18px; color: var(--primary-color); }
        .palette-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
        .palette-tabs .tab-btn {
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          color: var(--text-muted);
        }
        .palette-tabs .tab-btn.active {
          color: #fff;
          background: var(--accent-color);
          border-color: var(--accent-color);
        }
        .palette-colors-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          max-height: 340px;
          overflow-y: auto;
        }
        .color-item {
          display: flex;
          gap: 8px;
          align-items: center;
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          text-align: left;
          min-width: 0;
        }
        .color-item.active, .color-item:hover { border-color: var(--accent-color); }
        .color-preview {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          flex-shrink: 0;
          border: 1px solid rgba(0,0,0,0.08);
        }
        .color-info { min-width: 0; }
        .color-info .name {
          display: block;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .color-info .code { display: block; font-size: 11px; color: var(--text-muted); }
        .selected-color-bar {
          display: flex;
          gap: 12px;
          align-items: center;
          margin-top: 14px;
          background: #fff;
          border-radius: 12px;
          padding: 12px;
          border: 1px solid var(--border-color);
        }
        .bar-preview {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          flex-shrink: 0;
          border: 1px solid rgba(0,0,0,0.08);
        }
        .bar-info p { margin: 0; font-size: 12px; color: var(--text-muted); }
        .bar-info h4 { margin: 2px 0; font-size: 15px; }
        .bar-info span { font-size: 12px; color: var(--text-muted); }
        .calc-shell {
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 20px;
          box-shadow: var(--shadow-md);
          padding: 24px 20px 28px;
        }
        @media (min-width: 768px) { .calc-shell { padding: 32px; } }
        .calc-form-block { margin-bottom: 28px; }
        .calc-results-title {
          margin: 0 0 18px;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #4a4a4a;
        }
        .calc-result-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        @media (min-width: 768px) {
          .calc-result-grid { grid-template-columns: 1fr 1fr; gap: 20px; }
        }
        .calc-part-card {
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 4px 18px rgba(0,0,0,0.08);
          padding: 18px 16px 8px;
          border: 1px solid #eee;
        }
        .calc-part-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }
        .calc-part-head h4 {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
        }
        .calc-part-card.ceiling .calc-part-head h4 { color: #2f6fed; }
        .calc-part-card.walls .calc-part-head h4 { color: #8b1e2d; }
        .calc-part-icon {
          width: 88px;
          height: 66px;
          flex-shrink: 0;
        }
        .calc-metric {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 8px 16px;
          align-items: end;
          padding: 12px 0;
          border-top: 1px solid #e8e8e8;
        }
        .calc-metric:first-of-type { border-top: none; }
        .calc-metric label {
          margin: 0;
          font-size: 13px;
          color: #9a9a9a;
          font-weight: 500;
          line-height: 1.35;
        }
        .calc-metric strong {
          font-size: 22px;
          font-weight: 800;
          color: #3d3d3d;
          white-space: nowrap;
        }
        .calc-disclaimer {
          margin: 18px 0 0;
          font-size: 12px;
          line-height: 1.55;
          color: #777;
        }
        .calc-disclaimer b { color: #555; }
        .calc-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 18px;
        }
        .calc-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px 10px 18px;
          border-radius: 999px;
          border: 1.5px solid #c62828;
          background: #fff;
          color: #c62828;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          text-decoration: none;
          cursor: pointer;
          font-family: var(--font-heading);
          transition: background 0.2s, color 0.2s;
        }
        .calc-action-btn:hover {
          background: #c62828;
          color: #fff;
        }
        .calc-action-btn:hover .calc-action-ico {
          background: rgba(255,255,255,0.2);
          color: #fff;
        }
        .calc-action-ico {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1.5px solid currentColor;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        }
        .calc-options {
          display: flex;
          flex-wrap: wrap;
          gap: 16px 24px;
          margin: 4px 0 8px;
        }
        .calc-check {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-color);
          cursor: pointer;
          user-select: none;
        }
        .calc-check input { width: 16px; height: 16px; accent-color: var(--accent-color); }
        .calc-submit-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-top: 8px;
        }
        .calc-submit-btn {
          border: none;
          background: var(--accent-color);
          color: #fff;
          border-radius: 999px;
          padding: 12px 22px;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: var(--font-heading);
        }
        .calc-submit-btn:hover { filter: brightness(0.95); }
        .calc-form-error {
          margin: 0;
          font-size: 13px;
          color: #c62828;
          font-weight: 600;
        }
        .calc-pending {
          margin: 18px 0 12px;
          padding: 16px 8px;
          text-align: center;
          color: #9a9a9a;
          font-size: 13px;
          border-top: 1px solid #eee;
        }
        .calc-part-card.is-off { opacity: 0.55; }
        .calc-formula-hint {
          margin: 0 0 14px;
          font-size: 12px;
          color: #888;
          line-height: 1.5;
        }
      `}</style>

      <section
        className="page-header"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url("https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=1200&q=80")',
        }}
      >
        <div className="content-container text-center">
          <h1>Phối Màu & Dự Toán Sơn</h1>
          <p>Chọn phòng mẫu, thử mã màu KOJEC trên tường và tính lượng sơn cần mua.</p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: 'var(--light-color)' }}>
        <div className="content-container">
          <div className="viz-shell">
            <div className="viz-layout">
              <div>
                <div className="viz-room-tabs">
                  {VISUALIZER_ROOMS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`viz-room-tab${roomId === r.id ? ' active' : ''}`}
                      onClick={() => setRoomId(r.id)}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>

                <div className="viz-canvas-box">
                  <ColorCanvas
                    room={room}
                    wallColors={wallColors}
                    activeWallId={activeWallId}
                    onSelectWall={setActiveWallId}
                  />
                  <div className="viz-badge">{room?.name} — click tường để chọn</div>
                </div>

                {room?.walls && (
                  <div className="viz-wall-chips">
                    {room.walls.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        className={`viz-wall-chip${activeWallId === w.id ? ' active' : ''}`}
                        onClick={() => setActiveWallId(w.id)}
                      >
                        <span className="viz-wall-dot" style={{ background: wallColors[w.id] || '#ccc' }} />
                        {w.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <aside className="palette-panel">
                <h3>Bảng màu KOJEC</h3>
                <div className="palette-tabs">
                  {TABS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
                      onClick={() => setActiveTab(t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="palette-colors-grid">
                  {filteredColors.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`color-item${selectedColor.hex === c.hex ? ' active' : ''}`}
                      onMouseEnter={() => setHoverColor({ hex: c.hex, name: c.name, code: c.code })}
                      onMouseLeave={() => setHoverColor(null)}
                      onClick={() => applyColor({ hex: c.hex, name: c.name, code: c.code })}
                    >
                      <span className="color-preview" style={{ backgroundColor: c.hex }} />
                      <div className="color-info">
                        <span className="name">{c.name}</span>
                        <span className="code">{c.code}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="selected-color-bar">
                  <div className="bar-preview" style={{ backgroundColor: displayColor.hex }} />
                  <div className="bar-info">
                    <p>{hoverColor ? 'Xem thử' : 'Màu đang chọn'}</p>
                    <h4>{displayColor.name}</h4>
                    <span>{displayColor.code}</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          <div className="section-header">
            <span className="tag">Dự Toán</span>
            <h2>Máy Tính Lượng Sơn</h2>
            <p>Nhập kích thước phòng, chọn hạng mục cần sơn rồi bấm Tính toán.</p>
          </div>

          <div className="calc-shell">
            <form className="calc-form-block calc-form" onSubmit={runCalculate}>
              <p className="calc-formula-hint">
                Trần = rộng × dài · Tường = 2 × (rộng + dài) × cao − diện tích cửa/không sơn ·
                Lít = diện tích ÷ độ phủ sản phẩm
              </p>

              <div className="calc-options">
                <label className="calc-check">
                  <input
                    type="checkbox"
                    checked={calc.paintCeiling}
                    onChange={(e) => updateCalc({ paintCeiling: e.target.checked })}
                  />
                  Tính sơn trần
                </label>
                <label className="calc-check">
                  <input
                    type="checkbox"
                    checked={calc.paintWalls}
                    onChange={(e) => updateCalc({ paintWalls: e.target.checked })}
                  />
                  Tính sơn tường
                </label>
              </div>

              <div className="input-row">
                <div className="input-group">
                  <label>Chiều rộng (m)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="VD: 4"
                    value={calc.width}
                    min="0"
                    step="0.1"
                    onChange={(e) => updateCalc({ width: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Chiều dài (m)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="VD: 5"
                    value={calc.length}
                    min="0"
                    step="0.1"
                    onChange={(e) => updateCalc({ length: e.target.value })}
                  />
                </div>
              </div>
              <div className="input-row">
                <div className="input-group">
                  <label>Chiều cao tường (m)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="VD: 2.8"
                    value={calc.height}
                    min="0"
                    step="0.1"
                    disabled={!calc.paintWalls}
                    onChange={(e) => updateCalc({ height: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <label>Diện tích cửa / không sơn (m²)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="VD: 4"
                    value={calc.doors}
                    min="0"
                    step="0.1"
                    disabled={!calc.paintWalls}
                    onChange={(e) => updateCalc({ doors: e.target.value })}
                  />
                </div>
              </div>
              <div className="input-row">
                <div className="input-group">
                  <label>Độ phủ sản phẩm (m²/lít · 1 lớp)</label>
                  <select
                    value={calc.productId}
                    onChange={(e) => updateCalc({ productId: e.target.value })}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (~{p.coverage} m²/L)
                      </option>
                    ))}
                    {products.length === 0 && <option value="">Mặc định (~10 m²/L)</option>}
                  </select>
                </div>
                <div className="input-group">
                  <label>Màu đang chọn</label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 14px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: '#fff',
                      minHeight: 46,
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: selectedColor.hex,
                        border: '1px solid rgba(0,0,0,0.1)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>
                      {selectedColor.name} · {selectedColor.code}
                    </span>
                  </div>
                </div>
              </div>

              <div className="calc-submit-row">
                <button type="submit" className="calc-submit-btn">
                  Tính toán
                </button>
                {formError ? <p className="calc-form-error">{formError}</p> : null}
              </div>
            </form>

            <h3 className="calc-results-title">Kết quả tính toán</h3>
            <div className="calc-result-grid">
              <ResultCard
                variant="ceiling"
                title="Trần cần sơn"
                area={result?.ceilingArea}
                coat1={result?.ceiling1}
                coat2={result?.ceiling2}
                enabled={result ? result.paintCeiling : calc.paintCeiling}
                hasResult={Boolean(result)}
              />
              <ResultCard
                variant="walls"
                title="Tường cần sơn"
                area={result?.wallArea}
                coat1={result?.wall1}
                coat2={result?.wall2}
                enabled={result ? result.paintWalls : calc.paintWalls}
                hasResult={Boolean(result)}
              />
            </div>

            <p className="calc-disclaimer">
              <b>LƯU Ý:</b> Lượng sơn phủ chỉ mang tính chất tham khảo và có thể thay đổi theo phương pháp
              thi công. Quý khách vui lòng liên hệ đại lý để tính toán lượng sơn phủ chính xác.
            </p>

            <div className="calc-actions">
              <button type="button" className="calc-action-btn" onClick={resetCalc}>
                Đặt lại
                <span className="calc-action-ico">
                  <i className="fa-solid fa-rotate-right" />
                </span>
              </button>
              <Link to="/san-pham" className="calc-action-btn">
                Tìm sản phẩm
                <span className="calc-action-ico">
                  <i className="fa-solid fa-fill-drip" />
                </span>
              </Link>
              <Link to="/dai-ly" className="calc-action-btn">
                Liên hệ đại lý
                <span className="calc-action-ico">
                  <i className="fa-solid fa-store" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
