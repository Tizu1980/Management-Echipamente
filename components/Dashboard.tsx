import React, { useMemo } from 'react';
import { EquipmentDatabase, EquipmentWithSerial, ModalType } from '../types';
import EquipmentList from './EquipmentList';
import ActionButtons from './ActionButtons';
import { SearchIcon } from './Icons';

interface DashboardProps {
  equipment: EquipmentWithSerial[];
  onOpenModal: (modalType: ModalType, equipment?: EquipmentWithSerial) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onFileSelected: (file: File) => void;
  onReturnEquipment: (serial: string) => void;
  loading: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ equipment, onOpenModal, searchQuery, setSearchQuery, onFileSelected, onReturnEquipment, loading }) => {
  const { inStock, rented } = useMemo(() => {
    const inStockItems: EquipmentWithSerial[] = [];
    const rentedItems: EquipmentWithSerial[] = [];
    equipment.forEach(item => {
      if (item.status === 'Inchiriat') {
        rentedItems.push(item);
      } else {
        inStockItems.push(item);
      }
    });
    return { inStock: inStockItems, rented: rentedItems };
  }, [equipment]);

  return (
    <div className="space-y-6">
      <div className="bg-surface-card p-4 rounded-lg shadow-lg flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-1/3">
          <input
            type="text"
            placeholder="Cauta dupa nume, serie, cod, client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-main border border-slate-600 rounded-md py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-secondary"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-text-muted" />
          </div>
        </div>
        <ActionButtons 
          onOpenModal={(modalType) => onOpenModal(modalType)} 
          equipment={equipment} 
          onFileSelected={onFileSelected} 
        />
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-lg text-text-muted animate-pulse">Se incarca datele...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EquipmentList title="In Stoc" equipment={inStock} onOpenModal={onOpenModal} onReturnEquipment={onReturnEquipment} />
          <EquipmentList title="Inchiriat" equipment={rented} onOpenModal={onOpenModal} onReturnEquipment={onReturnEquipment} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;