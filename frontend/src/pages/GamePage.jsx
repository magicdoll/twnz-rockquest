import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getRockBySlug } from '../services/rockService';
import { saveProgress } from '../services/progressService';
import Navbar from '../components/common/Navbar';
import LoadingScreen from '../components/common/LoadingScreen';
import Modal from '../components/common/Modal';
import ResultPage from './ResultPage';
import Game1Explorer from '../components/games/Game1Explorer';
import Game2Memory   from '../components/games/Game2Memory';
import Game3Test     from '../components/games/Game3Test';

const GAME_NAMES = { 1: 'สำรวจหิน', 2: 'จำลักษณะ', 3: 'ทดสอบและใช้งาน' };

export default function GamePage() {
  const { slug, gameNumber } = useParams();
  const gameNum = parseInt(gameNumber, 10);
  const { student, refreshProgress } = useApp();
  const navigate = useNavigate();

  const [rock, setRock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);         // { stars, score, total, cardUpgrade }
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [gameKey, setGameKey] = useState(0);           // reset game

  useEffect(() => {
    if (!student) { navigate('/login'); return; }
    getRockBySlug(slug)
      .then((res) => setRock(res.data.rock))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleComplete(gameResult) {
    const { stars, score, total } = gameResult;
    try {
      const res = await saveProgress({ studentId: student.id, rockSlug: slug, gameNumber: gameNum, stars, score });
      await refreshProgress(student.id);
      setResult({ stars, score, total, cardUpgrade: res.data.cardUpgrade });
    } catch (err) {
      console.error(err);
      setResult({ stars, score, total, cardUpgrade: null });
    }
  }

  function handlePlayAgain() {
    setResult(null);
    setGameKey((k) => k + 1);
  }

  function handleBack() {
    navigate(-1);
  }

  function renderGame() {
    if (gameNum === 1) return <Game1Explorer key={gameKey} rock={rock} onComplete={handleComplete} />;
    if (gameNum === 2) return <Game2Memory   key={gameKey} rock={rock} onComplete={handleComplete} />;
    if (gameNum === 3) return <Game3Test     key={gameKey} rock={rock} onComplete={handleComplete} />;
    return null;
  }

  if (loading) return <div className="rq-screen"><LoadingScreen /></div>;
  if (!rock) return <div className="rq-screen"><div className="rq-loading">ไม่พบข้อมูลหิน</div></div>;

  return (
    <div className="rq-screen">
      <Navbar
        title={`${rock.name_th} — ${GAME_NAMES[gameNum] || 'เกม'}`}
        showPocket={false}
        showBack
        onBack={() => setShowExitConfirm(true)}
      />

      <div className="game-screen">
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          {renderGame()}
        </div>
      </div>

      {/* Exit confirm */}
      {showExitConfirm && (
        <Modal onClose={() => setShowExitConfirm(false)} title="ออกจากเกม?">
          <p style={{ textAlign: 'center', fontSize: 18, color: '#374151' }}>
            แน่ใจหรือ? ความก้าวหน้าในรอบนี้จะหายไป
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-rq btn-danger-rq" onClick={handleBack}>ออกเลย</button>
            <button className="btn-rq btn-secondary-rq" onClick={() => setShowExitConfirm(false)}>เล่นต่อ</button>
          </div>
        </Modal>
      )}

      {/* Result */}
      {result && (
        <ResultPage
          stars={result.stars}
          score={result.score}
          total={result.total}
          cardUpgrade={result.cardUpgrade}
          onPlayAgain={handlePlayAgain}
          onBack={handleBack}
        />
      )}
    </div>
  );
}
