import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { checkStudent } from '../services/studentService';
import { useApp } from '../context/AppContext';
import Modal from '../components/common/Modal';

export default function LoginPage() {
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmData, setConfirmData] = useState(null);
  const { signIn, refreshProgress } = useApp();
  const navigate = useNavigate();

  async function handleCheck() {
    if (!studentId.trim()) { setError('กรุณากรอกรหัสนักเรียน'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await checkStudent(studentId.trim());
      if (!res.data.exists) setError('ไม่พบรหัสนักเรียน กรุณาสมัครใหม่');
      else setConfirmData(res.data.student);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    signIn(confirmData);
    await refreshProgress(confirmData.id);
    navigate('/');
  }

  return (
    <div className="rq-screen rq-page" style={{
      background: 'linear-gradient(160deg, #fff0f7 0%, #fce7f3 60%, #f9a8d4 100%)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 24,
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 80, lineHeight: 1, marginBottom: 8 }}>🪨</div>
        <h1 style={{ margin: '0 0 4px', color: '#be185d', fontSize: 36, letterSpacing: 1 }}>RockQuest</h1>
        <p style={{ margin: 0, color: '#f472b6', fontWeight: 700, fontSize: 18 }}>นักสำรวจหินน้อย</p>
      </div>

      {/* Card */}
      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: '32px 36px',
        width: 360,
        boxShadow: '0 16px 48px rgba(219,39,119,0.18)',
        border: '1.5px solid #fbcfe8',
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#1f2937', fontWeight: 800 }}>
          เข้าสู่ระบบ
        </h2>

        <label style={{ fontWeight: 700, display: 'block', marginBottom: 8, color: '#374151' }}>
          รหัสนักเรียน
        </label>
        <input
          className="rq-input"
          type="text"
          value={studentId}
          onChange={e => { setStudentId(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleCheck()}
          placeholder="กรอกรหัสนักเรียน"
          autoFocus
          style={{ marginBottom: 8 }}
        />

        {error && (
          <p style={{ color: '#e11d48', fontWeight: 700, margin: '4px 0 10px', fontSize: 15 }}>
            ⚠️ {error}
          </p>
        )}

        <button
          className="btn-rq btn-primary-rq"
          style={{ width: '100%', marginTop: 10, fontSize: 18 }}
          onClick={handleCheck}
          disabled={loading}
        >
          {loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, color: '#9ca3af', fontSize: 15 }}>
          ยังไม่มีบัญชี?{' '}
          <Link to="/register" style={{ color: '#ec4899', fontWeight: 800, textDecoration: 'none' }}>
            สมัครใหม่
          </Link>
        </p>
      </div>

      {/* School branding */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'rgba(255,255,255,0.6)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(251,207,232,0.7)',
        borderRadius: 16, padding: '10px 20px',
      }}>
        <img
          src="/assets/school/logo.png"
          alt="โลโก้โรงเรียน"
          style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
        />
        <p style={{ margin: 0, color: '#9d174d', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
          โรงเรียนอนุบาลเทศบาลเมืองหนองปรือ
        </p>
      </div>

      {/* Confirm Modal */}
      {confirmData && (
        <Modal onClose={() => setConfirmData(null)}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 60, marginBottom: 8 }}>🪨</div>
            <h3 style={{ color: '#be185d', marginTop: 0 }}>พบบัญชีของคุณ!</h3>
            <p style={{ fontSize: 19, margin: '10px 0 4px' }}>ชื่อ: <strong>{confirmData.name}</strong></p>
            <p style={{ color: '#9ca3af', marginBottom: 20 }}>รหัส: {confirmData.student_id}</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn-rq btn-success-rq" onClick={handleConfirm}>ใช่ เข้าเลย!</button>
              <button className="btn-rq btn-secondary-rq" onClick={() => setConfirmData(null)}>ไม่ใช่</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
