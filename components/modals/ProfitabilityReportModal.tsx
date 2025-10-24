import React, { useState } from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial, HistoryType } from '../../types';
import Button from '../Button';
import { CalendarDaysIcon, BanknotesIcon } from '../Icons';

interface ProfitabilityReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: EquipmentWithSerial[];
}

const ProfitabilityReportModal: React.FC<ProfitabilityReportModalProps> = ({ isOpen, onClose, equipment }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalProfit, setTotalProfit] = useState<number | null>(null);
  const [error, setError] = useState('');

  const handleCalculateProfit = () => {
    if (!startDate || !endDate) {
      setError('Va rugam selectati atat data de inceput cat si data de sfarsit.');
      setTotalProfit(null);
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // Include the whole end day

    if (start > end) {
      setError('Data de inceput nu poate fi dupa data de sfarsit.');
      setTotalProfit(null);
      return;
    }

    setError('');

    let calculatedProfit = 0;
    equipment.forEach(item => {
      item.history.forEach(entry => {
        if (entry.type === HistoryType.RENTAL && entry.rentalValue) {
          const rentalDate = new Date(entry.date);
          if (rentalDate >= start && rentalDate <= end) {
            calculatedProfit += entry.rentalValue;
          }
        }
      });
    });

    setTotalProfit(calculatedProfit);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Raport Profitabilitate Totala" size="lg">
      <div className="space-y-4">
        <p className="text-text-secondary">Selectati perioada pentru a calcula profitabilitatea totala din inchirieri.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-text-secondary">Data Inceput</label>
            <div className="relative mt-1 group">
              <input
                id="start_date"
                type="date"
                placeholder="dd----yyyy"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                required
                className="block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary [color-scheme:dark]"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <CalendarDaysIcon className="h-5 w-5 text-text-muted"/>
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="end_date" className="block text-sm font-medium text-text-secondary">Data Sfarsit</label>
            <div className="relative mt-1 group">
              <input
                id="end_date"
                type="date"
                placeholder="dd----yyyy"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                required
                className="block w-full bg-surface-main border border-slate-600 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary [color-scheme:dark]"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <CalendarDaysIcon className="h-5 w-5 text-text-muted"/>
              </div>
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-center text-accent-danger">{error}</p>}
        
        <div className="flex justify-center pt-2">
            <Button variant="primary" onClick={handleCalculateProfit}>
                Calculeaza Profit
            </Button>
        </div>

        {totalProfit !== null && (
          <div className="mt-6 pt-4 border-t border-slate-600 text-center">
            <h3 className="text-text-secondary">Profitabilitate Totala in Perioada Selectata:</h3>
            <p className="text-3xl font-bold text-accent-success mt-2 flex items-center justify-center">
               <BanknotesIcon className="h-8 w-8 mr-3"/>
               {totalProfit.toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}
            </p>
          </div>
        )}

      </div>
      <div className="flex justify-end pt-6">
        <Button variant="secondary" onClick={onClose}>Inchide</Button>
      </div>
    </Modal>
  );
};

export default ProfitabilityReportModal;