import Modal from '../components/common/Modal';
import { cardLevelLabel } from '../utils/helpers';

const MSG = { 3: 'เยี่ยมมาก! 🎉', 2: 'ดีมาก! 👍', 1: 'พยายามต่อไปนะ! 💪', 0: 'ลองใหม่ได้เลย! 🤔' };

export default function ResultPage({ stars, score, total, cardUpgrade, onPlayAgain, onBack }) {
  return (
    <Modal>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 4px', color: '#be185d' }}>จบแล้ว!</h2>
        <p style={{ color: '#f472b6', fontWeight: 700, fontSize: 19, margin: '0 0 16px' }}>
          {MSG[stars] || ''}
        </p>

        {/* Stars */}
        <div className="result-stars">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} className="result-star"
              style={{ color: i < stars ? '#f59e0b' : '#fce7f3', animationDelay: `${i * 0.15}s` }}>
              ★
            </span>
          ))}
        </div>

        <p style={{ fontSize: 18, color: '#374151', margin: '8px 0 20px' }}>
          ตอบถูก <strong>{score}</strong> / {total} ข้อ
        </p>

        {cardUpgrade?.upgraded && (
          <div style={{
            background: 'linear-gradient(135deg,#fef3c7,#fde68a)',
            border: '2px solid gold',
            borderRadius: 14, padding: '12px 20px',
            marginBottom: 20, fontWeight: 700, fontSize: 16, color: '#92400e',
          }}>
            🎴 การ์ดอัพเกรด! {cardLevelLabel(cardUpgrade.oldLevel)} → {cardLevelLabel(cardUpgrade.newLevel)}
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn-rq btn-secondary-rq" onClick={onPlayAgain}>เล่นอีกครั้ง</button>
          <button className="btn-rq btn-primary-rq"   onClick={onBack}>กลับหน้าหิน</button>
        </div>
      </div>
    </Modal>
  );
}
