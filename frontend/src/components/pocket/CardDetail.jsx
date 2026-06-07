import Modal from '../common/Modal';
import RockPlaceholder from '../rock/RockPlaceholder';
import { cardLevelLabel, cardLevelBadgeClass } from '../../utils/helpers';

export default function CardDetail({ card, onClose }) {
  const level = card.card_level;
  if (level >= 4) return <MysteryCardDetail card={card} onClose={onClose} />;
  if (level === 3) return <RareCardDetail card={card} onClose={onClose} />;
  if (level === 2) return <ExploreCardDetail card={card} onClose={onClose} />;
  return <NormalCardDetail card={card} onClose={onClose} />;
}

/* ─── Normal card (level 0-2) ─────────────────────────────────────── */
function NormalCardDetail({ card, onClose }) {
  const level = card.card_level;
  return (
    <Modal onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h3 style={{ margin: 0 }}>{card.name_th}</h3>
          <span className={`card-level-badge ${cardLevelBadgeClass(level)}`}>
            {cardLevelLabel(level)}
          </span>
        </div>

        <RockPlaceholder rockColor={card.image_placeholder} slug={card.slug} cardLevel={level} width={160} height={160} />

        <div style={{ width: '100%', background: '#f9fafb', borderRadius: 12, padding: 16 }}>
          <Row label="ชื่อภาษาอังกฤษ" value={card.name_en} />
          {level >= 1 && <Row label="สี"        value={card.color_desc} />}
          {level >= 2 && <Row label="ลวดลาย"   value={card.pattern_desc} />}
          {level >= 2 && <Row label="เนื้อหิน"  value={card.texture_desc} />}
          {level >= 2 && <Row label="ความแข็ง" value={card.hardness_desc} />}
        </div>

        <button className="btn-rq btn-secondary-rq" onClick={onClose} style={{ marginTop: 4 }}>ปิด</button>
      </div>
    </Modal>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 16 }}>
      <span style={{ color: '#6b7280', flexShrink: 0 }}>{label}:</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

/* ─── Mystery card (level 4) — ultimate purple galaxy ────────────── */
const MYSTERY_SPARKS = [
  { ch: '✨', l: '4%',  t: '8%',  delay: '0s'    },
  { ch: '⭐', l: '88%', t: '5%',  delay: '0.3s'  },
  { ch: '💫', l: '2%',  t: '48%', delay: '0.6s'  },
  { ch: '🌟', l: '91%', t: '44%', delay: '0.9s'  },
  { ch: '✨', l: '8%',  t: '80%', delay: '1.2s'  },
  { ch: '💫', l: '84%', t: '78%', delay: '0.15s' },
  { ch: '⭐', l: '44%', t: '3%',  delay: '0.75s' },
  { ch: '✨', l: '46%', t: '93%', delay: '1.5s'  },
  { ch: '🌟', l: '22%', t: '92%', delay: '0.45s' },
  { ch: '💫', l: '72%', t: '90%', delay: '1.8s'  },
  { ch: '✨', l: '18%', t: '4%',  delay: '1.1s'  },
  { ch: '⭐', l: '68%', t: '2%',  delay: '2.0s'  },
];

function MysteryCardDetail({ card, onClose }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse at 30% 40%, #2d0a4e 0%, #0d0020 40%, #000510 100%)',
        padding: '20px 16px',
        animation: 'fadeIn 0.25s ease',
      }}
      onClick={onClose}
    >
      {/* Nebula glow layers */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 70% 60%, rgba(147,51,234,0.18) 0%, transparent 55%)',
      }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 20% 80%, rgba(236,72,153,0.12) 0%, transparent 45%)',
      }} />

      {/* Sparkle particles */}
      {MYSTERY_SPARKS.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', left: s.l, top: s.t,
          fontSize: 20, pointerEvents: 'none',
          animation: `mysteryStarTwinkle 2.2s ease-in-out ${s.delay} infinite`,
        }}>{s.ch}</div>
      ))}

      {/* Holographic rainbow border wrapper */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          borderRadius: 28, padding: 3,
          background: 'linear-gradient(135deg,#ffd700 0%,#a855f7 20%,#ec4899 40%,#38bdf8 60%,#a855f7 80%,#ffd700 100%)',
          backgroundSize: '400% 400%',
          animation: 'mysteryCardBorder 2.5s linear infinite',
          boxShadow: '0 0 40px rgba(147,51,234,0.7), 0 0 80px rgba(236,72,153,0.35), 0 0 120px rgba(168,85,247,0.2)',
          maxWidth: 360, width: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Corner ribbon */}
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 90, height: 90, overflow: 'hidden', zIndex: 10,
          borderRadius: '0 28px 0 0', pointerEvents: 'none',
        }}>
          <div style={{
            position: 'absolute', top: 21, right: -22,
            background: 'linear-gradient(135deg,#c084fc,#9333ea)',
            color: '#fff', fontSize: 9, fontWeight: 900,
            padding: '4px 30px', transform: 'rotate(45deg)',
            whiteSpace: 'nowrap', letterSpacing: 1,
            boxShadow: '0 2px 10px rgba(147,51,234,0.7)',
          }}>🔮 ลึกลับ</div>
        </div>

        {/* Deep dark inner card */}
        <div style={{
          borderRadius: 26,
          background: 'linear-gradient(160deg, #0d0020 0%, #1a0535 40%, #0a0d2e 70%, #120020 100%)',
          padding: '20px 18px 16px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          position: 'relative',
        }}>
          {/* Starfield shimmer */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 26, zIndex: 0, pointerEvents: 'none',
            background: 'linear-gradient(105deg, transparent 30%, rgba(168,85,247,0.07) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
            animation: 'rareShimmer 2.5s linear infinite',
          }} />

          {/* Rock image centered */}
          <div style={{ position: 'relative', width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, rgba(236,72,153,0.18) 55%, transparent 72%)',
              animation: 'mysteryOrb 3s ease-in-out infinite',
            }} />
            <div style={{ animation: 'mysteryOrb 3.2s ease-in-out 0.15s infinite', zIndex: 1 }}>
              <RockPlaceholder rockColor={card.image_placeholder} slug={card.slug} cardLevel={card.card_level} width={104} height={104} />
            </div>
          </div>

          {/* Name */}
          <div style={{ textAlign: 'center', zIndex: 1 }}>
            <h3 style={{
              margin: '0 0 2px', fontSize: 20, fontWeight: 900,
              background: 'linear-gradient(135deg,#e9d5ff,#c084fc,#ec4899,#ffd700)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>{card.name_th}</h3>
            <div style={{ fontSize: 12, color: '#a78bfa', fontStyle: 'italic' }}>{card.name_en}</div>
          </div>

          {/* Badge */}
          <div style={{
            zIndex: 1, padding: '4px 16px', borderRadius: 99,
            background: 'linear-gradient(135deg, #9333ea, #c084fc, #ec4899)',
            color: '#fff', fontSize: 11, fontWeight: 900,
            boxShadow: '0 2px 12px rgba(147,51,234,0.65)',
          }}>🔮✨ ลึกลับ ✨🔮</div>

          {/* Stats */}
          <div style={{
            zIndex: 1, width: '100%',
            background: 'rgba(168,85,247,0.08)',
            border: '1px solid rgba(168,85,247,0.3)',
            borderRadius: 14, padding: '10px 13px',
          }}>
            <MystRow emoji="🎨" label="สี"        value={card.color_desc} />
            <MystRow emoji="〰️" label="ลวดลาย"   value={card.pattern_desc} />
            <MystRow emoji="🪨" label="เนื้อหิน"  value={card.texture_desc} />
            <MystRow emoji="💪" label="ความแข็ง" value={card.hardness_desc} />
            <MystRow emoji="🛠" label="ประโยชน์" value={card.uses_desc} last />
          </div>

          {/* Cosmic secret */}
          {card.fun_fact && (
            <div style={{
              zIndex: 1, width: '100%',
              background: 'linear-gradient(135deg, rgba(147,51,234,0.15), rgba(236,72,153,0.1))',
              border: '1.5px solid rgba(168,85,247,0.5)',
              borderRadius: 14, padding: '10px 13px',
            }}>
              <p style={{ margin: '0 0 4px', fontWeight: 800, color: '#c084fc', fontSize: 12 }}>
                🌌 ความลับแห่งจักรวาล
              </p>
              <p style={{ margin: 0, color: '#e9d5ff', fontSize: 12, lineHeight: 1.5 }}>{card.fun_fact}</p>
              {card.source_thailand && (
                <p style={{ margin: '5px 0 0', fontSize: 11, color: '#a78bfa' }}>📍 {card.source_thailand}</p>
              )}
            </div>
          )}

          <button
            onClick={onClose}
            style={{
              zIndex: 1,
              padding: '8px 30px', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #9333ea, #c084fc, #ec4899)',
              color: '#fff', fontWeight: 900, fontSize: 15,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: '0 4px 16px rgba(147,51,234,0.6)',
            }}
          >
            🔮 ปิด
          </button>
        </div>
      </div>
    </div>
  );
}

function MystRow({ emoji, label, value, last }) {
  return (
    <div style={{
      display: 'flex', gap: 6, marginBottom: last ? 0 : 6, fontSize: 12,
      paddingBottom: last ? 0 : 6,
      borderBottom: last ? 'none' : '1px solid rgba(168,85,247,0.15)',
    }}>
      <span style={{ flexShrink: 0, minWidth: 80, color: '#c084fc', fontWeight: 700 }}>
        {emoji} {label}
      </span>
      <span style={{ fontWeight: 600, color: '#e9d5ff' }}>{value}</span>
    </div>
  );
}

/* ─── Explore card (level 2) — clean adventure style ─────────────── */
const EXPLORE_SPARKS = [
  { ch: '🔵', l: '7%',  t: '15%', delay: '0s'   },
  { ch: '💧', l: '85%', t: '12%', delay: '0.5s' },
  { ch: '🔵', l: '6%',  t: '72%', delay: '0.9s' },
  { ch: '💧', l: '87%', t: '68%', delay: '0.3s' },
];

function ExploreCardDetail({ card, onClose }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(2,32,70,0.7)',
        backdropFilter: 'blur(7px)',
        padding: '20px 16px',
        animation: 'fadeIn 0.25s ease',
      }}
      onClick={onClose}
    >
      {/* Subtle floating dots */}
      {EXPLORE_SPARKS.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', left: s.l, top: s.t,
          fontSize: 18, pointerEvents: 'none', opacity: 0.6,
          animation: `exploreSpark 2.8s ease-in-out ${s.delay} infinite`,
        }}>{s.ch}</div>
      ))}

      {/* Gradient border card */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          borderRadius: 26,
          padding: 3,
          background: 'linear-gradient(135deg, #38bdf8 0%, #22d3ee 40%, #6366f1 80%, #38bdf8 100%)',
          backgroundSize: '250% 250%',
          animation: 'exploreCardBorder 4s linear infinite',
          boxShadow: '0 0 28px rgba(56,189,248,0.5), 0 0 60px rgba(99,102,241,0.2)',
          maxWidth: 360, width: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Corner ribbon */}
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 82, height: 82,
          overflow: 'hidden', zIndex: 10,
          pointerEvents: 'none',
          borderRadius: '0 26px 0 0',
        }}>
          <div style={{
            position: 'absolute', top: 20, right: -22,
            background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
            color: '#fff',
            fontSize: 9, fontWeight: 900,
            padding: '4px 30px',
            transform: 'rotate(45deg)',
            whiteSpace: 'nowrap',
            letterSpacing: 1,
            boxShadow: '0 2px 8px rgba(56,189,248,0.5)',
          }}>🔭 สำรวจ</div>
        </div>

        {/* White inner card */}
        <div style={{
          borderRadius: 24,
          background: 'linear-gradient(170deg, #ffffff 0%, #f0f9ff 60%, #e0f2fe 100%)',
          padding: '26px 22px 22px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
          maxHeight: 'calc(85vh - 46px)', overflowY: 'auto',
          position: 'relative',
        }}>
          {/* Subtle shimmer */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 24, zIndex: 0, pointerEvents: 'none',
            background: 'linear-gradient(105deg, transparent 40%, rgba(56,189,248,0.06) 50%, transparent 60%)',
            backgroundSize: '200% 100%',
            animation: 'rareShimmer 4s linear infinite',
          }} />

          {/* Rock + soft aura */}
          <div style={{ position: 'relative', width: 170, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(56,189,248,0.25) 0%, rgba(99,102,241,0.1) 55%, transparent 72%)',
              animation: 'exploreFloat 3s ease-in-out infinite',
            }} />
            <div style={{ animation: 'exploreFloat 3.2s ease-in-out infinite', zIndex: 1 }}>
              <RockPlaceholder rockColor={card.image_placeholder} slug={card.slug} cardLevel={card.card_level} width={150} height={150} />
            </div>
          </div>

          {/* Rock name */}
          <div style={{ textAlign: 'center', zIndex: 1 }}>
            <h3 style={{
              margin: '0 0 4px', fontSize: 22, fontWeight: 900,
              background: 'linear-gradient(135deg, #0369a1, #0ea5e9, #6366f1)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>{card.name_th}</h3>
            <span style={{ fontSize: 13, color: '#64748b', fontStyle: 'italic', letterSpacing: 0.5 }}>
              {card.name_en}
            </span>
          </div>

          {/* Level badge */}
          <div style={{
            zIndex: 1, padding: '6px 20px', borderRadius: 99,
            background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
            color: '#fff', fontSize: 13, fontWeight: 900,
            boxShadow: '0 2px 12px rgba(56,189,248,0.5)',
            letterSpacing: 0.5,
          }}>
            🔭🔭 สำรวจแล้ว 🔭🔭
          </div>

          {/* Stats */}
          <div style={{
            zIndex: 1, width: '100%',
            background: '#f8faff',
            border: '1.5px solid #bae6fd',
            borderRadius: 16, padding: '14px 16px',
          }}>
            <BlueRow emoji="🎨" label="สี"        value={card.color_desc} />
            <BlueRow emoji="🔷" label="ลวดลาย"   value={card.pattern_desc} />
            <BlueRow emoji="🪨" label="เนื้อหิน"  value={card.texture_desc} />
            <BlueRow emoji="💪" label="ความแข็ง" value={card.hardness_desc} last />
          </div>

          {/* Explorer note */}
          <div style={{
            zIndex: 1, width: '100%',
            background: 'linear-gradient(135deg, #e0f2fe, #f0f9ff)',
            border: '1.5px solid #7dd3fc',
            borderRadius: 16, padding: '14px 16px',
          }}>
            <p style={{ margin: '0 0 5px', fontWeight: 800, color: '#0369a1', fontSize: 13 }}>
              🧭 บันทึกนักสำรวจ
            </p>
            <p style={{ margin: 0, color: '#374151', fontSize: 13, lineHeight: 1.55 }}>
              คุณได้สำรวจหินชนิดนี้จนครบทุกด้านแล้ว!<br />
              ลองเล่นเกมที่ 3 เพื่อยกระดับเป็น <strong style={{ color: '#f59e0b' }}>✨ แรร์</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              zIndex: 1, marginTop: 4,
              padding: '10px 34px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
              color: '#fff', fontWeight: 900, fontSize: 16,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: '0 4px 16px rgba(56,189,248,0.45)',
            }}
          >
            🔭 ปิด
          </button>
        </div>
      </div>
    </div>
  );
}

function BlueRow({ emoji, label, value, last }) {
  return (
    <div style={{
      display: 'flex', gap: 8, marginBottom: last ? 0 : 9, fontSize: 14,
      paddingBottom: last ? 0 : 9,
      borderBottom: last ? 'none' : '1px solid #e0f2fe',
    }}>
      <span style={{ flexShrink: 0, minWidth: 100, color: '#0ea5e9', fontWeight: 700 }}>
        {emoji} {label}
      </span>
      <span style={{ fontWeight: 600, color: '#1e293b' }}>{value}</span>
    </div>
  );
}

/* ─── Rare card (level 3) — epic mode ────────────────────────────── */
const SPARKS = [
  { ch: '✨', l: '8%',  t: '12%', delay: '0s'    },
  { ch: '⭐', l: '82%', t: '8%',  delay: '0.4s'  },
  { ch: '💫', l: '5%',  t: '55%', delay: '0.7s'  },
  { ch: '✨', l: '88%', t: '50%', delay: '1.0s'  },
  { ch: '⭐', l: '15%', t: '82%', delay: '1.3s'  },
  { ch: '💫', l: '78%', t: '80%', delay: '0.2s'  },
  { ch: '✨', l: '48%', t: '5%',  delay: '0.9s'  },
  { ch: '⭐', l: '50%', t: '90%', delay: '1.6s'  },
];

function RareCardDetail({ card, onClose }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse at center, #1a0e2e 0%, #0a0515 60%, #000 100%)',
        padding: '20px 16px',
        animation: 'fadeIn 0.25s ease',
      }}
      onClick={onClose}
    >
      {/* Floating sparkles */}
      {SPARKS.map((s, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: s.l, top: s.t,
          fontSize: 22,
          pointerEvents: 'none',
          animation: `rareSpark 2.2s ease-in-out ${s.delay} infinite`,
        }}>{s.ch}</div>
      ))}

      {/* Gradient border wrapper */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          borderRadius: 28,
          padding: 3,
          background: 'linear-gradient(135deg, #ffd700 0%, #ff69b4 33%, #9b59b6 66%, #ffd700 100%)',
          backgroundSize: '300% 300%',
          animation: 'rareCardBorder 3s linear infinite',
          boxShadow: '0 0 40px rgba(255,215,0,0.55), 0 0 80px rgba(180,80,220,0.3)',
          maxWidth: 360,
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Corner ribbon */}
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 86, height: 86,
          overflow: 'hidden',
          zIndex: 10,
          pointerEvents: 'none',
          borderRadius: '0 28px 0 0',
        }}>
          <div style={{
            position: 'absolute',
            top: 21, right: -22,
            background: 'linear-gradient(135deg, #ffd700, #f59e0b)',
            color: '#3b1500',
            fontSize: 9, fontWeight: 900,
            padding: '4px 30px',
            transform: 'rotate(45deg)',
            whiteSpace: 'nowrap',
            letterSpacing: 1,
            boxShadow: '0 2px 8px rgba(255,215,0,0.6)',
          }}>★ แรร์ ★</div>
        </div>

        {/* Dark inner card */}
        <div style={{
          borderRadius: 26,
          background: 'linear-gradient(160deg, #12082a 0%, #1c1040 45%, #0e1b36 75%, #1a0e28 100%)',
          padding: '26px 22px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          maxHeight: 'calc(85vh - 46px)',
          overflowY: 'auto',
          position: 'relative',
        }}>
          {/* Shimmer sweep */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 26, zIndex: 0, pointerEvents: 'none',
            background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.05) 50%, transparent 65%)',
            backgroundSize: '200% 100%',
            animation: 'rareShimmer 3.5s linear infinite',
          }} />

          {/* Rock + aura */}
          <div style={{ position: 'relative', width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,215,0,0.38) 0%, rgba(200,80,220,0.18) 50%, transparent 72%)',
              animation: 'rareGlow 2.4s ease-in-out infinite',
            }} />
            <div style={{ animation: 'rareFloat 3.2s ease-in-out infinite', zIndex: 1 }}>
              <RockPlaceholder rockColor={card.image_placeholder} slug={card.slug} cardLevel={card.card_level} width={160} height={160} />
            </div>
          </div>

          {/* Rock name */}
          <div style={{ textAlign: 'center', zIndex: 1 }}>
            <h3 style={{
              margin: '0 0 4px', fontSize: 22, fontWeight: 900,
              background: 'linear-gradient(135deg, #ffd700, #ffa040, #ff69b4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>{card.name_th}</h3>
            <span style={{ fontSize: 13, color: '#c4a8f5', fontStyle: 'italic', letterSpacing: 0.5 }}>
              {card.name_en}
            </span>
          </div>

          {/* Level badge */}
          <div style={{
            zIndex: 1, padding: '6px 22px', borderRadius: 99,
            background: 'linear-gradient(135deg, #ffd700, #f59e0b)',
            color: '#2a0e00', fontSize: 13, fontWeight: 900,
            boxShadow: '0 2px 14px rgba(255,215,0,0.55)',
            letterSpacing: 0.5,
          }}>
            ⭐⭐⭐ แรร์ ⭐⭐⭐
          </div>

          {/* Stats */}
          <div style={{
            zIndex: 1, width: '100%',
            background: 'rgba(255,255,255,0.045)',
            border: '1px solid rgba(255,215,0,0.22)',
            borderRadius: 16, padding: '14px 16px',
          }}>
            <DarkRow emoji="🎨" label="สี"         value={card.color_desc} />
            <DarkRow emoji="🔷" label="ลวดลาย"    value={card.pattern_desc} />
            <DarkRow emoji="🪨" label="เนื้อหิน"   value={card.texture_desc} />
            <DarkRow emoji="💪" label="ความแข็ง"  value={card.hardness_desc} />
            <DarkRow emoji="🛠" label="ประโยชน์"  value={card.uses_desc} last />
          </div>

          {/* Fun fact */}
          {card.fun_fact && (
            <div style={{
              zIndex: 1, width: '100%',
              background: 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(180,80,220,0.09))',
              border: '1.5px solid rgba(255,215,0,0.4)',
              borderRadius: 16, padding: '14px 16px',
            }}>
              <p style={{ margin: '0 0 7px', fontWeight: 800, color: '#ffd700', fontSize: 14 }}>
                🔮 ความลับที่ถูกเปิดเผย
              </p>
              <p style={{ margin: 0, color: '#e2e8f0', fontSize: 14, lineHeight: 1.55 }}>{card.fun_fact}</p>
              {card.source_thailand && (
                <p style={{ margin: '8px 0 0', fontSize: 13, color: '#b39ef5' }}>📍 {card.source_thailand}</p>
              )}
            </div>
          )}

          <button
            onClick={onClose}
            style={{
              zIndex: 1, marginTop: 4,
              padding: '10px 34px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, #ffd700, #f59e0b)',
              color: '#2a0e00', fontWeight: 900, fontSize: 16,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: '0 4px 18px rgba(255,215,0,0.45)',
            }}
          >
            ✨ ปิด
          </button>
        </div>
      </div>
    </div>
  );
}

function DarkRow({ emoji, label, value, last }) {
  return (
    <div style={{
      display: 'flex', gap: 8, marginBottom: last ? 0 : 9, fontSize: 14,
      paddingBottom: last ? 0 : 9,
      borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.07)',
    }}>
      <span style={{ flexShrink: 0, minWidth: 100, color: '#fbbf24', fontWeight: 700 }}>
        {emoji} {label}
      </span>
      <span style={{ fontWeight: 600, color: '#f1f5f9' }}>{value}</span>
    </div>
  );
}
