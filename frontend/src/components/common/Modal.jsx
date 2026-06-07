export default function Modal({ children, onClose, title }) {
  return (
    <div className="rq-modal-overlay" onClick={onClose}>
      <div className="rq-modal" onClick={(e) => e.stopPropagation()}>
        {title && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>{title}</h3>
            {onClose && (
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: '#6b7280' }}
              >
                ✕
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
