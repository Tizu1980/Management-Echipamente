import React from 'react';
import Modal from '../Modal';
// Fix: Import the `Equipment` type to correctly type the duplicate items.
import { Equipment, EquipmentDatabase } from '../../types';
import Button from '../Button';
import { ExclamationTriangleIcon } from '../Icons';

interface ConfirmImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (overwrite: boolean) => void;
  duplicates: EquipmentDatabase;
}

const ConfirmImportModal: React.FC<ConfirmImportModalProps> = ({ isOpen, onClose, onConfirm, duplicates }) => {
  const duplicateList = Object.entries(duplicates);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirmare Import" size="lg">
      <div className="space-y-4">
        <div className="flex items-center text-accent-warning">
          <ExclamationTriangleIcon className="h-8 w-8 mr-3"/>
          <p className="text-lg font-semibold">
            S-au gasit {duplicateList.length} articole duplicat.
          </p>
        </div>
        <p className="text-text-secondary">Aceste articole exista deja in baza de date. Cum doresti sa continui?</p>

        <div className="max-h-60 overflow-y-auto bg-surface-main p-3 rounded-md space-y-2 border border-slate-600">
          <h4 className="font-bold text-text-primary">Articole Duplicat:</h4>
          {/* Fix: Explicitly type `item` as `Equipment` to resolve the error where properties `name` and `code` were not found on type `unknown`. */}
          {duplicateList.map(([serial, item]: [string, Equipment]) => (
            <div key={serial} className="p-2 border-b border-slate-700 last:border-b-0">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-text-muted">Serie: {serial}, Cod: {item.code}</p>
            </div>
          ))}
        </div>
      </div>
       <div className="flex justify-end pt-6 space-x-2">
            <Button variant="secondary" onClick={onClose}>Anuleaza</Button>
            <Button variant="secondary" onClick={() => onConfirm(false)}>Importa doar Articolele Noi</Button>
            <Button variant="danger" onClick={() => onConfirm(true)}>Suprascrie Duplicat</Button>
        </div>
    </Modal>
  );
};

export default ConfirmImportModal;
