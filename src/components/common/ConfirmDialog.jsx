import { useState } from 'react';
import Modal from './Modal';
import Button from './Button';

// const [confirm, dialog] = useConfirm();   if (await confirm('Delete?')) {...}   and render {dialog} once in the component
export function useConfirm() {
  const [st, setSt] = useState(null);
  const confirm = (message, { danger = true, yes = 'Yes', no = 'Cancel' } = {}) => new Promise((resolve) => setSt({ message, danger, yes, no, resolve }));
  const close = (v) => { st.resolve(v); setSt(null); };
  const dialog = st && (
    <Modal onClose={() => close(false)}>
      <p style={{ marginTop: 8, fontWeight: 600 }}>{st.message}</p>
      <div className="form-actions"><Button variant="ghost" onClick={() => close(false)}>{st.no}</Button>
        <Button variant={st.danger ? 'danger' : 'primary'} onClick={() => close(true)}>{st.yes}</Button></div>
    </Modal>
  );
  return [confirm, dialog];
}
