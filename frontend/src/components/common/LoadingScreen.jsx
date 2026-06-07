export default function LoadingScreen({ message = 'กำลังโหลด...' }) {
  return (
    <div className="rq-loading">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}
