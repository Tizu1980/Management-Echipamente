import { EquipmentDatabase, HistoryType } from "./types";

export const initialEquipmentData: EquipmentDatabase = {
  'SN001': {
    name: 'Masina de frecat-aspirat B 40 W',
    code: '1.533-211.0',
    dotare: 'DOSE+105Ah+D51+Rins+AutoFill+Squeegee',
    history: [],
  },
  'SN002': {
    name: 'Masina de frecat-aspirat B 150 R',
    code: '1.246-021.0',
    history: [
      {
        type: HistoryType.RENTAL,
        date: '2024-05-10 10:00:00',
        renter: 'Construct SRL',
        return_by: '2024-10-15',
        observations: 'Client nou',
        rentalValue: 500,
      }
    ],
  },
  'SN003': {
    name: 'Aspirator NT 30/1 Tact Te L',
    code: '1.148-211.0',
    history: [],
  },
  'SN004': {
    name: 'Curatitor cu presiune HD 5/15 C Plus',
    code: '1.520-931.0',
    dotare: 'Lance scurta',
    history: [
       {
        type: HistoryType.RENTAL,
        date: '2023-10-01 12:30:00',
        renter: 'Evenimente Faine',
        return_by: '2023-10-05',
        observations: 'Pentru curatenie dupa festival.',
        rentalValue: 250,
      },
      {
        type: HistoryType.RETURN,
        date: '2023-10-05 18:00:00',
      }
    ],
  },
   'SN005': {
    name: 'Masina de maturat S 6 Twin',
    code: '1.766-460.0',
    history: [
      {
        type: HistoryType.RENTAL,
        date: '2024-01-20 09:00:00',
        renter: 'Primaria Locala',
        return_by: '2024-03-20', // This item is overdue
        observations: 'Pentru curatenia de primavara.',
        rentalValue: 300,
      }
    ],
  }
};
