import { X } from "lucide-react";

const Modal = ({ title, description, onClose, children, wide = false }) => (
  <div
    className="modal-backdrop"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <section
      className={`modal-card${wide ? " modal-card-wide" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className="modal-heading">
        <div>
          <span className="eyebrow">TASKORA WORKSPACE</span>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={19} />
        </button>
      </header>
      {children}
    </section>
  </div>
);

export default Modal;
