
import React from 'react';
import Modal from '../Modal';
import { EquipmentWithSerial } from '../../types';
import Button from '../Button';
import { BellAlertIcon } from '../Icons';

interface OverdueAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  overdueItems: EquipmentWithSerial[];
}

const OverdueAlertModal: React.FC<OverdueAlertModalProps> = ({ isOpen, onClose, overdueItems }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Alerta: Echipamente Intarziate" size="lg">
      <div className="space-y-4">
        <div className="flex items-center text-accent-warning">
          <BellAlertIcon className="h-8 w-8 mr-3"/>
          <p className="text-lg font-semibold">S-au gasit {overdueItems.length} echipamente care au depasit data de returnare.</p>
        </div>
        <div className="max-h-80 overflow-y-auto bg-surface-main p-3 rounded-md space-y-2">
          {overdueItems.length > 0 ? (
            overdueItems.map(item => (
              <div key={item.serial} className="p-2 border border-slate-700 rounded">
                <p className="font-bold">{item.name} (Serie: {item.serial})</p>
                <div className="text-sm text-text-muted">
                  <p>Inchiriat de: {item.history[item.history.length-1].renter}</p>
                  <p>Data retur: <span className="text-accent-danger">{new Date(item.history[item.history.length-1].return_by || '').toLocaleDateString('ro-RO')}</span></p>
                </div>
              </div>
            ))
          ) : (
             <p className="text-center text-text-muted py-8">Niciun echipament intarziat.</p>
          )}
        </div>
      </div>
       <div className="flex justify-end pt-6">
            <Button variant="primary" onClick={onClose}>Am Inteles</Button>
        </div>
    </Modal>
  );
};

export default OverdueAlertModal;
