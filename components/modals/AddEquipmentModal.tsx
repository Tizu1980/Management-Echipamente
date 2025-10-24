import React, { useState } from 'react';
import Modal from '../Modal';
import Button from '../Button';

interface AddEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (serial: string, name: string, code: string, dotare: string) => Promise<string | void>;
  isSaving: boolean;
}

const AddEquipmentModal: React.FC<AddEquipmentModalProps> = ({ isOpen, onClose, onAdd, isSaving }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [serial, setSerial] = useState('');
  const [dotare, setDotare] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name || !code || !serial) {
      setError('Toate campurile sunt obligatorii.');
      return;
    }
    setError('');
    
    // Parent now handles saving state and closing the modal
    const result = await onAdd(serial, name, code, dotare);

    if (result) {
      setError(result);
    }
  };

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Adauga Echipament Nou">
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text-secondary">Nume Echipament</label>
          <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-text-secondary">Cod</label>
          <input type="text" id="code" value={code} onChange={e => setCode(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="serial" className="block text-sm font-medium text-text-secondary">Numar Serie</label>
          <input type="text" id="serial" value={serial} onChange={e => setSerial(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
         <div>
          <label htmlFor="dotare" className="block text-sm font-medium text-text-secondary">Dotare (optional)</label>
          <input type="text" id="dotare" value={dotare} onChange={e => setDotare(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        {error && <p className="text-sm text-accent-danger">{error}</p>}
        <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" variant="secondary" onClick={handleClose} disabled={isSaving}>Anuleaza</Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Se salveaza...' : 'Salveaza'}
            </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddEquipmentModal;