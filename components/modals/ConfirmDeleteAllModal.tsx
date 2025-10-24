import React from 'react';
import Modal from '../Modal';
import Button from '../Button';
import { ExclamationTriangleIcon } from '../Icons';

interface ConfirmDeleteAllModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ConfirmDeleteAllModal: React.FC<ConfirmDeleteAllModalProps> = ({ isOpen, onClose, onConfirm }) => {
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirmare Stergere Totala">
      <div className="text-center">
        <ExclamationTriangleIcon className="h-12 w-12 text-accent-danger mx-auto mb-4"/>
        <p className="text-lg font-bold">Esti absolut sigur?</p>
        <p className="text-text-muted mt-2">
          Aceasta actiune va sterge <span className="font-bold text-text-primary">toate echipamentele</span> din baza de date.
        </p>
        <p className="text-lg text-accent-danger mt-4 font-bold">Aceasta actiune este ireversibila.</p>
      </div>
      <div className="flex justify-center pt-6 space-x-4">
        <Button variant="secondary" onClick={onClose}>Anuleaza</Button>
        <Button variant="danger" onClick={onConfirm}>Da, Sterge Tot</Button>
      </div>
    </Modal>
  );
};

export default ConfirmDeleteAllModal;
