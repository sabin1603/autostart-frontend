import Modal from './Modal';

export default function ConfirmDialog({ title, message, busy, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="dialog-copy">{message}</p>
      <div className="form-actions">
        <button className="secondary" type="button" onClick={onCancel} disabled={busy}>Renunta</button>
        <button className="danger" type="button" onClick={onConfirm} disabled={busy}>Sterge</button>
      </div>
    </Modal>
  );
}
