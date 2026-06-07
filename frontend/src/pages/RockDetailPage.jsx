import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getRockBySlug } from '../services/rockService';
import Navbar from '../components/common/Navbar';
import RockPlaceholder from '../components/rock/RockPlaceholder';
import StarRating from '../components/common/StarRating';
import LoadingScreen from '../components/common/LoadingScreen';

const GAMES = [
  { number: 1, name: 'สำรวจหิน',      desc: 'ใช้แว่นขยายสังเกตลักษณะภายนอก', emoji: '🔍' },
  { number: 2, name: 'จำลักษณะ',       desc: 'ทดสอบความจำโดยไม่มีรูปช่วย',      emoji: '🧠' },
  { number: 3, name: 'ทดสอบและใช้งาน', desc: 'ขูดเหรียญ + จับคู่ประโยชน์',      emoji: '🔨' },
];

export default function RockDetailPage() {
  const { slug } = useParams();
  const { student, rockProgress } = useApp();
  const [rock, setRock] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!student) { navigate('/login'); return; }
    getRockBySlug(slug).then(r => setRock(r.data.rock)).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="rq-screen"><LoadingScreen /></div>;
  if (!rock)   return <div className="rq-screen"><div className="rq-loading">ไม่พบข้อมูลหิน</div></div>;

  const prog  = rockProgress[slug] || {};
  const level = getCardLevel(prog);

  function isLocked(n) {
    if (n === 1) return false;
    if (n === 2) return !(prog.game1Stars >= 1);
    return !(prog.game2Stars >= 1);
  }
  function stars(n) { return prog[`game${n}Stars`] || 0; }

  return (
    <div className="rq-screen">
      <Navbar title={rock.name_th} showBack />

      <div className="rq-page" style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 28px',
        overflow: 'hidden',
        background: '#fff5f9',
      }}>
        <div style={{
          display: 'flex',
          gap: 24,
          width: '100%',
          maxWidth: 960,
          alignItems: 'stretch',
        }}>

          {/* ── LEFT: Rock card — styled by level ── */}
          {level >= 3 ? (
            <RockCardRare rock={rock} level={level} />
          ) : level === 2 ? (
            <RockCardExplore rock={rock} level={level} />
          ) : (
            <RockCardDefault rock={rock} level={level} />
          )}

          {/* ── RIGHT: Game cards ── */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            justifyContent: 'center',
          }}>
            <h3 style={{ margin: '0 0 2px', color: '#be185d', fontSize: 17 }}>เลือกเกมที่อยากเล่น</h3>

            {GAMES.map(g => {
              const locked    = isLocked(g.number);
              const starCount = stars(g.number);
              return (
                <div
                  key={g.number}
                  onClick={() => !locked && navigate(`/rock/${slug}/game/${g.number}`)}
                  onMouseEnter={e => { if (!locked) e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
                  style={{
                    background: locked ? '#f8fafc' : 'white',
                    borderRadius: 20,
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    border: `2px solid ${locked ? '#e2e8f0' : starCount === 3 ? 'gold' : '#fbcfe8'}`,
                    boxShadow: locked ? 'none' : starCount === 3
                      ? '0 4px 20px rgba(255,215,0,0.25)'
                      : '0 4px 16px rgba(236,72,153,0.10)',
                    opacity: locked ? 0.6 : 1,
                    cursor: locked ? 'not-allowed' : 'pointer',
                    transition: 'transform 0.18s, box-shadow 0.18s',
                  }}
                >
                  {/* Emoji icon */}
                  <div style={{
                    width: 56, height: 56, borderRadius: 16, flexShrink: 0,
                    background: locked ? '#f1f5f9' : starCount === 3 ? 'linear-gradient(135deg,#fef3c7,#fde68a)' : '#fce7f3',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 28,
                    border: `1.5px solid ${locked ? '#e2e8f0' : starCount === 3 ? 'gold' : '#fbcfe8'}`,
                  }}>
                    {locked ? '🔒' : g.emoji}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 17, color: locked ? '#94a3b8' : '#1f2937' }}>
                      เกม {g.number}: {g.name}
                    </div>
                    <div style={{ color: '#9ca3af', fontSize: 14, marginTop: 2 }}>{g.desc}</div>
                    {locked && (
                      <div style={{ color: '#f9a8d4', fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                        ผ่านเกม {g.number - 1} ก่อนเพื่อปลดล็อก
                      </div>
                    )}
                  </div>

                  {/* Stars only — no play button */}
                  <div style={{ flexShrink: 0 }}>
                    <StarRating stars={starCount} max={3} size={34} />
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}

/* ── Default card (level 0-1) ────────────────────────────────────── */
function RockCardDefault({ rock, level }) {
  return (
    <div style={{
      width: 260, flexShrink: 0,
      background: 'white',
      borderRadius: 24,
      border: '1.5px solid #fbcfe8',
      boxShadow: '0 6px 24px rgba(236,72,153,0.10)',
      padding: '22px 18px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      overflowY: 'auto',
    }}>
      <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={level} width={160} height={160} />
      <div style={{ textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 2px', color: '#be185d', fontSize: 18 }}>{rock.name_th}</h3>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: 13 }}>{rock.name_en}</p>
      </div>
      <div style={{
        padding: '4px 14px', borderRadius: 99,
        background: '#fce7f3', border: '1.5px solid #fbcfe8',
        fontSize: 13, fontWeight: 800, color: '#be185d',
      }}>
        {['ว่าง', 'ธรรมดา ⭐'][level] || 'ว่าง'}
      </div>
      <div style={{ width: '100%', background: '#fff5f9', borderRadius: 14, padding: '12px 14px', border: '1px solid #fbcfe8' }}>
        <InfoRow label="สี"        value={rock.color_desc} />
        <InfoRow label="ลวดลาย"   value={rock.pattern_desc} />
        <InfoRow label="เนื้อหิน"  value={rock.texture_desc} />
        <InfoRow label="ความแข็ง" value={rock.hardness_desc} />
        <InfoRow label="ประโยชน์" value={rock.uses_desc} />
      </div>
    </div>
  );
}

/* ── Explore card (level 2) — blue style ────────────────────────── */
function RockCardExplore({ rock, level }) {
  return (
    <div style={{
      width: 260, flexShrink: 0,
      borderRadius: 24, padding: 3,
      background: 'linear-gradient(135deg, #38bdf8 0%, #22d3ee 40%, #6366f1 80%, #38bdf8 100%)',
      backgroundSize: '250% 250%',
      animation: 'exploreCardBorder 4s linear infinite',
      boxShadow: '0 0 24px rgba(56,189,248,0.45), 0 0 50px rgba(99,102,241,0.18)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Corner ribbon */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: 80, height: 80, overflow: 'hidden', zIndex: 10,
        borderRadius: '0 24px 0 0', pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', top: 19, right: -20,
          background: 'linear-gradient(135deg,#0ea5e9,#38bdf8)',
          color: '#fff', fontSize: 9, fontWeight: 900,
          padding: '4px 28px', transform: 'rotate(45deg)',
          whiteSpace: 'nowrap', letterSpacing: 1,
          boxShadow: '0 2px 8px rgba(56,189,248,0.5)',
        }}>🔭 สำรวจ</div>
      </div>

      {/* Inner light card */}
      <div style={{
        borderRadius: 22,
        background: 'linear-gradient(170deg,#ffffff 0%,#f0f9ff 60%,#e0f2fe 100%)',
        padding: '22px 18px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        overflowY: 'auto', position: 'relative',
      }}>
        {/* Shimmer */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 22, zIndex: 0, pointerEvents: 'none',
          background: 'linear-gradient(105deg,transparent 40%,rgba(56,189,248,0.07) 50%,transparent 60%)',
          backgroundSize: '200% 100%',
          animation: 'rareShimmer 4s linear infinite',
        }} />

        {/* Rock + aura */}
        <div style={{ position: 'relative', zIndex: 1, width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(56,189,248,0.28) 0%,rgba(99,102,241,0.12) 55%,transparent 72%)',
            animation: 'exploreFloat 3s ease-in-out infinite',
          }} />
          <div style={{ animation: 'exploreFloat 3.2s ease-in-out infinite', zIndex: 1 }}>
            <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={level} width={150} height={150} />
          </div>
        </div>

        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <h3 style={{
            margin: '0 0 2px', fontSize: 18, fontWeight: 900,
            background: 'linear-gradient(135deg,#0369a1,#0ea5e9,#6366f1)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>{rock.name_th}</h3>
          <p style={{ margin: 0, color: '#64748b', fontSize: 13, fontStyle: 'italic' }}>{rock.name_en}</p>
        </div>

        <div style={{
          zIndex: 1, padding: '5px 16px', borderRadius: 99,
          background: 'linear-gradient(135deg,#38bdf8,#0ea5e9)',
          color: '#fff', fontSize: 12, fontWeight: 900,
          boxShadow: '0 2px 10px rgba(56,189,248,0.45)',
        }}>🔭🔭 สำรวจแล้ว</div>

        <div style={{
          zIndex: 1, width: '100%',
          background: '#f8faff', border: '1.5px solid #bae6fd',
          borderRadius: 14, padding: '12px 14px',
        }}>
          <BlueRow label="🎨 สี"        value={rock.color_desc} />
          <BlueRow label="🔷 ลวดลาย"   value={rock.pattern_desc} />
          <BlueRow label="🪨 เนื้อหิน"  value={rock.texture_desc} />
          <BlueRow label="💪 ความแข็ง" value={rock.hardness_desc} />
          <BlueRow label="🛠 ประโยชน์" value={rock.uses_desc} last />
        </div>
      </div>
    </div>
  );
}

/* ── Rare card (level 3) — dark galaxy style ─────────────────────── */
function RockCardRare({ rock, level }) {
  return (
    <div style={{
      width: 260, flexShrink: 0,
      borderRadius: 24, padding: 3,
      background: 'linear-gradient(135deg,#ffd700 0%,#ff69b4 33%,#9b59b6 66%,#ffd700 100%)',
      backgroundSize: '300% 300%',
      animation: 'rareCardBorder 3s linear infinite',
      boxShadow: '0 0 32px rgba(255,215,0,0.5), 0 0 64px rgba(180,80,220,0.22)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Corner ribbon */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: 80, height: 80, overflow: 'hidden', zIndex: 10,
        borderRadius: '0 24px 0 0', pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', top: 19, right: -20,
          background: 'linear-gradient(135deg,#ffd700,#f59e0b)',
          color: '#3b1500', fontSize: 9, fontWeight: 900,
          padding: '4px 28px', transform: 'rotate(45deg)',
          whiteSpace: 'nowrap', letterSpacing: 1,
          boxShadow: '0 2px 8px rgba(255,215,0,0.6)',
        }}>★ แรร์ ★</div>
      </div>

      {/* Inner dark card */}
      <div style={{
        borderRadius: 22,
        background: 'linear-gradient(160deg,#12082a 0%,#1c1040 45%,#0e1b36 75%,#1a0e28 100%)',
        padding: '22px 18px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        overflowY: 'auto', position: 'relative',
      }}>
        {/* Shimmer */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 22, zIndex: 0, pointerEvents: 'none',
          background: 'linear-gradient(105deg,transparent 35%,rgba(255,255,255,0.05) 50%,transparent 65%)',
          backgroundSize: '200% 100%',
          animation: 'rareShimmer 3.5s linear infinite',
        }} />

        {/* Rock + aura */}
        <div style={{ position: 'relative', zIndex: 1, width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(255,215,0,0.35) 0%,rgba(200,80,220,0.16) 50%,transparent 72%)',
            animation: 'rareGlow 2.4s ease-in-out infinite',
          }} />
          <div style={{ animation: 'rareFloat 3.2s ease-in-out infinite', zIndex: 1 }}>
            <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={level} width={150} height={150} />
          </div>
        </div>

        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <h3 style={{
            margin: '0 0 2px', fontSize: 18, fontWeight: 900,
            background: 'linear-gradient(135deg,#ffd700,#ffa040,#ff69b4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>{rock.name_th}</h3>
          <p style={{ margin: 0, color: '#c4a8f5', fontSize: 13, fontStyle: 'italic' }}>{rock.name_en}</p>
        </div>

        <div style={{
          zIndex: 1, padding: '5px 16px', borderRadius: 99,
          background: 'linear-gradient(135deg,#ffd700,#f59e0b)',
          color: '#2a0e00', fontSize: 12, fontWeight: 900,
          boxShadow: '0 2px 12px rgba(255,215,0,0.5)',
        }}>⭐⭐⭐ แรร์</div>

        <div style={{
          zIndex: 1, width: '100%',
          background: 'rgba(255,255,255,0.045)',
          border: '1px solid rgba(255,215,0,0.22)',
          borderRadius: 14, padding: '12px 14px',
        }}>
          <DarkRow label="🎨 สี"        value={rock.color_desc} />
          <DarkRow label="🔷 ลวดลาย"   value={rock.pattern_desc} />
          <DarkRow label="🪨 เนื้อหิน"  value={rock.texture_desc} />
          <DarkRow label="💪 ความแข็ง" value={rock.hardness_desc} />
          <DarkRow label="🛠 ประโยชน์" value={rock.uses_desc} last />
        </div>

        {rock.fun_fact && (
          <div style={{
            zIndex: 1, width: '100%',
            background: 'linear-gradient(135deg,rgba(255,215,0,0.1),rgba(180,80,220,0.09))',
            border: '1.5px solid rgba(255,215,0,0.35)',
            borderRadius: 14, padding: '12px 14px',
          }}>
            <p style={{ margin: '0 0 5px', fontWeight: 800, color: '#ffd700', fontSize: 12 }}>🔮 ความลับที่เปิดเผย</p>
            <p style={{ margin: 0, color: '#e2e8f0', fontSize: 12, lineHeight: 1.5 }}>{rock.fun_fact}</p>
            {rock.source_thailand && (
              <p style={{ margin: '6px 0 0', fontSize: 11, color: '#b39ef5' }}>📍 {rock.source_thailand}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Row helpers ─────────────────────────────────────────────────── */
function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginBottom: 6, fontSize: 13 }}>
      <span style={{ color: '#f472b6', flexShrink: 0, fontWeight: 700, minWidth: 56 }}>{label}:</span>
      <span style={{ color: '#374151', fontWeight: 600, lineHeight: 1.4 }}>{value}</span>
    </div>
  );
}

function BlueRow({ label, value, last }) {
  return (
    <div style={{
      display: 'flex', gap: 6, marginBottom: last ? 0 : 7, fontSize: 12,
      paddingBottom: last ? 0 : 7,
      borderBottom: last ? 'none' : '1px solid #e0f2fe',
    }}>
      <span style={{ color: '#0ea5e9', flexShrink: 0, fontWeight: 700, minWidth: 80 }}>{label}</span>
      <span style={{ color: '#1e293b', fontWeight: 600, lineHeight: 1.4 }}>{value}</span>
    </div>
  );
}

function DarkRow({ label, value, last }) {
  return (
    <div style={{
      display: 'flex', gap: 6, marginBottom: last ? 0 : 7, fontSize: 12,
      paddingBottom: last ? 0 : 7,
      borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.07)',
    }}>
      <span style={{ color: '#fbbf24', flexShrink: 0, fontWeight: 700, minWidth: 80 }}>{label}</span>
      <span style={{ color: '#f1f5f9', fontWeight: 600, lineHeight: 1.4 }}>{value}</span>
    </div>
  );
}

function getCardLevel(prog) {
  const g1 = prog.game1Stars || 0;
  const g2 = prog.game2Stars || 0;
  const g3 = prog.game3Stars || 0;
  const total = g1 + g2 + g3;
  const hasMax = (g1 === 3 || g2 === 3 || g3 === 3);
  if (total >= 9)           return 3;
  if (total >= 6 && hasMax) return 2;
  if (total >= 1)           return 1;
  return 0;
}
