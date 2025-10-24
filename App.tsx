import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Equipment, EquipmentDatabase, EquipmentWithSerial, ModalType, PendingImport, HistoryType, HistoryEntry } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AddEquipmentModal from './components/modals/AddEquipmentModal';
import RentEquipmentModal from './components/modals/RentEquipmentModal';
import HistoryModal from './components/modals/HistoryModal';
import EditEquipmentModal from './components/modals/EditEquipmentModal';
import ConfirmDeleteModal from './components/modals/ConfirmDeleteModal';
import OverdueAlertModal from './components/modals/OverdueAlertModal';
import ConfirmImportModal from './components/modals/ConfirmImportModal';
import { isEquipmentOverdue, getCurrentDateTime } from './utils/dateUtils';
import { processExcelFile } from './utils/excelUtils';
import ConfirmDeleteAllModal from './components/modals/ConfirmDeleteAllModal';
import ProfitabilityReportModal from './components/modals/ProfitabilityReportModal';
import { initialEquipmentData } from './constants';

// Add XLSX to the window object for TypeScript
declare global {
  interface Window {
    XLSX: any;
  }
}

const LOCAL_STORAGE_KEY = 'equipmentData';

const App: React.FC = () => {
  const [equipmentData, setEquipmentData] = useState<EquipmentDatabase>(() => {
    try {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      return savedData ? JSON.parse(savedData) : initialEquipmentData;
    } catch (error) {
      console.error("Failed to load data from localStorage:", error);
      return initialEquipmentData;
    }
  });
  
  const [activeModal, setActiveModal] = useState<ModalType>(ModalType.NONE);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentWithSerial | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialAlertShown = useRef(false);

  // Persist data to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(equipmentData));
    } catch (error) {
      console.error("Failed to save data to localStorage:", error);
    }
  }, [equipmentData]);

  // Check for overdue items on initial load
  useEffect(() => {
    if (initialAlertShown.current) return;

    // FIX: Explicitly type `eq` as `Equipment` to resolve TypeScript error.
    const hasOverdue = Object.values(equipmentData).some((eq: Equipment) => {
      const lastHistory = eq.history[eq.history.length - 1];
      return lastHistory?.type === 'rental' && isEquipmentOverdue(lastHistory?.return_by);
    });

    if (hasOverdue) {
      setTimeout(() => setActiveModal(ModalType.OVERDUE_ALERT), 500);
    }
    initialAlertShown.current = true;
  // We only want this to run once on mount with the initial data.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enhancedEquipment: EquipmentWithSerial[] = useMemo(() => {
    return Object.entries(equipmentData).map(([serial, equipment]: [string, Equipment]) => {
      const lastHistory = equipment.history[equipment.history.length - 1];
      const status = lastHistory?.type === 'rental' ? 'Inchiriat' : 'In Stoc';
      const isOverdue = status === 'Inchiriat' && isEquipmentOverdue(lastHistory?.return_by);
      return { ...equipment, serial, status, isOverdue };
    });
  }, [equipmentData]);

  const overdueEquipment = useMemo(() => enhancedEquipment.filter(e => e.isOverdue), [enhancedEquipment]);

  const filteredEquipment = useMemo(() => {
    if (!searchQuery) return enhancedEquipment;
    const lowercasedQuery = searchQuery.toLowerCase();
    return enhancedEquipment.filter(e => {
      const lastHistory = e.history.length > 0 ? e.history[e.history.length - 1] : null;
      const currentRenterMatches =
        e.status === 'Inchiriat' &&
        lastHistory?.renter?.toLowerCase().includes(lowercasedQuery);

      return (
        e.name.toLowerCase().includes(lowercasedQuery) ||
        e.serial.toLowerCase().includes(lowercasedQuery) ||
        e.code.toLowerCase().includes(lowercasedQuery) ||
        currentRenterMatches
      );
    });
  }, [enhancedEquipment, searchQuery]);

  const openModal = useCallback((modalType: ModalType, equipment: EquipmentWithSerial | null = null) => {
    setSelectedEquipment(equipment);
    setActiveModal(modalType);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(ModalType.NONE);
    setSelectedEquipment(null);
    setPendingImport(null);
  }, []);

  const handleFileSelected = async (file: File) => {
    try {
      const { newItems, duplicateItems } = await processExcelFile(file, equipmentData);
      const newItemsCount = Object.keys(newItems).length;
      const duplicateItemsCount = Object.keys(duplicateItems).length;

      if (duplicateItemsCount > 0) {
        setPendingImport({ newItems, duplicateItems });
        setActiveModal(ModalType.CONFIRM_IMPORT);
      } else if (newItemsCount > 0) {
        setEquipmentData(prevData => ({ ...prevData, ...newItems }));
        alert(`Import finalizat!\nAu fost adaugate ${newItemsCount} articole noi.`);
      } else {
        alert('Nu s-au gasit articole noi de importat.');
      }
    } catch (error) {
      console.error(error);
      alert('Importul a esuat. Verificati consola pentru detalii.');
    }
  };
  
  const handleConfirmImport = async (overwrite: boolean) => {
    if (!pendingImport) return;
    const { newItems, duplicateItems } = pendingImport;
    const newItemsCount = Object.keys(newItems).length;
    const duplicateItemsCount = Object.keys(duplicateItems).length;
    let message: string;
    let dataToImport: EquipmentDatabase;
    
    if (overwrite) {
      dataToImport = { ...newItems, ...duplicateItems };
      message = `Import finalizat!\nAdaugat: ${newItemsCount}\nSuprascris: ${duplicateItemsCount}`;
    } else {
      dataToImport = newItems;
      message = `Import finalizat!\nAdaugat: ${newItemsCount}\nSarite (duplicate): ${duplicateItemsCount}`;
    }
    
    if (Object.keys(dataToImport).length > 0) {
      setEquipmentData(prevData => ({ ...prevData, ...dataToImport }));
    }
    alert(message);
    closeModal();
  };

  const handleDeleteAll = async () => {
    setEquipmentData({});
    closeModal();
  };

  const handleReturnEquipment = async (serial: string) => {
    setEquipmentData(prevData => {
      const currentEquipment = prevData[serial];
      if (!currentEquipment) return prevData;

      const newHistoryEntry: HistoryEntry = { type: HistoryType.RETURN, date: getCurrentDateTime() };
      const updatedHistory = [...currentEquipment.history, newHistoryEntry];

      return {
        ...prevData,
        [serial]: { ...currentEquipment, history: updatedHistory }
      };
    });
  };

  const handleAddEquipment = async (serial: string, name: string, code: string, dotare: string): Promise<string | void> => {
    if (equipmentData[serial]) {
      return 'Eroare: Un echipament cu acest numar de serie exista deja.';
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate async save
    
    const newEquipment: Equipment = { name, code, history: [] };
    if (dotare) newEquipment.dotare = dotare;
    
    setEquipmentData(prevData => ({ ...prevData, [serial]: newEquipment }));
    
    setIsSubmitting(false);
    closeModal();
  };

  const handleRentEquipment = async (serial: string, entry: HistoryEntry) => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate async save

    setEquipmentData(prevData => {
      const currentEquipment = prevData[serial];
      if (!currentEquipment) return prevData;
      const updatedHistory = [...currentEquipment.history, entry];
      return {
        ...prevData,
        [serial]: { ...currentEquipment, history: updatedHistory }
      };
    });

    setIsSubmitting(false);
    closeModal();
  };

  const handleEditEquipment = async (serial: string, data: { name: string, code: string, dotare: string }) => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate async save

    setEquipmentData(prevData => {
      const currentEquipment = prevData[serial];
      if (!currentEquipment) return prevData;
      const updatedEquipment = { ...currentEquipment, ...data };
      return { ...prevData, [serial]: updatedEquipment };
    });

    setIsSubmitting(false);
    closeModal();
  };

  const handleDeleteEquipment = async (serial: string) => {
    setEquipmentData(prevData => {
      const newData = { ...prevData };
      delete newData[serial];
      return newData;
    });
    // Modal closes itself
  };

  return (
    <div className="min-h-screen bg-surface-main text-text-primary">
      <Header />
      <main className="container mx-auto p-4 md:p-6">
        <Dashboard
          equipment={filteredEquipment}
          onOpenModal={openModal}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onFileSelected={handleFileSelected}
          onReturnEquipment={handleReturnEquipment}
          loading={false} // Data is now loaded synchronously
        />
      </main>

      {activeModal === ModalType.ADD_EQUIPMENT && (
        <AddEquipmentModal
          isOpen={activeModal === ModalType.ADD_EQUIPMENT}
          onClose={closeModal}
          onAdd={handleAddEquipment}
          isSaving={isSubmitting}
        />
      )}
      {activeModal === ModalType.RENT_EQUIPMENT && selectedEquipment && (
        <RentEquipmentModal
          isOpen={activeModal === ModalType.RENT_EQUIPMENT}
          onClose={closeModal}
          equipment={selectedEquipment}
          onRent={handleRentEquipment}
          isSaving={isSubmitting}
        />
      )}
      {activeModal === ModalType.VIEW_HISTORY && selectedEquipment && (
        <HistoryModal
          isOpen={activeModal === ModalType.VIEW_HISTORY}
          onClose={closeModal}
          equipment={selectedEquipment}
        />
      )}
      {activeModal === ModalType.EDIT_EQUIPMENT && selectedEquipment && (
        <EditEquipmentModal
          isOpen={activeModal === ModalType.EDIT_EQUIPMENT}
          onClose={closeModal}
          equipment={selectedEquipment}
          onEdit={handleEditEquipment}
          isSaving={isSubmitting}
        />
      )}
      {activeModal === ModalType.CONFIRM_DELETE && selectedEquipment && (
        <ConfirmDeleteModal
          isOpen={activeModal === ModalType.CONFIRM_DELETE}
          onClose={closeModal}
          equipment={selectedEquipment}
          onDelete={handleDeleteEquipment}
        />
      )}
      {activeModal === ModalType.OVERDUE_ALERT && (
        <OverdueAlertModal
          isOpen={activeModal === ModalType.OVERDUE_ALERT}
          onClose={closeModal}
          overdueItems={overdueEquipment}
        />
      )}
      {activeModal === ModalType.CONFIRM_IMPORT && pendingImport && (
        <ConfirmImportModal
          isOpen={activeModal === ModalType.CONFIRM_IMPORT}
          onClose={closeModal}
          onConfirm={handleConfirmImport}
          duplicates={pendingImport.duplicateItems}
        />
      )}
      {activeModal === ModalType.CONFIRM_DELETE_ALL && (
        <ConfirmDeleteAllModal
          isOpen={activeModal === ModalType.CONFIRM_DELETE_ALL}
          onClose={closeModal}
          onConfirm={handleDeleteAll}
        />
      )}
       {activeModal === ModalType.PROFITABILITY_REPORT && (
        <ProfitabilityReportModal
          isOpen={activeModal === ModalType.PROFITABILITY_REPORT}
          onClose={closeModal}
          equipment={enhancedEquipment}
        />
      )}
    </div>
  );
};

export default App;