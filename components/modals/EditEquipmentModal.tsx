import React, { useState } from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial } from '../../types';
import Button from '../Button';

interface EditEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: EquipmentWithSerial;
  onEdit: (serial: string, data: { name: string, code: string, dotare: string }) => Promise<void>;
  isSaving: boolean;
}

const EditEquipmentModal: React.FC<EditEquipmentModalProps> = ({ isOpen, onClose, equipment, onEdit, isSaving }) => {
  const [name, setName] = useState(equipment.name);
  const [code, setCode] = useState(equipment.code);
  const [dotare, setDotare] = useState(equipment.dotare || '');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name || !code) {
      setError('Toate campurile sunt obligatorii.');
      return;
    }
    setError('');
    
    // Parent now handles saving state and closing the modal
    await onEdit(equipment.serial, { name, code, dotare });
  };

  const handleClose = () => {
    if(isSaving) return;
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={`Editeaza: ${equipment.name}`}>
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary">Numar Serie</label>
          <p className="mt-1 text-text-primary p-2 bg-slate-700 rounded-md">{equipment.serial}</p>
        </div>
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-text-secondary">Nume Echipament</label>
          <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-text-secondary">Cod</label>
          <input type="text" id="code" value={code} onChange={e => setCode(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="dotare" className="block text-sm font-medium text-text-secondary">Dotare (optional)</label>
          <input type="text" id="dotare" value={dotare} onChange={e => setDotare(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        {error && <p className="text-sm text-accent-danger">{error}</p>}
        <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" variant="secondary" onClick={handleClose} disabled={isSaving}>Anuleaza</Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Se salveaza...' : 'Salveaza Modificari'}
            </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditEquipmentModal;