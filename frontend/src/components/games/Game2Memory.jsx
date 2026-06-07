import { useState, useEffect, useMemo, useRef } from 'react';
import { calcStarsGame2 } from '../../utils/helpers';

const TIMER_SEC = 20;

const POOLS = {
  color:    ['สีเทาเข้ม','สีน้ำตาลเข้ม','สีเทาอ่อน','สีผสม (เทา/น้ำตาล)','สีเทาอมชมพู มีจุดแร่หลายสี'],
  pattern:  ['ลวดลายไม่เป็นชั้น','ลวดลายเรียงเป็นชั้น (มองไม่ชัด)','ลวดลายผสม','ลวดลายแบบจุดและผลึก'],
  texture:  ['เนื้อหยาบ มีรูพรุน','เนื้อละเอียด','เนื้อหยาบ ก้อนกลมมน','เนื้อหยาบ'],
  hardness: ['อ่อน (เป็นรอยเมื่อขูดด้วยเหรียญ)','แข็ง (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)','แข็งมาก (ไม่เป็นรอยเมื่อขูดด้วยเหรียญ)','ปานกลาง'],
  uses:     ['ขัดผิว','กรองน้ำ','ทำอิฐ','ทำเซรามิก','สร้างอาคาร','ปูพื้น','ถมพื้น','ทำทางเดิน','ก่อสร้าง','ทำเคาน์เตอร์'],
};

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function opts(pool, correct) {
  return shuffle([correct, ...shuffle(pool.filter(v => v !== correct)).slice(0, 3)]);
}

function buildQuestions(rock) {
  const name = rock.name_th;
  // Parse ALL valid uses from uses_desc — accept any of them as correct
  const usesAll = (rock.uses_desc || '').split(',').map(s => s.trim()).filter(Boolean);
  const primaryUse = usesAll.find(u => POOLS.uses.includes(u)) || usesAll[0];
  const isHardRock = rock.hardness_desc.includes('แข็ง') && !rock.hardness_desc.includes('อ่อน') && !rock.hardness_desc.includes('ปานกลาง');
  const scratchAns = isHardRock ? 'ไม่เป็นรอย' : 'เป็นรอย';
  return shuffle([
    { emoji: '🎨', q: `${name} มีสีอย่างไร?`,               answer: rock.color_desc,    options: opts(POOLS.color,    rock.color_desc) },
    { emoji: '〰️', q: `ลวดลายของ${name} เป็นแบบใด?`,        answer: rock.pattern_desc,  options: opts(POOLS.pattern,  rock.pattern_desc) },
    { emoji: '✋', q: `เนื้อหินของ${name} เป็นอย่างไร?`,     answer: rock.texture_desc,  options: opts(POOLS.texture,  rock.texture_desc) },
    { emoji: '🪙', q: `${name} มีความแข็งอย่างไร?`,          answer: rock.hardness_desc, options: opts(POOLS.hardness, rock.hardness_desc) },
    { emoji: '💡', q: `${name} ใช้ทำอะไรได้?`,              answer: primaryUse, answers: usesAll, options: opts(POOLS.uses, primaryUse) },
    { emoji: '🔬', q: `ขูด${name}ด้วยเหรียญ 1 บาท จะ...?`, answer: scratchAns,          options: shuffle(['เป็นรอย','ไม่เป็นรอย','แตกออก','ละลาย']) },
  ]);
}

export default function Game2Memory({ rock, onComplete }) {
  const questions = useMemo(() => buildQuestions(rock), [rock.slug]);
  const [idx,      setIdx]      = useState(0);
  const [timer,    setTimer]    = useState(TIMER_SEC);
  const [chosen,   setChosen]   = useState(null);
  const [timedOut, setTimedOut] = useState(false);
  const [results,  setResults]  = useState([]);
  const [feedback, setFeedback] = useState(null);
  const advRef = useRef(null);

  const q = questions[idx];
  const isDone = idx >= questions.length;

  useEffect(() => { setTimer(TIMER_SEC); setChosen(null); setFeedback(null); }, [idx]);

  useEffect(() => {
    if (chosen !== null || isDone) return;
    if (timer <= 0) { doTimeout(); return; }
    const t = setTimeout(() => setTimer(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, chosen, isDone]);

  useEffect(() => {
    if (isDone && results.length === questions.length) {
      const correct = results.filter(r => r.correct).length;
      onComplete({ stars: calcStarsGame2(correct, timedOut), score: correct, total: questions.length });
    }
  }, [isDone]);

  useEffect(() => () => clearTimeout(advRef.current), []);

  function doTimeout() {
    setTimedOut(true);
    setFeedback('timeout');
    setResults(p => [...p, { correct: false }]);
    advRef.current = setTimeout(() => setIdx(p => p + 1), 1900);
  }

  function answer(opt) {
    if (chosen !== null) return;
    setChosen(opt);
    const ok = q.answers ? q.answers.includes(opt) : opt === q.answer;
    setFeedback(ok ? 'correct' : 'wrong');
    setResults(p => [...p, { correct: ok }]);
    advRef.current = setTimeout(() => setIdx(p => p + 1), 1600);
  }

  if (isDone) return null;

  const timerPct = (timer / TIMER_SEC) * 100;
  const timerColor = timer > 10 ? '#22c55e' : timer > 5 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff5f9', padding: '20px 32px' }}>
      <div style={{ width: '100%', maxWidth: 680 }}>

        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 20 }}>
          {questions.map((_, i) => {
            const r = results[i];
            return (
              <div key={i} style={{
                width: 32, height: 32, borderRadius: '50%',
                background: i === idx ? '#ec4899' : r ? (r.correct ? '#22c55e' : '#ef4444') : '#fce7f3',
                border: `2px solid ${i === idx ? '#db2777' : r ? (r.correct ? '#16a34a' : '#dc2626') : '#fbcfe8'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 13, fontWeight: 800, transition: 'all 0.3s',
              }}>
                {r ? (r.correct ? '✓' : '✗') : i + 1}
              </div>
            );
          })}
        </div>

        {/* Question card */}
        <div key={idx} style={{
          background: 'white', borderRadius: 24, padding: '28px 32px',
          border: '1.5px solid #fbcfe8', boxShadow: '0 8px 32px rgba(236,72,153,0.12)',
          animation: 'popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)',
        }}>
          {/* Timer bar */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: '#9ca3af', fontWeight: 600 }}>ข้อที่ {idx + 1} / {questions.length}</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: timerColor, transition: 'color 0.3s' }}>⏱ {timer}s</span>
            </div>
            <div style={{ height: 8, background: '#fce7f3', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 99, background: timerColor, width: `${timerPct}%`, transition: 'width 1s linear, background 0.3s' }} />
            </div>
          </div>

          {/* Question */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 40, display: 'block', marginBottom: 8 }}>{q.emoji}</span>
            <h3 style={{ margin: 0, color: '#1f2937', fontSize: 20, lineHeight: 1.4 }}>{q.q}</h3>
            {feedback === 'timeout' && (
              <p style={{ color: '#ef4444', fontWeight: 700, margin: '8px 0 0', fontSize: 14 }}>
                ⏰ หมดเวลา! คำตอบที่ถูกคือ "{q.answer}"
              </p>
            )}
          </div>

          {/* Options */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {q.options.map(opt => {
              let bg = 'white', border = '#fbcfe8', color = '#1f2937';
              if (chosen !== null || feedback === 'timeout') {
                if (opt === q.answer)    { bg = '#dcfce7'; border = '#22c55e'; color = '#15803d'; }
                else if (opt === chosen) { bg = '#fee2e2'; border = '#ef4444'; color = '#b91c1c'; }
                else                    { bg = '#f9fafb'; border = '#e5e7eb'; color = '#9ca3af'; }
              }
              return (
                <button key={opt} onClick={() => answer(opt)} disabled={chosen !== null}
                  style={{ padding: '16px 12px', borderRadius: 14, border: `2.5px solid ${border}`,
                    background: bg, color, fontSize: 15, fontWeight: 700, fontFamily: 'Sarabun,sans-serif',
                    cursor: chosen === null ? 'pointer' : 'default', transition: 'all 0.2s' }}>
                  {opt}
                </button>
              );
            })}
          </div>

          {feedback && feedback !== 'timeout' && (
            <p style={{ textAlign: 'center', margin: '16px 0 0', fontWeight: 800, fontSize: 16,
              color: feedback === 'correct' ? '#15803d' : '#b91c1c' }}>
              {feedback === 'correct' ? '🎉 ถูกต้อง!' : `❌ ผิด! คำตอบคือ "${q.answer}"`}
            </p>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: 14, color: '#d1d5db', fontSize: 13, fontWeight: 600 }}>
          🧠 ทดสอบความจำ: {rock.name_th} — ไม่มีรูปให้ดู!
        </p>
      </div>
    </div>
  );
}
