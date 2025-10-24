
import React from 'react';
import { EquipmentWithSerial, ModalType, HistoryType } from '../types';
import { CalendarDaysIcon, ClockIcon, UserIcon, PencilIcon, TrashIcon, ArrowUturnLeftIcon, ShoppingCartIcon, TagIcon, HashtagIcon, InformationCircleIcon, CubeTransparentIcon, BanknotesIcon } from './Icons';
import Button from './Button';
import { formatDateDDMMYYYY } from '../utils/dateUtils';

interface EquipmentCardProps {
  equipment: EquipmentWithSerial;
  onOpenModal: (modalType: ModalType, equipment: EquipmentWithSerial) => void;
  onReturn: (serial: string) => void;
}

const EquipmentCard: React.FC<EquipmentCardProps> = ({ equipment, onOpenModal, onReturn }) => {
  const { name, code, serial, status, isOverdue, history, dotare } = equipment;
  const lastHistory = history[history.length - 1];

  const totalProfitability = history
    .filter(h => h.type === HistoryType.RENTAL && h.rentalValue)
    .reduce((sum, h) => sum + (h.rentalValue || 0), 0);

  const cardBorderColor = isOverdue ? 'border-accent-danger' : 'border-slate-700';

  return (
    <div className={`bg-surface-main p-4 rounded-lg border ${cardBorderColor} transition-shadow hover:shadow-xl hover:shadow-brand-primary/20`}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-lg text-brand-secondary">{name}</h3>
          <div className="flex items-center text-sm text-text-muted space-x-4 mt-1">
            <span className="flex items-center"><HashtagIcon className="h-4 w-4 mr-1"/> {serial}</span>
            <span className="flex items-center"><TagIcon className="h-4 w-4 mr-1"/> {code}</span>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Button onClick={() => onOpenModal(ModalType.EDIT_EQUIPMENT, equipment)} size="sm" variant="icon"><PencilIcon className="h-4 w-4"/></Button>
          <Button onClick={() => onOpenModal(ModalType.CONFIRM_DELETE, equipment)} size="sm" variant="icon-danger"><TrashIcon className="h-4 w-4"/></Button>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-slate-700 text-sm space-y-2">
        {dotare && (
          <p className="flex items-center"><CubeTransparentIcon className="h-4 w-4 mr-2 text-text-muted"/> Dotare: <span className="font-semibold ml-1">{dotare}</span></p>
        )}
        
        {status === 'Inchiriat' && lastHistory ? (
          <>
            {lastHistory.rentalValue && (
                <p className="flex items-center">
                    <BanknotesIcon className="h-4 w-4 mr-2 text-text-muted"/> Pret Inchiriere: 
                    <span className="font-semibold ml-1 text-accent-success">{lastHistory.rentalValue.toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}</span>
                </p>
            )}
            <p className="flex items-center"><UserIcon className="h-4 w-4 mr-2 text-text-muted"/> Inchiriat de: <span className="font-semibold ml-1">{lastHistory.renter}</span></p>
            <p className="flex items-center"><ClockIcon className="h-4 w-4 mr-2 text-text-muted"/> Data inchiriere: <span className="font-semibold ml-1">{formatDateDDMMYYYY(lastHistory.date)}</span></p>
            <p className={`flex items-center ${isOverdue ? 'text-accent-danger font-bold' : ''}`}>
              <CalendarDaysIcon className="h-4 w-4 mr-2 text-text-muted"/> Data retur: <span className="font-semibold ml-1">{formatDateDDMMYYYY(lastHistory.return_by)}</span>
            </p>
            {lastHistory.observations && (
              <p className="flex items-start"><InformationCircleIcon className="h-4 w-4 mr-2 mt-0.5 text-text-muted"/> Observatii: <span className="font-semibold ml-1 italic">{lastHistory.observations}</span></p>
            )}
          </>
        ) : (
          <>
            {totalProfitability > 0 && (
              <p className="flex items-center"><BanknotesIcon className="h-4 w-4 mr-2 text-text-muted"/> Profitabilitate Totala: <span className="font-semibold ml-1 text-accent-success">{totalProfitability.toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}</span></p>
            )}
            {!dotare && totalProfitability === 0 && <p className="text-text-muted italic text-xs">Fara dotari sau istoric de profitabilitate.</p>}
          </>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        {status === 'In Stoc' ? (
          <Button onClick={() => onOpenModal(ModalType.RENT_EQUIPMENT, equipment)} variant="success" size="sm" className="w-full">
            <ShoppingCartIcon className="h-4 w-4 mr-2"/> Inchiriaza
          </Button>
        ) : (
           <Button
              onClick={() => onReturn(serial)}
              variant="warning"
              size="sm"
              className="w-full"
            >
              <ArrowUturnLeftIcon className="h-4 w-4 mr-2" /> Returneaza
            </Button>
        )}
        <Button onClick={() => onOpenModal(ModalType.VIEW_HISTORY, equipment)} variant="secondary" size="sm" className="w-full">
          Istoric
        </Button>
      </div>
    </div>
  );
};

export default EquipmentCard;
