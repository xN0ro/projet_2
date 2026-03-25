import Modal from "./Modal";

export default function RelationPicker({
  open,
  title,
  items = [],
  selectedIds = [],
  onToggle,
  onSave,
  onClose,
  saving = false
}) {
  return (
    <Modal open={open} title={title} onClose={onClose} width="700px">
      <div className="checkbox-list">
        {items.map((item) => (
          <label key={item.id} className="checkbox-item">
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id)}
              onChange={() => onToggle(item.id)}
            />
            <span>{item.nom || item.titre || `${item.prenom || ""} ${item.nom || ""}`.trim() || item.id}</span>
          </label>
        ))}
      </div>

      <div className="modal-actions">
        <button className="btn btn-outline" type="button" onClick={onClose}>
          Annuler
        </button>
        <button className="btn" type="button" disabled={saving} onClick={onSave}>
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </Modal>
  );
}
