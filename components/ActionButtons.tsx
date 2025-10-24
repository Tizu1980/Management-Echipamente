


import React, { useRef } from 'react';
import { EquipmentWithSerial, ModalType } from '../types';
import { PlusIcon, ArrowUpOnSquareIcon, ArrowDownOnSquareIcon, BellAlertIcon, TrashIcon, ChartPieIcon } from './Icons';
import { handleExcelExport } from '../utils/excelUtils';
import Button from './Button';

interface ActionButtonsProps {
  onOpenModal: (modalType: ModalType) => void;
  equipment: EquipmentWithSerial[];
  onFileSelected: (file: File) => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ onOpenModal, equipment, onFileSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    // Reset file input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-wrap gap-2 justify-center md:justify-end w-full md:w-auto">
      <Button
        onClick={() => onOpenModal(ModalType.ADD_EQUIPMENT)}
        variant="primary"
        className="flex-grow md:flex-grow-0"
      >
        <PlusIcon className="h-5 w-5 mr-2" />
        Adauga Echipament
      </Button>

      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="secondary"
        className="flex-grow md:flex-grow-0"
      >
        <ArrowUpOnSquareIcon className="h-5 w-5 mr-2" />
        Importa
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileChange}
        accept=".xlsx, .xls"
        className="hidden"
      />

      <Button
        onClick={() => handleExcelExport(equipment)}
        variant="secondary"
        className="flex-grow md:flex-grow-0"
      >
        <ArrowDownOnSquareIcon className="h-5 w-5 mr-2" />
        Exporta Raport
      </Button>

      <Button
        onClick={() => onOpenModal(ModalType.PROFITABILITY_REPORT)}
        variant="secondary"
        className="flex-grow md:flex-grow-0"
      >
        <ChartPieIcon className="h-5 w-5 mr-2" />
        Raport Profit
      </Button>
      
      <Button
        onClick={() => onOpenModal(ModalType.OVERDUE_ALERT)}
        variant="warning"
        className="flex-grow md:flex-grow-0"
      >
        <BellAlertIcon className="h-5 w-5 mr-2" />
        Verifica Intarziate
      </Button>

      <Button
        onClick={() => onOpenModal(ModalType.CONFIRM_DELETE_ALL)}
        variant="danger"
        className="flex-grow md:flex-grow-0"
      >
        <TrashIcon className="h-5 w-5 mr-2" />
        Sterge Tot
      </Button>
    </div>
  );
};

export default ActionButtons;