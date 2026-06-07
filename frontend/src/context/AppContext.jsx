import { createContext, useContext, useState, useCallback } from 'react';
import { getStudentProgress, getStudentCards } from '../services/progressService';

function calcCardLevel(prog) {
  const g1 = prog.game1Stars || 0;
  const g2 = prog.game2Stars || 0;
  const g3 = prog.game3Stars || 0;
  const total = g1 + g2 + g3;
  const hasMax = (g1 === 3 || g2 === 3 || g3 === 3);
  if (total >= 9)               return 3;
  if (total >= 6 && hasMax)     return 2;
  if (total >= 1)               return 1;
  return 0;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [student, setStudent] = useState(() => {
    try {
      const saved = localStorage.getItem('rq_student');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [rockProgress, setRockProgress] = useState({});
  const [cards, setCards] = useState([]);

  const signIn = useCallback((studentData) => {
    setStudent(studentData);
    localStorage.setItem('rq_student', JSON.stringify(studentData));
  }, []);

  const signOut = useCallback(() => {
    setStudent(null);
    setRockProgress({});
    setCards([]);
    localStorage.removeItem('rq_student');
  }, []);

  const refreshProgress = useCallback(async (studentId) => {
    try {
      const [progressRes, cardsRes] = await Promise.all([
        getStudentProgress(studentId),
        getStudentCards(studentId),
      ]);
      const progress = progressRes.data.progress || {};
      // Recalculate card level from progress (source of truth) to avoid stale DB values
      const correctedCards = (cardsRes.data.cards || []).map(card => {
        if (card.slug === 'mystery') return card;
        const prog = progress[card.slug] || {};
        return { ...card, card_level: calcCardLevel(prog) };
      });
      setRockProgress(progress);
      setCards(correctedCards);
    } catch (err) {
      console.error('refreshProgress error:', err.message);
    }
  }, []);

  return (
    <AppContext.Provider value={{ student, rockProgress, cards, signIn, signOut, refreshProgress }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
