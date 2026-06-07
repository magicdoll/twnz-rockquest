import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getAllRocks } from '../services/rockService';
import Navbar from '../components/common/Navbar';
import RockPlaceholder from '../components/rock/RockPlaceholder';
import LoadingScreen from '../components/common/LoadingScreen';

export default function HomePage() {
  const { student, rockProgress, refreshProgress, cards } = useApp();
  const [rocks, setRocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!student) { navigate('/login'); return; }
    async function load() {
      try {
        const res = await getAllRocks();
        setRocks(res.data.rocks);
        await refreshProgress(student.id);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="rq-screen"><LoadingScreen /></div>;

  const exploredCount = rocks.filter(r => (rockProgress[r.slug]?.game1Stars || 0) > 0).length;
  const allRare = cards.length >= 5 && cards.filter(c => c.slug !== 'mystery').every(c => c.card_level >= 3);
  const mysteryUnlocked = cards.find(c => c.slug === 'mystery')?.card_level >= 4;

  return (
    <div className="rq-screen">
      <Navbar />
      <div className="rq-page" style={{ flex: 1, overflowY: 'auto', padding: '28px 32px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: '0 0 6px', color: '#be185d', fontSize: 26 }}>
            เลือกหินที่อยากสำรวจ! 🔍
          </h2>
          <p style={{ margin: '0 0 14px', color: '#9ca3af', fontSize: 15 }}>
            สำรวจแล้ว {exploredCount} / {rocks.length} ชนิด
          </p>
          <div style={{ maxWidth: 320, margin: '0 auto' }}>
            <div className="rq-progress-bar">
              <div className="rq-progress-fill" style={{ width: `${(exploredCount / (rocks.length || 1)) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Mystery Game banner */}
        {allRare && (
          mysteryUnlocked ? (
            /* ── Unlocked: epic purple aura border ── */
            <div style={{
              maxWidth: 560, margin: '0 auto 24px',
              borderRadius: 22, padding: 3,
              background: 'linear-gradient(135deg,#ffd700 0%,#a855f7 20%,#ec4899 40%,#38bdf8 60%,#a855f7 80%,#ffd700 100%)',
              backgroundSize: '400% 400%',
              animation: 'mysteryCardBorder 2.5s linear infinite',
              boxShadow: '0 0 32px rgba(147,51,234,0.7), 0 0 64px rgba(168,85,247,0.35), 0 0 100px rgba(236,72,153,0.2)',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
            }} onClick={() => navigate('/mystery')}>

              {/* Corner ribbon */}
              <div style={{
                position: 'absolute', top: 0, right: 0,
                width: 90, height: 90, overflow: 'hidden', zIndex: 10,
                borderRadius: '0 22px 0 0', pointerEvents: 'none',
              }}>
                <div style={{
                  position: 'absolute', top: 22, right: -22,
                  background: 'linear-gradient(135deg,#c084fc,#9333ea)',
                  color: '#fff', fontSize: 9, fontWeight: 900,
                  padding: '4px 32px', transform: 'rotate(45deg)',
                  whiteSpace: 'nowrap', letterSpacing: 1,
                  boxShadow: '0 2px 10px rgba(147,51,234,0.7)',
                }}>🔮 สะสมครบแล้ว!</div>
              </div>

              {/* Inner deep dark card */}
              <div style={{
                borderRadius: 20,
                background: 'linear-gradient(160deg,#0d0020 0%,#1a0535 40%,#0a0d2e 70%,#120020 100%)',
                padding: '18px 28px',
                display: 'flex', alignItems: 'center', gap: 18,
                color: 'white', position: 'relative', overflow: 'hidden',
              }}>
                {/* Shimmer */}
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 20, pointerEvents: 'none',
                  background: 'linear-gradient(105deg,transparent 40%,rgba(168,85,247,0.08) 50%,transparent 60%)',
                  backgroundSize: '200% 100%',
                  animation: 'rareShimmer 2.5s linear infinite',
                }} />

                <div style={{ fontSize: 44, animation: 'mysteryOrb 3s ease-in-out infinite', flexShrink: 0 }}>🔮</div>
                <div style={{ zIndex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 900, fontSize: 18,
                    background: 'linear-gradient(135deg,#e9d5ff,#c084fc,#ec4899)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  }}>
                    ✨ หินลึกลับ — สำรวจได้แล้ว!
                  </p>
                  <p style={{ margin: '3px 0 0', fontSize: 14, color: '#c4b5fd' }}>
                    คุณสะสมการ์ดครบแล้ว! แตะเพื่อเล่นอีกครั้ง
                  </p>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 26, opacity: 0.9 }}>→</span>
              </div>
            </div>
          ) : (
            /* ── Available but not yet unlocked ── */
            <div
              onClick={() => navigate('/mystery')}
              style={{
                maxWidth: 560, margin: '0 auto 24px',
                background: 'linear-gradient(135deg,#a855f7,#7c3aed)',
                borderRadius: 20, padding: '18px 28px',
                display: 'flex', alignItems: 'center', gap: 18,
                cursor: 'pointer', color: 'white',
                boxShadow: '0 6px 28px rgba(124,58,237,0.45)',
                animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
                border: '2px solid rgba(255,255,255,0.25)',
              }}>
              <span style={{ fontSize: 44 }}>🔮</span>
              <div>
                <p style={{ margin: 0, fontWeight: 800, fontSize: 18 }}>✨ หินลึกลับ — ปลดล็อกแล้ว!</p>
                <p style={{ margin: '2px 0 0', fontSize: 14, opacity: 0.85 }}>แตะเพื่อเล่นเกมพิเศษ 3 รอบ!</p>
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 28 }}>→</span>
            </div>
          )
        )}

        {/* Rock grid */}
        <div style={{
          display: 'flex',
          gap: 20,
          justifyContent: 'center',
          flexWrap: 'wrap',
          paddingBottom: 16,
        }}>
          {rocks.map(rock => {
            const prog = rockProgress[rock.slug] || {};
            const level = getCardLevel(prog);
            const totalStars = (prog.game1Stars || 0) + (prog.game2Stars || 0) + (prog.game3Stars || 0);

            const isPerfect = totalStars === 9;
            return (
              <div
                key={rock.slug}
                className={`rq-card${isPerfect ? ' rock-card-perfect' : ''}`}
                onClick={() => navigate(`/rock/${rock.slug}`)}
                style={{
                  width: 168,
                  padding: '20px 14px 16px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  border: isPerfect ? '2.5px solid gold' : '1.5px solid #fbcfe8',
                  boxShadow: isPerfect ? undefined : '0 4px 16px rgba(236,72,153,0.10)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
                  <div style={{ position: 'relative' }}>
                    <RockPlaceholder rockColor={rock.image_placeholder} slug={rock.slug} cardLevel={level} width={100} height={100} />
                    {isPerfect && (
                      <div style={{
                        position: 'absolute', top: -7, right: -7,
                        width: 24, height: 24, borderRadius: '50%',
                        background: 'linear-gradient(135deg,#ffd700,#f59e0b)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13,
                        boxShadow: '0 0 10px rgba(255,215,0,0.85)',
                        animation: 'rareSpark 2s ease-in-out infinite',
                      }}>⭐</div>
                    )}
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 4, color: '#1f2937' }}>
                  {rock.name_th}
                </div>
                <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 10 }}>
                  {rock.name_en}
                </div>
                <div style={{
                  fontSize: 13, fontWeight: 800,
                  color: isPerfect ? '#92400e' : totalStars > 0 ? '#ec4899' : '#d1d5db',
                }}>
                  ⭐ {totalStars}/9
                </div>
              </div>
            );
          })}
        </div>
      </div>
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
