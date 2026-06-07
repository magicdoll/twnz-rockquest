import { useState, useRef, useMemo } from 'react';
import { calcStarsGame3 } from '../../utils/helpers';
import RockPlaceholder from '../rock/RockPlaceholder';

// ── Layout constants for drag area ──────────────────────────────
const AREA_W    = 540;
const AREA_H    = 240;
const COIN_SIZE = 52;
const ROCK_X    = 180;
const ROCK_Y    = 28;
const ROCK_W    = 200;
const ROCK_H    = 192;
const COIN_START = { x: 16, y: (AREA_H - COIN_SIZE) / 2 };

// ── Uses data ────────────────────────────────────────────────────
const MAIN_USES = { pumice:'ขัดผิว', shale:'ทำอิฐ', marble:'สร้างอาคาร', gravel:'ถมพื้น', granite:'ทำเคาน์เตอร์' };
const USE_EMOJIS = { 'ขัดผิว':'🧴', 'ทำอิฐ':'🧱', 'สร้างอาคาร':'🏛️', 'ถมพื้น':'🛤️', 'ทำเคาน์เตอร์':'🍽️' };
const ALL_USES  = ['ขัดผิว','ทำอิฐ','สร้างอาคาร','ถมพื้น','ทำเคาน์เตอร์'];

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return arr;
}

function rockIsHard(hardness) {
  return hardness.includes('แข็ง') && !hardness.includes('ปานกลาง') && !hardness.includes('อ่อน');
}

export default function Game3Test({ rock, onComplete }) {
  const correctUse = MAIN_USES[rock.slug] || 'ขัดผิว';
  const useOptions = useMemo(() => {
    const wrongs = ALL_USES.filter(u => u !== correctUse);
    return shuffle([correctUse, ...shuffle(wrongs).slice(0, 3)]);
  }, [rock.slug]);

  const isHard      = rockIsHard(rock.hardness_desc);
  const hardnessAns = isHard ? 'แข็ง' : 'อ่อน';

  const [part,           setPart]       = useState('A');
  const [coinPos,        setCoinPos]    = useState(COIN_START);
  const [dragging,       setDragging]   = useState(false);
  const [scratchPts,     setScratchPts] = useState([]);   // SVG path points
  const [scratchDone,    setScratchDone]= useState(false);
  const [hardnessChosen, setHC]         = useState(null);
  const [hardnessFb,     setHF]         = useState(null);
  const [useChosen,      setUseChosen]  = useState(null);
  const [useFb,          setUseFb]      = useState(null);
  const [mistakes,       setMistakes]   = useState(0);

  const areaRef = useRef(null);

  // ── Coin drag handlers ────────────────────────────────────────
  function startDrag(e) {
    e.preventDefault();
    if (scratchDone) return;
    setDragging(true);
  }

  function onMove(e) {
    if (!dragging || scratchDone) return;
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pt = e.touches ? e.touches[0] : e;
    const x = Math.max(0, Math.min(pt.clientX - rect.left - COIN_SIZE / 2, AREA_W - COIN_SIZE));
    const y = Math.max(0, Math.min(pt.clientY - rect.top  - COIN_SIZE / 2, AREA_H - COIN_SIZE));
    setCoinPos({ x, y });

    // Coin center position
    const cx = x + COIN_SIZE / 2;
    const cy = y + COIN_SIZE / 2;

    // Track scratch points when coin is over the rock block
    if (cx >= ROCK_X && cx <= ROCK_X + ROCK_W && cy >= ROCK_Y && cy <= ROCK_Y + ROCK_H) {
      setScratchPts(prev => {
        // Only add point if moved enough from last point (avoid too many points)
        const last = prev[prev.length - 1];
        if (!last || Math.hypot(cx - last.x, cy - last.y) > 6) {
          return [...prev, { x: cx, y: cy }];
        }
        return prev;
      });
    }
  }

  function endDrag() {
    if (!dragging) return;
    setDragging(false);
    if (scratchPts.length >= 4) {
      setScratchDone(true);  // enough scratch movement → reveal result
    }
  }

  // ── Hardness answer ───────────────────────────────────────────
  function answerHardness(choice) {
    if (hardnessChosen !== null) return;
    setHC(choice);
    const ok = choice === hardnessAns;
    setHF(ok ? 'correct' : 'wrong');
    if (!ok) setMistakes(m => m + 1);
    else setTimeout(() => setPart('B'), 1500);
  }

  function retryHardness() { setHC(null); setHF(null); }

  // ── Uses answer ───────────────────────────────────────────────
  function answerUse(use) {
    if (useChosen !== null) return;
    setUseChosen(use);
    const ok = use === correctUse;
    setUseFb(ok ? 'correct' : 'wrong');
    if (!ok) {
      setMistakes(m => m + 1);
    } else {
      setTimeout(() => onComplete({ stars: calcStarsGame3(mistakes), score: 2, total: 2 }), 1600);
    }
  }

  function retryUse() { setUseChosen(null); setUseFb(null); }

  // ── Scratch result overlay ────────────────────────────────────
  const scratchVisible = !isHard && scratchPts.length > 0;
  const resultText     = isHard ? 'ไม่มีรอย — หินแข็ง!' : 'เห็นรอยขูดแล้ว!';
  const resultColor    = isHard ? '#15803d' : '#b91c1c';
  const resultBg       = isHard ? '#dcfce7' : '#fee2e2';
  const resultBorder   = isHard ? '#86efac' : '#fca5a5';

  const svgPoints = scratchPts.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', background:'#fff5f9', padding:'20px 32px' }}>

      {/* ── PART A: Drag coin to scratch ── */}
      {part === 'A' && (
        <div style={{ width:'100%', maxWidth:780 }}>

          {/* Header */}
          <div style={{ textAlign:'center', marginBottom:16 }}>
            <h2 style={{ margin:'0 0 4px', color:'#be185d' }}>ตอนที่ 1: ทดสอบความแข็ง</h2>
            <p style={{ margin:0, color:'#6b7280', fontSize:15 }}>
              {scratchDone
                ? `ดูผลลัพธ์บนหิน${rock.name_th} แล้วตอบว่าแข็งหรืออ่อน!`
                : `🪙 ลากเหรียญจากซ้ายไปขูดบน${rock.name_th}!`}
            </p>
          </div>

          {/* Drag area */}
          <div style={{ display:'flex', justifyContent:'center', marginBottom:16 }}>
            <div
              ref={areaRef}
              onMouseMove={onMove}
              onMouseUp={endDrag}
              onMouseLeave={endDrag}
              onTouchMove={onMove}
              onTouchEnd={endDrag}
              style={{
                position:'relative',
                width:AREA_W, height:AREA_H,
                background:'white',
                borderRadius:20,
                border:'1.5px solid #fbcfe8',
                boxShadow:'0 4px 16px rgba(236,72,153,0.10)',
                overflow:'hidden',
                userSelect:'none',
                touchAction:'none',
              }}
            >
              {/* Rock name above rock block */}
              <div style={{
                position:'absolute', left:ROCK_X, top:4, width:ROCK_W,
                textAlign:'center', fontWeight:800, color:'#be185d', fontSize:13,
              }}>
                {rock.name_th}
              </div>

              {/* Rock block */}
              <div style={{ position:'absolute', left:ROCK_X, top:ROCK_Y, width:ROCK_W, height:ROCK_H, borderRadius:16, overflow:'hidden' }}>
                <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={2} width={ROCK_W} height={ROCK_H} />
              </div>

              {/* SVG scratch overlay — clipped to rock shape */}
              <svg
                style={{ position:'absolute', inset:0, width:AREA_W, height:AREA_H, pointerEvents:'none', zIndex:5 }}
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <clipPath id="rockClipG3">
                    <rect x={ROCK_X} y={ROCK_Y} width={ROCK_W} height={ROCK_H} rx={16} />
                  </clipPath>
                </defs>
                {scratchVisible && svgPoints && (
                  <polyline
                    clipPath="url(#rockClipG3)"
                    points={svgPoints}
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth={7}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>

              {/* Scratch result overlay on rock */}
              {scratchDone && (
                <div style={{
                  position:'absolute', left:ROCK_X, top:ROCK_Y,
                  width:ROCK_W, height:ROCK_H, borderRadius:16,
                  background:'rgba(0,0,0,0.42)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  zIndex:6, animation:'fadeIn 0.35s ease',
                }}>
                  <div style={{
                    background:resultBg, border:`2px solid ${resultBorder}`,
                    borderRadius:12, padding:'10px 14px',
                    fontWeight:800, fontSize:14, color:resultColor,
                    textAlign:'center',
                  }}>
                    {isHard ? '❌' : '✅'}<br/>{resultText}
                  </div>
                </div>
              )}

              {/* Draggable coin */}
              <div
                onMouseDown={startDrag}
                onTouchStart={startDrag}
                style={{
                  position:'absolute',
                  left:coinPos.x, top:coinPos.y,
                  width:COIN_SIZE, height:COIN_SIZE,
                  fontSize:36, lineHeight:`${COIN_SIZE}px`, textAlign:'center',
                  cursor: scratchDone ? 'default' : dragging ? 'grabbing' : 'grab',
                  zIndex:10,
                  filter:'drop-shadow(0 3px 6px rgba(0,0,0,0.30))',
                  transition: dragging ? 'none' : 'left 0.15s, top 0.15s',
                }}
              >
                🪙
              </div>

              {/* Instruction arrow */}
              {!scratchDone && scratchPts.length === 0 && (
                <div style={{
                  position:'absolute',
                  left: COIN_START.x + COIN_SIZE + 6,
                  top: COIN_START.y + COIN_SIZE/2 - 12,
                  fontSize:22, color:'#f9a8d4',
                  animation:'none', opacity:0.8,
                }}>
                  →→→
                </div>
              )}
            </div>
          </div>

          {/* Hint text */}
          {!scratchDone && (
            <p style={{ textAlign:'center', color:'#d1d5db', fontSize:13, margin:'0 0 12px' }}>
              ลากเหรียญข้ามหินให้ได้ระยะหนึ่ง เพื่อดูว่ามีรอยหรือไม่
            </p>
          )}

          {/* Hardness question — appears after scratch */}
          {scratchDone && (
            <div style={{
              background:'white', borderRadius:20, padding:'20px 24px',
              border:'1.5px solid #fbcfe8', boxShadow:'0 4px 14px rgba(236,72,153,0.08)',
              animation:'popIn 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}>
              <p style={{ margin:'0 0 14px', fontWeight:800, color:'#1f2937', fontSize:18, textAlign:'center' }}>
                🤔 ดูจากรอยที่เห็น — หินนี้แข็งหรืออ่อน?
              </p>
              <div style={{ display:'flex', gap:14, maxWidth:420, margin:'0 auto' }}>
                {['แข็ง','อ่อน'].map(choice => {
                  let bg='white', border='#fbcfe8', color='#1f2937';
                  if (hardnessChosen !== null) {
                    if (choice === hardnessAns) { bg='#dcfce7'; border='#22c55e'; color='#15803d'; }
                    else if (choice === hardnessChosen) { bg='#fee2e2'; border='#ef4444'; color='#b91c1c'; }
                    else { bg='#f9fafb'; border='#e5e7eb'; color='#9ca3af'; }
                  }
                  return (
                    <button key={choice} onClick={() => answerHardness(choice)}
                      disabled={hardnessFb === 'correct'}
                      style={{ flex:1, padding:'18px', fontSize:19, fontWeight:800, fontFamily:'Sarabun,sans-serif',
                        borderRadius:14, border:`2.5px solid ${border}`, background:bg, color,
                        cursor: hardnessFb==='correct' ? 'default' : 'pointer' }}>
                      {choice === 'แข็ง' ? '💎 แข็ง' : '🪨 อ่อน'}
                    </button>
                  );
                })}
              </div>
              {hardnessFb === 'wrong' && (
                <div style={{ marginTop:14, textAlign:'center' }}>
                  <p style={{ color:'#b91c1c', fontWeight:700, margin:'0 0 8px', fontSize:15 }}>
                    ❌ ผิด! ดูรอยที่หินอีกครั้ง แล้วลองใหม่
                  </p>
                  <button className="btn-rq btn-secondary-rq" onClick={retryHardness}
                    style={{ fontSize:14, padding:'8px 22px' }}>
                    ลองอีกครั้ง
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── PART B: Match uses ── */}
      {part === 'B' && (
        <div style={{ width:'100%', maxWidth:680 }}>
          <div style={{ background:'white', borderRadius:24, padding:'28px 32px',
            border:'1.5px solid #fbcfe8', boxShadow:'0 8px 32px rgba(236,72,153,0.12)' }}>

            <div style={{ display:'flex', gap:10, marginBottom:20 }}>
              <div style={{ padding:'5px 16px', borderRadius:99, background:'#dcfce7', border:'2px solid #86efac',
                fontSize:13, fontWeight:800, color:'#15803d' }}>✓ ตอน 1 ผ่านแล้ว</div>
              <div style={{ padding:'5px 16px', borderRadius:99, background:'#fce7f3', border:'2px solid #f9a8d4',
                fontSize:13, fontWeight:800, color:'#be185d' }}>ตอน 2: จับคู่ประโยชน์</div>
            </div>

            <div style={{ textAlign:'center', marginBottom:16 }}>
              <span style={{ fontSize:36, display:'block', marginBottom:8 }}>💡</span>
              <h3 style={{ margin:0, color:'#1f2937', fontSize:19 }}>
                {rock.name_th} ใช้ทำอะไรได้?
              </h3>
            </div>

            <div style={{ display:'flex', justifyContent:'center', marginBottom:20 }}>
              <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={2} width={90} height={90} />
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              {useOptions.map(use => {
                let bg='white', border='#fbcfe8', color='#1f2937';
                if (useChosen !== null) {
                  if (use === correctUse) { bg='#dcfce7'; border='#22c55e'; color='#15803d'; }
                  else if (use === useChosen) { bg='#fee2e2'; border='#ef4444'; color='#b91c1c'; }
                  else { bg='#f9fafb'; border='#e5e7eb'; color='#9ca3af'; }
                }
                return (
                  <button key={use} onClick={() => answerUse(use)}
                    disabled={useFb === 'correct'}
                    style={{ padding:'20px 12px', fontSize:17, fontWeight:800, fontFamily:'Sarabun,sans-serif',
                      borderRadius:16, border:`2.5px solid ${border}`, background:bg, color,
                      cursor: useFb==='correct' ? 'default' : 'pointer', transition:'all 0.2s',
                      display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                    <span style={{ fontSize:32 }}>{USE_EMOJIS[use] || '📦'}</span>
                    {use}
                  </button>
                );
              })}
            </div>

            {useFb === 'wrong' && (
              <div style={{ marginTop:16, textAlign:'center' }}>
                <p style={{ color:'#b91c1c', fontWeight:700, margin:'0 0 10px', fontSize:16 }}>
                  ❌ ผิด! ลองอีกครั้ง
                </p>
                <button className="btn-rq btn-secondary-rq" onClick={retryUse}
                  style={{ fontSize:14, padding:'8px 22px' }}>
                  ลองอีกครั้ง
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
