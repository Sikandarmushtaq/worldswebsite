import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function WorkflowDialog({ title, onClose, children, className = '' }) {
  const dialogRef = useRef(null);
  const close = () => dialogRef.current.close();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={className} aria-label={title} onClose={onClose}>
      {children(<button type="button" className="dashboard-dialog-close" aria-label="Close" onClick={close}><X size={19} /></button>, close)}
    </dialog>
  );
}
