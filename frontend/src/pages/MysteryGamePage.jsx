import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getAllRocks } from '../services/rockService';
import { unlockMysteryCard } from '../services/progressService';
import Navbar from '../components/common/Navbar';
import MysteryGame from '../components/games/MysteryGame';
import ResultPage from './ResultPage';
import LoadingScreen from '../components/common/LoadingScreen';
import Modal from '../components/common/Modal';

export default function MysteryGamePage() {
  const { student, cards, refreshProgress } = useApp();
  const navigate = useNavigate();
  const [rocks,  setRocks]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [gameKey, setGameKey] = useState(0);

  // Check unlock criteria
  const allRare = cards.filter(c => c.slug !== 'mystery').every(c => c.card_level >= 3);

  useEffect(() => {
    if (!student) { navigate('/login'); return; }
    getAllRocks()
      .then(r => setRocks(r.data.rocks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleComplete({ stars, score, total }) {
    if (stars === 3) {
      try {
        await unlockMysteryCard(student.id);
        await refreshProgress(student.id);
        setUnlocked(true);
      } catch (err) {
        // might already be unlocked
      }
    }
    setResult({ stars, score, total });
  }

  function handlePlayAgain() {
    setResult(null);
    setGameKey(k => k + 1);
  }

  if (loading) return <div className="rq-screen"><LoadingScreen /></div>;

  if (!allRare) {
    return (
      <div className="rq-screen">
        <Navbar title="หินลึกลับ 🔮" showBack />
        <div className="rq-loading">
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
          <h2 style={{ color: '#be185d', margin: '0 0 10px' }}>ยังปลดล็อกไม่ได้!</h2>
          <p style={{ color: '#6b7280', fontSize: 16, margin: '0 0 24px', maxWidth: 340, textAlign: 'center' }}>
            ต้องได้การ์ดระดับ แรร์ (🌟) ครบทุกหินทั้ง 5 ชนิดก่อน
          </p>
          <button className="btn-rq btn-primary-rq" onClick={() => navigate('/')}>
            กลับไปสะสมการ์ด
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rq-screen">
      <Navbar
        title="🔮 หินลึกลับ — ทดสอบความเชี่ยวชาญ"
        showPocket={false}
        showBack
        onBack={() => setShowExit(true)}
      />

      <div className="game-screen">
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          <MysteryGame key={gameKey} rocks={rocks} onComplete={handleComplete} />
        </div>
      </div>

      {/* Exit confirm */}
      {showExit && (
        <Modal onClose={() => setShowExit(false)} title="ออกจากเกม?">
          <p style={{ textAlign: 'center', fontSize: 17, color: '#374151' }}>
            แน่ใจหรือ? ความก้าวหน้าในรอบนี้จะหายไป
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-rq btn-danger-rq" onClick={() => navigate('/')}>ออกเลย</button>
            <button className="btn-rq btn-secondary-rq" onClick={() => setShowExit(false)}>เล่นต่อ</button>
          </div>
        </Modal>
      )}

      {/* Result */}
      {result && (
        <>
          <ResultPage
            stars={result.stars}
            score={result.score}
            total={result.total}
            cardUpgrade={unlocked ? { upgraded: true, oldLevel: 0, newLevel: 4 } : null}
            onPlayAgain={handlePlayAgain}
            onBack={() => navigate('/')}
          />
          {unlocked && (
            <div style={{
              position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 200, pointerEvents: 'none',
            }}>
              <div style={{
                fontSize: 80, animation: 'popIn 0.5s cubic-bezier(0.34,1.56,0.64,1)',
                filter: 'drop-shadow(0 0 24px gold)',
              }}>
                🔮
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
