import React, { useState } from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial } from '../../types';
import Button from '../Button';
import { ExclamationTriangleIcon } from '../Icons';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: EquipmentWithSerial;
  onDelete: (serial: string) => Promise<void>;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, equipment, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  
  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete(equipment.serial);
    setIsDeleting(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirmare Stergere">
      <div className="text-center">
        <ExclamationTriangleIcon className="h-12 w-12 text-accent-danger mx-auto mb-4"/>
        <p className="text-lg">Esti sigur ca vrei sa stergi acest echipament?</p>
        <p className="text-text-muted mt-2">
          <span className="font-bold">{equipment.name}</span> (Serie: {equipment.serial})
        </p>
        <p className="text-sm text-accent-warning mt-4">Aceasta actiune este ireversibila.</p>
      </div>
      <div className="flex justify-center pt-6 space-x-4">
        <Button variant="secondary" onClick={onClose} disabled={isDeleting}>Anuleaza</Button>
        <Button variant="danger" onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? 'Se sterge...' : 'Da, Sterge'}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDeleteModal;