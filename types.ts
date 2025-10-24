
export enum HistoryType {
  RENTAL = 'rental',
  RETURN = 'return',
}

export interface HistoryEntry {
  type: HistoryType;
  date: string;
  renter?: string;
  return_by?: string;
  observations?: string;
  rentalValue?: number;
}

export interface Equipment {
  name: string;
  code: string;
  history: HistoryEntry[];
  dotare?: string;
}

export interface EquipmentWithSerial extends Equipment {
  serial: string;
  status: 'In Stoc' | 'Inchiriat';
  isOverdue: boolean;
}

export interface EquipmentDatabase {
  [serial: string]: Equipment;
}

export enum ModalType {
  NONE,
  ADD_EQUIPMENT,
  RENT_EQUIPMENT,
  VIEW_HISTORY,
  EDIT_EQUIPMENT,
  CONFIRM_DELETE,
  OVERDUE_ALERT,
  CONFIRM_IMPORT,
  CONFIRM_DELETE_ALL,
  PROFITABILITY_REPORT,
}

export interface PendingImport {
  newItems: EquipmentDatabase;
  duplicateItems: EquipmentDatabase;
}