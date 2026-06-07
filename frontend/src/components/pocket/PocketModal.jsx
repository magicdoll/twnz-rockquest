import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../common/Modal';
import CardSlot from './CardSlot';
import CardDetail from './CardDetail';

export default function PocketModal({ onClose }) {
  const { student, cards, refreshProgress } = useApp();
  const [selectedCard, setSelectedCard] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student && cards.length === 0) {
      setLoading(true);
      refreshProgress(student.id).finally(() => setLoading(false));
    }
  }, []);

  const collected = cards.filter((c) => c.card_level > 0).length;

  return (
    <>
      <Modal onClose={onClose} title={`🎒 กระเป๋าหินของ ${student?.name || ''}`}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 24, color: '#6b7280' }}>กำลังโหลด...</div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
              {cards.map((card, i) => (
                <CardSlot key={i} card={card} onClick={setSelectedCard} />
              ))}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 15, color: '#6b7280' }}>
                <span>สะสมได้แล้ว: {collected}/6 การ์ด</span>
                <span>{Math.round((collected / 6) * 100)}%</span>
              </div>
              <div className="rq-progress-bar">
                <div className="rq-progress-fill" style={{ width: `${(collected / 6) * 100}%` }} />
              </div>
            </div>
          </>
        )}
      </Modal>

      {selectedCard && (
        <CardDetail
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </>
  );
}
