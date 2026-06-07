export default function StarRating({ stars, max = 3, size = 22 }) {
  return (
    <div className="star-row">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={`star ${i < stars ? 'filled' : 'empty'}`} style={{ fontSize: size }}>
          ★
        </span>
      ))}
    </div>
  );
}
