import { useState, useMemo } from 'react';
import RockPlaceholder from '../rock/RockPlaceholder';

// Hardness rank: lower = softer
const HARDNESS_RANK = { pumice: 1, shale: 1, gravel: 2, marble: 3, granite: 4 };

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Build 10 quiz questions (2 per rock)
function buildQuizQuestions(rocks) {
  const FIELDS = [
    { key: 'color_desc',    emoji: '🎨', q: name => `${name} มีสีอย่างไร?` },
    { key: 'pattern_desc',  emoji: '〰️', q: name => `ลวดลายของ${name} เป็นแบบใด?` },
    { key: 'texture_desc',  emoji: '✋', q: name => `เนื้อหินของ${name} เป็นอย่างไร?` },
    { key: 'hardness_desc', emoji: '🪙', q: name => `${name} มีความแข็งอย่างไร?` },
  ];
  const qs = [];
  for (const rock of rocks) {
    const fields = shuffle(FIELDS).slice(0, 2);
    for (const f of fields) {
      const correct = rock[f.key];
      const wrongs  = rocks.filter(r => r.slug !== rock.slug).map(r => r[f.key]).filter((v, i, a) => a.indexOf(v) === i && v !== correct);
      qs.push({
        rock, field: f,
        answer: correct,
        options: shuffle([correct, ...shuffle(wrongs).slice(0, 3)]),
      });
    }
  }
  return shuffle(qs);
}

// ── ROUND 1: Match rock block → name ──────────────────────────────
function Round1({ rocks, onDone }) {
  const shuffledRocks = useMemo(() => shuffle(rocks), []);
  const [selected,  setSelected]  = useState(null);
  const [matched,   setMatched]   = useState({});   // { slug: true }
  const [flashWrong, setFlashWrong] = useState(null);
  const [mistakes,  setMistakes]  = useState(0);

  function selectRock(slug) {
    if (matched[slug]) return;
    setSelected(slug === selected ? null : slug);
  }

  function tapName(targetSlug) {
    if (!selected || matched[targetSlug]) return;
    if (selected === targetSlug) {
      setMatched(m => ({ ...m, [selected]: true }));
      setSelected(null);
      const newMatched = { ...matched, [selected]: true };
      if (Object.keys(newMatched).length === rocks.length) {
        setTimeout(() => onDone(mistakes), 800);
      }
    } else {
      setMistakes(m => m + 1);
      setFlashWrong(targetSlug);
      setTimeout(() => { setFlashWrong(null); setSelected(null); }, 700);
    }
  }

  const allDone = Object.keys(matched).length === rocks.length;

  return (
    <div style={{ width: '100%', maxWidth: 860 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: '0 0 6px', color: '#be185d' }}>รอบที่ 1: จำแนกหิน</h2>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: 15 }}>
          แตะหินก้อน แล้วแตะชื่อที่ตรงกัน
        </p>
      </div>

      {/* Rock blocks row */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 28 }}>
        {shuffledRocks.map(rock => (
          <div key={rock.slug} onClick={() => selectRock(rock.slug)}
            style={{
              cursor: matched[rock.slug] ? 'default' : 'pointer',
              opacity: matched[rock.slug] ? 0.4 : 1,
              transform: selected === rock.slug ? 'translateY(-8px) scale(1.06)' : 'none',
              transition: 'all 0.2s',
              outline: selected === rock.slug ? '3px solid #ec4899' : 'none',
              outlineOffset: 4, borderRadius: 14,
            }}>
            <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={matched[rock.slug] ? 3 : 1} width={100} height={100} />
            {matched[rock.slug] && (
              <div style={{ textAlign: 'center', marginTop: 4, color: '#15803d', fontWeight: 800, fontSize: 13 }}>✓</div>
            )}
          </div>
        ))}
      </div>

      {/* Name cards row */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        {rocks.map(rock => {
          const isDone  = Object.keys(matched).includes(rock.slug) && matched[rock.slug];
          const isFlash = flashWrong === rock.slug;
          return (
            <button key={rock.slug} onClick={() => tapName(rock.slug)}
              disabled={isDone}
              style={{
                padding: '14px 18px', borderRadius: 16, fontWeight: 800, fontSize: 16,
                fontFamily: 'Sarabun,sans-serif', cursor: isDone ? 'default' : 'pointer',
                border: `2.5px solid ${isDone ? '#86efac' : isFlash ? '#ef4444' : '#fbcfe8'}`,
                background: isDone ? '#dcfce7' : isFlash ? '#fee2e2' : 'white',
                color: isDone ? '#15803d' : isFlash ? '#b91c1c' : '#1f2937',
                transition: 'all 0.2s',
                boxShadow: isDone ? 'none' : '0 3px 10px rgba(236,72,153,0.10)',
              }}>
              {isDone ? '✓ ' : ''}{rock.name_th}
            </button>
          );
        })}
      </div>

      {allDone && (
        <p style={{ textAlign: 'center', marginTop: 20, fontWeight: 800, fontSize: 18, color: '#15803d' }}>
          🎉 จำแนกหินได้ครบแล้ว!
        </p>
      )}
    </div>
  );
}

// ── ROUND 2: Quick Quiz ────────────────────────────────────────────
function Round2({ rocks, onDone }) {
  const questions = useMemo(() => buildQuizQuestions(rocks), []);
  const [idx,      setIdx]     = useState(0);
  const [chosen,   setChosen]  = useState(null);
  const [feedback, setFeedback]= useState(null);
  const [results,  setResults] = useState([]);
  const [mistakes, setMistakes]= useState(0);

  const q = questions[idx];
  const isDone = idx >= questions.length;

  function answer(opt) {
    if (chosen !== null) return;
    setChosen(opt);
    const ok = opt === q.answer;
    setFeedback(ok ? 'correct' : 'wrong');
    setResults(p => [...p, ok]);
    if (!ok) setMistakes(m => m + 1);
    setTimeout(() => {
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      setChosen(null);
      setFeedback(null);
      if (nextIdx >= questions.length) {
        onDone(mistakes + (ok ? 0 : 1));
      }
    }, 1400);
  }

  if (isDone) return null;

  return (
    <div style={{ width: '100%', maxWidth: 680 }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 4px', color: '#be185d' }}>รอบที่ 2: ทดสอบความรู้</h2>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: 14 }}>ข้อที่ {idx + 1} / {questions.length}</p>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
        {questions.map((_, i) => (
          <div key={i} style={{
            width: 22, height: 22, borderRadius: '50%',
            background: i < results.length ? (results[i] ? '#22c55e' : '#ef4444') : i === idx ? '#ec4899' : '#fce7f3',
            border: `2px solid ${i === idx ? '#db2777' : '#fce7f3'}`,
          }} />
        ))}
      </div>

      <div key={idx} style={{
        background: 'white', borderRadius: 24, padding: '24px 28px',
        border: '1.5px solid #fbcfe8', boxShadow: '0 6px 24px rgba(236,72,153,0.10)',
        animation: 'popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <RockPlaceholder rockColor={q.rock.image_placeholder} slug={q.rock.slug} cardLevel={2} width={56} height={56} />
          <div>
            <p style={{ margin: 0, fontSize: 12, color: '#f472b6', fontWeight: 700 }}>{q.field.emoji} คำถามเกี่ยวกับ</p>
            <h3 style={{ margin: 0, fontSize: 18, color: '#1f2937' }}>{q.field.q(q.rock.name_th)}</h3>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {q.options.map(opt => {
            let bg = 'white', border = '#fbcfe8', color = '#1f2937';
            if (chosen !== null) {
              if (opt === q.answer)    { bg = '#dcfce7'; border = '#22c55e'; color = '#15803d'; }
              else if (opt === chosen) { bg = '#fee2e2'; border = '#ef4444'; color = '#b91c1c'; }
              else                    { bg = '#f9fafb'; border = '#e5e7eb'; color = '#9ca3af'; }
            }
            return (
              <button key={opt} onClick={() => answer(opt)} disabled={chosen !== null}
                style={{ padding: '14px 10px', borderRadius: 12, border: `2.5px solid ${border}`,
                  background: bg, color, fontSize: 14, fontWeight: 700, fontFamily: 'Sarabun,sans-serif',
                  cursor: chosen === null ? 'pointer' : 'default', transition: 'all 0.2s' }}>
                {opt}
              </button>
            );
          })}
        </div>

        {feedback && (
          <p style={{ textAlign: 'center', margin: '14px 0 0', fontWeight: 800, fontSize: 15,
            color: feedback === 'correct' ? '#15803d' : '#b91c1c' }}>
            {feedback === 'correct' ? '🎉 ถูกต้อง!' : `❌ ผิด! คำตอบคือ "${q.answer}"`}
          </p>
        )}
      </div>
    </div>
  );
}

// ── ROUND 3: Sort by hardness ──────────────────────────────────────
function Round3({ rocks, onDone }) {
  const [order,    setOrder]    = useState(() => shuffle(rocks));
  const [selected, setSelected] = useState(null);  // index
  const [checked,  setChecked]  = useState(false);
  const [wrong,    setWrong]    = useState(false);
  const [mistakes, setMistakes] = useState(0);

  function tapRock(i) {
    if (checked) return;
    if (selected === null) {
      setSelected(i);
    } else if (selected === i) {
      setSelected(null);
    } else {
      // Swap
      const next = [...order];
      [next[selected], next[i]] = [next[i], next[selected]];
      setOrder(next);
      setSelected(null);
    }
  }

  function checkOrder() {
    const isCorrect = order.every((r, i, arr) =>
      i === 0 || HARDNESS_RANK[arr[i - 1].slug] <= HARDNESS_RANK[r.slug]
    );
    setChecked(true);
    if (isCorrect) {
      setTimeout(() => onDone(mistakes), 1400);
    } else {
      setWrong(true);
      setMistakes(m => m + 1);
    }
  }

  function retry() {
    setChecked(false);
    setWrong(false);
    setSelected(null);
  }

  const HARDNESS_LABEL = { pumice: 'อ่อน', shale: 'อ่อน', gravel: 'ปานกลาง', marble: 'แข็ง', granite: 'แข็งมาก' };

  return (
    <div style={{ width: '100%', maxWidth: 820 }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 4px', color: '#be185d' }}>รอบที่ 3: เรียงลำดับความแข็ง</h2>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: 15 }}>
          แตะหินสองก้อนเพื่อสลับตำแหน่ง — เรียงจากอ่อนสุดไปแข็งที่สุด
        </p>
      </div>

      {/* Direction labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, padding: '0 12px' }}>
        <span style={{ color: '#22c55e', fontWeight: 800, fontSize: 14 }}>🌿 อ่อนที่สุด</span>
        <span style={{ color: '#7c3aed', fontWeight: 800, fontSize: 14 }}>💎 แข็งที่สุด</span>
      </div>

      {/* Rocks row */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
        {order.map((rock, i) => (
          <div key={rock.slug} onClick={() => tapRock(i)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              cursor: checked ? 'default' : 'pointer',
              transform: selected === i ? 'translateY(-10px) scale(1.08)' : 'none',
              transition: 'all 0.2s',
              padding: 8, borderRadius: 16,
              background: selected === i ? '#fce7f3' : checked
                ? (HARDNESS_RANK[order[i - 1]?.slug] <= HARDNESS_RANK[rock.slug] || i === 0 ? 'white' : '#fee2e2')
                : 'white',
              border: `2.5px solid ${selected === i ? '#ec4899' : '#fbcfe8'}`,
              boxShadow: selected === i ? '0 6px 20px rgba(236,72,153,0.25)' : '0 2px 8px rgba(236,72,153,0.08)',
            }}>
            <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={2} width={90} height={90} />
            <span style={{ fontSize: 12, fontWeight: 800, color: '#6b7280', textAlign: 'center' }}>
              {rock.name_th}
            </span>
            {checked && (
              <span style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af' }}>
                ({HARDNESS_LABEL[rock.slug]})
              </span>
            )}
          </div>
        ))}
      </div>

      {!checked && (
        <div style={{ textAlign: 'center' }}>
          <button className="btn-rq btn-primary-rq" onClick={checkOrder}
            style={{ padding: '14px 36px', fontSize: 18 }}>
            ✓ ตรวจคำตอบ
          </button>
        </div>
      )}

      {wrong && (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <p style={{ color: '#b91c1c', fontWeight: 700, fontSize: 16, margin: '0 0 12px' }}>
            ❌ ยังไม่ถูกต้อง! ลองเรียงใหม่อีกครั้ง<br/>
            <span style={{ fontSize: 14, color: '#6b7280' }}>ลำดับความแข็ง: อ่อน → ปานกลาง → แข็ง → แข็งมาก</span>
          </p>
          <button className="btn-rq btn-secondary-rq" onClick={retry}
            style={{ padding: '10px 28px', fontSize: 16 }}>
            ลองใหม่
          </button>
        </div>
      )}
    </div>
  );
}

// ── MysteryGame Main ───────────────────────────────────────────────
export default function MysteryGame({ rocks, onComplete }) {
  const [round,    setRound]    = useState(1);
  const [mistakes, setMistakes] = useState(0);

  function calcStars(totalMistakes) {
    if (totalMistakes <= 2) return 3;
    if (totalMistakes <= 5) return 2;
    return 1;
  }

  function doneRound1(m) { setMistakes(prev => prev + m); setRound(2); }
  function doneRound2(m) { setMistakes(prev => prev + m); setRound(3); }
  function doneRound3(m) {
    const total = mistakes + m;
    setMistakes(total);
    onComplete({ stars: calcStars(total), score: Math.max(0, 10 - total), total: 10 });
  }

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff5f9', padding: '20px 32px', position: 'relative' }}>

      {/* Round indicator — anchored to this container, not rq-screen */}
      <div style={{ position: 'absolute', top: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 10, zIndex: 1 }}>
        {[1, 2, 3].map(r => (
          <div key={r} style={{
            width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: 16,
            background: r < round ? '#22c55e' : r === round ? '#ec4899' : '#fce7f3',
            color: r <= round ? 'white' : '#f9a8d4',
            border: `2px solid ${r < round ? '#16a34a' : r === round ? '#db2777' : '#fbcfe8'}`,
          }}>
            {r < round ? '✓' : r}
          </div>
        ))}
      </div>

      {round === 1 && <Round1 rocks={rocks} onDone={doneRound1} />}
      {round === 2 && <Round2 rocks={rocks} onDone={doneRound2} />}
      {round === 3 && <Round3 rocks={rocks} onDone={doneRound3} />}
    </div>
  );
}
