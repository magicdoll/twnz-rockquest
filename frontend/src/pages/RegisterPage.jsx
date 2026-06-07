import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/studentService';
import { useApp } from '../context/AppContext';

export default function RegisterPage() {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn } = useApp();
  const navigate = useNavigate();

  async function handleRegister() {
    if (!studentId.trim() || !name.trim()) { setError('กรุณากรอกข้อมูลให้ครบ'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await register(studentId.trim(), name.trim());
      signIn(res.data.student);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rq-screen rq-page" style={{
      background: 'linear-gradient(160deg, #fff0f7 0%, #fce7f3 60%, #f9a8d4 100%)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 24,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 72, lineHeight: 1, marginBottom: 8 }}>🪨</div>
        <h1 style={{ margin: 0, color: '#be185d', fontSize: 32 }}>RockQuest</h1>
      </div>

      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: '32px 36px',
        width: 380,
        boxShadow: '0 16px 48px rgba(219,39,119,0.18)',
        border: '1.5px solid #fbcfe8',
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#1f2937', fontWeight: 800 }}>
          สมัครสมาชิกใหม่
        </h2>

        <label style={{ fontWeight: 700, display: 'block', marginBottom: 8, color: '#374151' }}>รหัสนักเรียน</label>
        <input
          className="rq-input"
          type="text"
          value={studentId}
          onChange={e => { setStudentId(e.target.value); setError(''); }}
          placeholder="เช่น 12345"
          autoFocus
          style={{ marginBottom: 16 }}
        />

        <label style={{ fontWeight: 700, display: 'block', marginBottom: 8, color: '#374151' }}>ชื่อ-นามสกุล</label>
        <input
          className="rq-input"
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleRegister()}
          placeholder="เช่น น้องหิน รักธรรมชาติ"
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
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, color: '#9ca3af', fontSize: 15 }}>
          <Link to="/login" style={{ color: '#ec4899', fontWeight: 800, textDecoration: 'none' }}>
            ← กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
