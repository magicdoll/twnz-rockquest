import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import PocketModal from '../pocket/PocketModal';

export default function Navbar({ title, showPocket = true, showBack = false, onBack }) {
  const { student, signOut } = useApp();
  const navigate = useNavigate();
  const [pocketOpen, setPocketOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    function onFsChange() { setIsFullscreen(!!document.fullscreenElement); }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function handleBack() {
    if (onBack) onBack();
    else navigate(-1);
  }

  function handleLogout() {
    signOut();
    navigate('/login');
  }

  return (
    <>
      <nav className="rq-navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {showBack && (
            <button className="btn-rq btn-outline-rq" style={{ padding: '7px 14px', minHeight: 36, fontSize: 15 }} onClick={handleBack}>
              ← กลับ
            </button>
          )}
          <span className="brand">🪨 {title || 'RockQuest'}</span>
        </div>
        <div className="nav-right">
          {student && (
            <span style={{ fontSize: 15, fontWeight: 600, opacity: 0.9 }}>
              👤 {student.name}
            </span>
          )}
          {showPocket && (
            <button className="btn-rq btn-outline-rq" style={{ padding: '7px 14px', minHeight: 36, fontSize: 15 }} onClick={() => setPocketOpen(true)}>
              🎒 กระเป๋าหิน
            </button>
          )}
          <button
            className="btn-rq btn-outline-rq"
            style={{ padding: '7px 14px', minHeight: 36, fontSize: 14 }}
            onClick={toggleFullscreen}
            title={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'เต็มจอ'}
          >
            {isFullscreen ? '⊡ ย่อ' : '⛶ เต็มจอ'}
          </button>
          {student && (
            <button className="btn-rq btn-outline-rq" style={{ padding: '7px 14px', minHeight: 36, fontSize: 14 }} onClick={handleLogout}>
              ออก
            </button>
          )}
        </div>
      </nav>
      {pocketOpen && <PocketModal onClose={() => setPocketOpen(false)} />}
    </>
  );
}
