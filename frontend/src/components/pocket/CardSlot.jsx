import RockPlaceholder from '../rock/RockPlaceholder';
import { cardLevelLabel, cardLevelBadgeClass } from '../../utils/helpers';

export default function CardSlot({ card, onClick }) {
  const level = card.card_level;
  const isMystery = card.slug === 'mystery';
  const isEmpty = level === 0;
  const isLocked = isMystery && isEmpty;

  return (
    <div
      className={`card-slot ${isLocked ? 'locked' : ''} ${level === 4 ? 'level-4' : ''} ${level === 3 ? 'level-3' : ''} ${level === 2 ? 'level-2' : ''}`}
      onClick={() => !isLocked && !isEmpty && onClick(card)}
      style={{ opacity: isEmpty && !isLocked ? 0.5 : 1 }}
    >
      {isLocked ? (
        <>
          <div style={{ fontSize: 32 }}>🔒</div>
          <div style={{ fontWeight: 700, color: '#9ca3af' }}>???</div>
          <div style={{ fontSize: 13, color: '#d1d5db' }}>ล็อก</div>
        </>
      ) : (
        <>
          <div style={{ position: 'relative' }}>
            <RockPlaceholder
              rockColor={card.image_placeholder}
              slug={card.slug}
              cardLevel={level}
              width={72}
              height={72}
            />
            {level === 4 && (
              <div style={{
                position: 'absolute', top: -8, right: -8,
                width: 26, height: 26, borderRadius: '50%',
                background: 'linear-gradient(135deg,#c084fc,#9333ea)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13,
                boxShadow: '0 0 12px rgba(147,51,234,0.9), 0 0 24px rgba(168,85,247,0.5)',
                animation: 'mysteryStarTwinkle 1.8s ease-in-out infinite',
              }}>🔮</div>
            )}
            {level === 3 && (
              <div style={{
                position: 'absolute', top: -6, right: -6,
                width: 22, height: 22, borderRadius: '50%',
                background: 'linear-gradient(135deg,#ffd700,#f59e0b)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12,
                boxShadow: '0 0 8px rgba(255,215,0,0.8)',
                animation: 'rareSpark 2s ease-in-out infinite',
              }}>⭐</div>
            )}
            {level === 2 && (
              <div style={{
                position: 'absolute', top: -6, right: -6,
                width: 22, height: 22, borderRadius: '50%',
                background: 'linear-gradient(135deg,#38bdf8,#0ea5e9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11,
                boxShadow: '0 0 8px rgba(56,189,248,0.7)',
                animation: 'exploreSpark 2.2s ease-in-out infinite',
              }}>🔭</div>
            )}
          </div>
          <div style={{
            fontWeight: 700, fontSize: 14,
            color: level === 4 ? '#e9d5ff' : level === 3 ? '#92400e' : level === 2 ? '#0369a1' : undefined,
          }}>{card.name_th}</div>
          {level > 0 ? (
            <span className={`card-level-badge ${cardLevelBadgeClass(level)}`}
              style={level === 4 ? {
                background: 'linear-gradient(135deg,#9333ea,#c084fc,#ec4899)',
                color: '#fff',
                boxShadow: '0 1px 10px rgba(147,51,234,0.7)',
                letterSpacing: 0.5,
              } : level === 3 ? {
                background: 'linear-gradient(135deg,#ffd700,#f59e0b)',
                color: '#2a0e00',
                boxShadow: '0 1px 6px rgba(255,215,0,0.5)',
              } : level === 2 ? {
                background: 'linear-gradient(135deg,#38bdf8,#0ea5e9)',
                color: '#fff',
                boxShadow: '0 1px 6px rgba(56,189,248,0.45)',
              } : undefined}
            >
              {cardLevelLabel(level)}
            </span>
          ) : (
            <span style={{ fontSize: 12, color: '#9ca3af' }}>ว่าง</span>
          )}
        </>
      )}
    </div>
  );
}
