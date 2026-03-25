export default function AlertBanner({ type = "info", message, onClose }) {
  if (!message) {
    return null;
  }

  return (
    <div className={`alert alert-${type}`}>
      <span>{message}</span>
      {onClose ? (
        <button type="button" className="alert-close" onClick={onClose}>
          ×
        </button>
      ) : null}
    </div>
  );
}
