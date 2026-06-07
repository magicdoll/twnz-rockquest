import { useState, useRef, useMemo } from 'react';
import { calcStarsGame1 } from '../../utils/helpers';
import RockPlaceholder from '../rock/RockPlaceholder';

const ROCK_SIZE = 240;
const MAG_SIZE  = 52;

const SPOTS = [
  { id: 'color',   emoji: '🎨', label: 'สี',       x: 28, y: 22, getHint: r => `สีของหินนี้คือ ${r.color_desc}` },
  { id: 'pattern', emoji: '〰️', label: 'ลวดลาย',   x: 68, y: 28, getHint: r => `ลวดลายบนหิน: ${r.pattern_desc}` },
  { id: 'texture', emoji: '✋', label: 'เนื้อหิน',  x: 25, y: 70, getHint: r => `สัมผัสได้ว่า: ${r.texture_desc}` },
  { id: 'hard',    emoji: '🪙', label: 'ความแข็ง',  x: 68, y: 70, getHint: r => `ทดสอบความแข็ง: ${r.hardness_desc}` },
];

function buildQuestions(rock) {
  return [
    { key: 'color',   question: `สีของ${rock.name_th}เป็นอย่างไร?`,       options: shuffleOnce(rock.color_desc,    ['สีแดงสด','สีเหลืองทอง','สีเขียวมะนาว']),           answer: rock.color_desc },
    { key: 'pattern', question: `ลวดลายของ${rock.name_th}เป็นอย่างไร?`,    options: shuffleOnce(rock.pattern_desc,  ['ลวดลายเป็นเส้นตรง','ลวดลายวนเวียน','ลวดลายดาว']), answer: rock.pattern_desc },
    { key: 'texture', question: `เนื้อหินของ${rock.name_th}เป็นอย่างไร?`,  options: shuffleOnce(rock.texture_desc,  ['เนื้อนุ่มมาก','เนื้อแก้ว','เนื้อฟองน้ำ']),           answer: rock.texture_desc },
    { key: 'hard',    question: `ความแข็งของ${rock.name_th}เป็นอย่างไร?`,  options: shuffleOnce(rock.hardness_desc, ['แข็งมากที่สุด','อ่อนมากจนแตกง่าย','แข็งปานกลาง']), answer: rock.hardness_desc },
  ];
}

function shuffleOnce(correct, wrongs) {
  const all = [correct, ...wrongs.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export default function Game1Explorer({ rock, onComplete }) {
  const questions    = useMemo(() => buildQuestions(rock), [rock.slug]);
  const [answers,    setAnswers]    = useState({});
  const [submitted,  setSubmitted]  = useState(false);
  const [discovered, setDiscovered] = useState(new Set());

  // activeSpot  = spot ที่แว่นอยู่ตอนนี้ (ระหว่าง drag)
  // pinnedSpot  = spot ล่าสุดที่เคย hover → คำถามค้างอยู่หลังปล่อยเมาส์
  const [activeSpot, setActiveSpot] = useState(null);
  const [pinnedSpot, setPinnedSpot] = useState(null);

  const [magPos,   setMagPos]   = useState({ x: ROCK_SIZE / 2 - MAG_SIZE / 2, y: ROCK_SIZE / 2 - MAG_SIZE / 2 });
  const [dragging, setDragging] = useState(false);
  const rockRef = useRef(null);

  function startDrag(e) {
    e.preventDefault();
    setDragging(true);
  }

  function onMove(e) {
    if (!dragging) return;
    const rect = rockRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pt = e.touches ? e.touches[0] : e;
    const nx = Math.max(0, Math.min(pt.clientX - rect.left - MAG_SIZE / 2, ROCK_SIZE - MAG_SIZE));
    const ny = Math.max(0, Math.min(pt.clientY - rect.top  - MAG_SIZE / 2, ROCK_SIZE - MAG_SIZE));
    setMagPos({ x: nx, y: ny });

    const cx = ((nx + MAG_SIZE / 2) / ROCK_SIZE) * 100;
    const cy = ((ny + MAG_SIZE / 2) / ROCK_SIZE) * 100;
    const near = SPOTS.find(s => Math.hypot(s.x - cx, s.y - cy) < 17);

    setActiveSpot(near || null);
    if (near) {
      setPinnedSpot(near);                          // ← คำถามค้างไว้แม้ปล่อยเมาส์
      setDiscovered(prev => new Set([...prev, near.id]));
    }
  }

  function endDrag() {
    setDragging(false);
    setActiveSpot(null);
    // pinnedSpot ไม่ล้าง → คำถามยังคงแสดงอยู่
  }

  function select(key, opt) {
    if (submitted) return;
    setAnswers(a => ({ ...a, [key]: opt }));
  }

  function handleSubmit() {
    const correct = questions.filter(q => answers[q.key] === q.answer).length;
    setSubmitted(true);
    onComplete({ stars: calcStarsGame1(correct), score: correct, total: questions.length });
  }

  const allDiscovered = discovered.size === SPOTS.length;
  const allAnswered   = questions.every(q => answers[q.key]);
  const canSubmit     = allDiscovered && allAnswered && !submitted;

  // คำถามที่แสดง: ใช้ activeSpot ก่อน ถ้าไม่มีใช้ pinnedSpot
  const displaySpot = activeSpot || pinnedSpot;
  const displayQ    = displaySpot ? questions.find(q => q.key === displaySpot.id) : null;

  return (
    <div
      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff5f9', padding: '16px 24px' }}
      onMouseMove={onMove}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
      onTouchMove={onMove}
      onTouchEnd={endDrag}
    >
      {/* ── centered container ── */}
      <div style={{ display: 'flex', gap: 28, width: '100%', maxWidth: 920, alignItems: 'flex-start' }}>

        {/* ── LEFT: Rock box ── */}
        <div style={{
          width: 320, flexShrink: 0,
          background: 'white',
          borderRadius: 24,
          border: '1.5px solid #fbcfe8',
          boxShadow: '0 6px 24px rgba(236,72,153,0.10)',
          padding: '20px 20px 18px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
          userSelect: 'none',
        }}>
          {/* Title */}
          <p style={{ margin: 0, fontWeight: 800, color: '#be185d', fontSize: 15, textAlign: 'center' }}>
            🔍 ลากแว่นไปยังจุดบนหิน!
          </p>

          {/* Progress dots */}
          <div style={{ display: 'flex', gap: 10 }}>
            {SPOTS.map(s => (
              <div key={s.id} style={{
                width: 36, height: 36, borderRadius: '50%',
                background: discovered.has(s.id) ? 'linear-gradient(135deg,#34d399,#059669)' : '#fce7f3',
                border: `2px solid ${discovered.has(s.id) ? '#059669' : '#fbcfe8'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: discovered.has(s.id) ? 16 : 19,
                color: discovered.has(s.id) ? 'white' : '#f9a8d4',
                fontWeight: 700,
                boxShadow: discovered.has(s.id) ? '0 2px 8px rgba(5,150,105,0.35)' : 'none',
                transition: 'all 0.3s',
              }}>
                {discovered.has(s.id) ? '✓' : s.emoji}
              </div>
            ))}
          </div>

          {/* Rock + magnifier */}
          <div ref={rockRef} style={{ position: 'relative', width: ROCK_SIZE, height: ROCK_SIZE }}>
            <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={2} width={ROCK_SIZE} height={ROCK_SIZE} />

            {SPOTS.map(s => (
              <div key={s.id} style={{
                position: 'absolute',
                left: `${s.x}%`, top: `${s.y}%`,
                transform: 'translate(-50%,-50%)',
                width: 22, height: 22, borderRadius: '50%',
                background: discovered.has(s.id) ? '#059669' : 'rgba(255,255,255,0.92)',
                border: `2.5px solid ${discovered.has(s.id) ? '#047857' : 'rgba(255,255,255,0.6)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 11, fontWeight: 700,
                boxShadow: (activeSpot?.id === s.id || pinnedSpot?.id === s.id)
                  ? '0 0 0 6px rgba(236,72,153,0.28)'
                  : '0 1px 4px rgba(0,0,0,0.20)',
                transition: 'all 0.25s',
                animation: discovered.has(s.id) ? 'none' : 'spotPulse 2s ease-in-out infinite',
                zIndex: 5,
              }}>
                {discovered.has(s.id) ? '✓' : ''}
              </div>
            ))}

            <div
              onMouseDown={startDrag}
              onTouchStart={startDrag}
              style={{
                position: 'absolute', left: magPos.x, top: magPos.y,
                width: MAG_SIZE, height: MAG_SIZE,
                fontSize: 34, lineHeight: `${MAG_SIZE}px`, textAlign: 'center',
                cursor: dragging ? 'grabbing' : 'grab',
                touchAction: 'none',
                filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.28))',
                zIndex: 10,
              }}
            >
              🔍
            </div>
          </div>

          {/* Tooltip */}
          <div style={{
            width: '100%', minHeight: 58,
            background: displaySpot ? '#fff5f9' : 'rgba(255,255,255,0.6)',
            borderRadius: 14, padding: '10px 14px', textAlign: 'center',
            border: `2px solid ${displaySpot ? '#f9a8d4' : '#fbcfe8'}`,
            transition: 'all 0.2s',
          }}>
            {displaySpot ? (
              <>
                <div style={{ fontWeight: 800, color: '#be185d', fontSize: 13, marginBottom: 3 }}>
                  {displaySpot.emoji} {displaySpot.label}
                </div>
                <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 13, lineHeight: 1.4 }}>
                  {displaySpot.getHint(rock)}
                </div>
              </>
            ) : (
              <span style={{ color: '#f9a8d4', fontSize: 13, fontWeight: 600 }}>
                เลื่อนแว่นไปหาจุดกลมๆ บนหิน...
              </span>
            )}
          </div>
        </div>

        {/* ── RIGHT: Question box ── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {displayQ ? (
            /* Active / pinned question */
            <div
              key={displaySpot.id}
              style={{
                background: 'white',
                borderRadius: 24,
                padding: '24px 28px',
                border: '1.5px solid #fbcfe8',
                boxShadow: '0 8px 28px rgba(236,72,153,0.12)',
                animation: 'popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                <span style={{ fontSize: 30 }}>{displaySpot.emoji}</span>
                <h3 style={{ margin: 0, color: '#be185d', fontSize: 18, lineHeight: 1.3 }}>
                  {displayQ.question}
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {displayQ.options.map(opt => {
                  let cls = 'choice-btn';
                  if (submitted) {
                    if (opt === displayQ.answer)           cls += ' correct';
                    else if (answers[displayQ.key] === opt) cls += ' wrong';
                  } else if (answers[displayQ.key] === opt) {
                    cls += ' selected';
                  }
                  return (
                    <button key={opt} className={cls}
                      style={{ padding: '14px 10px', fontSize: 15 }}
                      onClick={() => select(displayQ.key, opt)}>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {answers[displayQ.key] && !submitted && (
                <p style={{ margin: '14px 0 0', textAlign: 'center', color: '#059669', fontWeight: 700, fontSize: 14 }}>
                  ✓ บันทึกแล้ว — ลากแว่นไปจุดถัดไปได้เลย
                </p>
              )}
            </div>
          ) : (
            /* No spot selected yet */
            <div style={{
              background: 'white', borderRadius: 24,
              padding: '32px 28px', textAlign: 'center',
              border: '1.5px solid #fbcfe8',
              boxShadow: '0 4px 16px rgba(236,72,153,0.08)',
            }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>🗺️</div>
              <h3 style={{ color: '#be185d', margin: '0 0 8px' }}>เริ่มสำรวจหินกันเลย!</h3>
              <p style={{ color: '#9ca3af', margin: 0, fontSize: 15 }}>
                ลากแว่นขยายไปแตะจุดกลมๆ บนหินเพื่อดูคำถาม
              </p>
            </div>
          )}

          {/* Progress summary */}
          <div style={{
            background: 'white', borderRadius: 18,
            padding: '14px 18px',
            border: '1.5px solid #fbcfe8',
            boxShadow: '0 2px 10px rgba(236,72,153,0.07)',
          }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700, color: '#be185d', fontSize: 14 }}>
              ความคืบหน้า ({discovered.size}/4 จุด)
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {SPOTS.map(s => {
                const answered = !!answers[s.id];
                const seen = discovered.has(s.id);
                return (
                  <div key={s.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '7px 12px', borderRadius: 10,
                    background: answered ? '#f0fdf4' : seen ? '#fff5f9' : '#f9fafb',
                    border: `1.5px solid ${answered ? '#86efac' : seen ? '#fbcfe8' : '#f1f5f9'}`,
                  }}>
                    <span style={{ fontSize: 18 }}>{answered ? '✅' : seen ? '❓' : '🔒'}</span>
                    <span style={{ fontWeight: 700, fontSize: 14, color: answered ? '#15803d' : '#6b7280' }}>
                      {s.emoji} {s.label}
                    </span>
                    {answered && (
                      <span style={{ marginLeft: 'auto', fontSize: 13, color: '#15803d', fontWeight: 600 }}>
                        {answers[s.id]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          {!submitted && (
            <button
              className="btn-rq btn-success-rq"
              style={{ padding: '14px', fontSize: 17, width: '100%' }}
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              {!allDiscovered
                ? `🔍 สำรวจให้ครบก่อน (${discovered.size}/4)`
                : !allAnswered
                ? '✏️ ตอบให้ครบทุกข้อก่อน'
                : '✓ ยืนยันคำตอบ'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
