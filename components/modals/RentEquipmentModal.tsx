import React, { useState } from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial, HistoryType, HistoryEntry } from '../../types';
import { getCurrentDateTime } from '../../utils/dateUtils';
import Button from '../Button';
import { CalendarDaysIcon } from '../Icons';

interface RentEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: EquipmentWithSerial;
  onRent: (serial: string, entry: HistoryEntry) => Promise<void>;
  isSaving: boolean;
}

const RentEquipmentModal: React.FC<RentEquipmentModalProps> = ({ isOpen, onClose, equipment, onRent, isSaving }) => {
  const [renter, setRenter] = useState('');
  const [returnBy, setReturnBy] = useState('');
  const [observations, setObservations] = useState('');
  const [rentalValue, setRentalValue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!renter || !returnBy) {
      setError('Campurile Nume Client si Data Returnare sunt obligatorii.');
      return;
    }
    setError('');

    const newHistory: HistoryEntry = {
        type: HistoryType.RENTAL,
        renter,
        date: getCurrentDateTime(),
        return_by: returnBy,
    };

    if (observations) {
      newHistory.observations = observations;
    }
    if (rentalValue) {
      newHistory.rentalValue = parseFloat(rentalValue);
    }
    
    // Parent now handles saving state and closing the modal
    await onRent(equipment.serial, newHistory);
  };

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  }


  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={`Inchiriaza: ${equipment.name}`}>
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4" noValidate>
        <div>
          <label htmlFor="renter" className="block text-sm font-medium text-text-secondary">Nume Client</label>
          <input type="text" id="renter" value={renter} onChange={e => setRenter(e.target.value)} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="return_by" className="block text-sm font-medium text-text-secondary">Data Returnare</label>
          <div className="relative mt-1 group">
            <input 
              id="return_by"
              type="date"
              placeholder="dd----yyyy"
              value={returnBy} 
              onChange={e => setReturnBy(e.target.value)} 
              required
              className="
                block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 pr-10 
                focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary 
                [color-scheme:dark]
              "
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <CalendarDaysIcon className="h-5 w-5 text-text-muted"/>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="rental_value" className="block text-sm font-medium text-text-secondary">Valoare Inchiriere (RON, optional)</label>
          <input type="number" step="0.01" id="rental_value" value={rentalValue} onChange={e => setRentalValue(e.target.value)} placeholder="ex: 150.50" className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        <div>
          <label htmlFor="observations" className="block text-sm font-medium text-text-secondary">Observatii (optional)</label>
          <textarea id="observations" value={observations} onChange={e => setObservations(e.target.value)} rows={3} className="mt-1 block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary"/>
        </div>
        {error && <p className="text-sm text-accent-danger">{error}</p>}
        <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" variant="secondary" onClick={handleClose} disabled={isSaving}>Anuleaza</Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Se salveaza...' : 'Inchiriaza'}
            </Button>
        </div>
      </form>
    </Modal>
  );
};

export default RentEquipmentModal;