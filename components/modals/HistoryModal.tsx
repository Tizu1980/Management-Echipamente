import React from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial, HistoryType } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import Button from '../Button';
import { ArrowUturnLeftIcon, ShoppingCartIcon, ArrowDownOnSquareIcon, BanknotesIcon } from '../Icons';
import { handleHistoryExport } from '../../utils/excelUtils';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: EquipmentWithSerial;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, equipment }) => {

  const totalProfitability = equipment.history
    .filter(h => h.type === HistoryType.RENTAL && h.rentalValue)
    .reduce((sum, h) => sum + (h.rentalValue || 0), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Istoric: ${equipment.name}`} size="lg">
      <div className="max-h-96 overflow-y-auto pr-2">
        {equipment.history.length > 0 ? (
          <ul className="space-y-3">
            {[...equipment.history].reverse().map((entry, index) => (
              <li key={index} className="flex items-start space-x-3 p-3 bg-surface-main rounded-md">
                <div className={`p-2 rounded-full ${entry.type === 'rental' ? 'bg-amber-500/20 text-accent-warning' : 'bg-green-500/20 text-accent-success'}`}>
                   {entry.type === 'rental' ? <ShoppingCartIcon className="h-5 w-5"/> : <ArrowUturnLeftIcon className="h-5 w-5"/>}
                </div>
                <div>
                  <p className="font-semibold">{entry.type === 'rental' ? 'Inchiriat' : 'Returnat'}</p>
                  <div className="text-sm text-text-muted space-y-1">
                    <p>Data: {formatDate(entry.date)}</p>
                    {entry.type === 'rental' && <p>Client: {entry.renter}</p>}
                    {entry.type === 'rental' && <p>Returnare pana la: {formatDate(entry.return_by || '')}</p>}
                    {entry.type === 'rental' && entry.rentalValue && <p>Valoare: <span className="font-semibold">{entry.rentalValue.toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}</span></p>}
                    {entry.type === 'rental' && entry.observations && <p className="italic">Observatii: "{entry.observations}"</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-text-muted py-8">Niciun istoric gasit pentru acest echipament.</p>
        )}
      </div>
       <div className="flex justify-between items-center pt-6">
            <div className="flex gap-2 items-center">
                 <Button 
                    variant="secondary" 
                    onClick={() => handleHistoryExport(equipment)}
                    disabled={equipment.history.length === 0}
                >
                    <ArrowDownOnSquareIcon className="h-5 w-5 mr-2" />
                    Exporta Istoric
                </Button>
                {totalProfitability > 0 && (
                <div className="flex items-center text-accent-success font-semibold text-sm p-2 bg-green-500/10 rounded-md">
                    <BanknotesIcon className="h-5 w-5 mr-2"/>
                    <span>Profitabilitate Totala: {totalProfitability.toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}</span>
                </div>
                )}
            </div>
            <Button variant="primary" onClick={onClose}>Inchide</Button>
        </div>
    </Modal>
  );
};

export default HistoryModal;