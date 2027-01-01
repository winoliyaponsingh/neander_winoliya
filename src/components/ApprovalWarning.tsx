import { useEffect, useRef } from 'react';
import { Icon } from './ui';

export function ApprovalWarning({ count, onCancel, onProceed, returnFocus }: {
  count: number;
  onCancel: () => void;
  onProceed: () => void;
  returnFocus: HTMLButtonElement | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); returnFocus?.focus({ preventScroll: true }); };
  }, [returnFocus]);

  return <dialog ref={dialog} className="approval-warning" aria-labelledby="approval-warning-title"
    aria-describedby="approval-warning-description" onCancel={(event) => { event.preventDefault(); onCancel(); }}>
    <span className="approval-warning-icon"><Icon name="warning" /></span>
    <h2 id="approval-warning-title">Approve with unresolved changes?</h2>
    <p id="approval-warning-description">This release has {count} unresolved required {count === 1 ? 'change' : 'changes'}.
      {' '}You can return to the feedback or approve anyway. Feedback will remain open.</p>
    <div className="approval-warning-actions">
      <button type="button" className="button secondary-button" autoFocus onClick={onCancel}>Keep reviewing</button>
      <button type="button" className="button primary-button" onClick={onProceed}>Approve anyway</button>
    </div>
  </dialog>;
}
