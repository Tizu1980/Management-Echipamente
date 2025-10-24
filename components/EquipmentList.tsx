import React from 'react';
import { EquipmentDatabase, EquipmentWithSerial, ModalType } from '../types';
import EquipmentCard from './EquipmentCard';
import { DatabaseIcon } from './Icons';

interface EquipmentListProps {
  title: string;
  equipment: EquipmentWithSerial[];
  onOpenModal: (modalType: ModalType, equipment: EquipmentWithSerial) => void;
  onReturnEquipment: (serial: string) => void;
}

const EquipmentList: React.FC<EquipmentListProps> = ({ title, equipment, onOpenModal, onReturnEquipment }) => {
  return (
    <div className="bg-surface-card p-4 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-text-secondary border-b border-slate-700 pb-2">{title} ({equipment.length})</h2>
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
        {equipment.length > 0 ? (
          equipment.map(item => (
            <EquipmentCard key={item.serial} equipment={item} onOpenModal={onOpenModal} onReturn={onReturnEquipment} />
          ))
        ) : (
          <div className="text-center py-10 text-text-muted flex flex-col items-center justify-center h-full">
            <DatabaseIcon className="h-16 w-16 mx-auto mb-4" />
            <p>Niciun echipament gasit.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EquipmentList;