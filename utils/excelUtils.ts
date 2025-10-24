import { EquipmentDatabase, Equipment, EquipmentWithSerial, HistoryEntry, HistoryType } from '../types';

export const handleExcelExport = (equipment: EquipmentWithSerial[]) => {
  // 1. Create main report data
  const reportData = equipment.map(item => {
    const lastHistory = item.history[item.history.length - 1];
    return {
      "DENUMIRE ECHIPAMENT": item.name,
      "COD": item.code,
      "SERIE": item.serial,
      "DOTARE": item.dotare || 'N/A',
      "STATUS": item.status,
      "CLIENT": item.status === 'Inchiriat' ? lastHistory?.renter : 'N/A',
      "DATA INCHIRIERE": item.status === 'Inchiriat' ? lastHistory?.date : 'N/A',
      "DATA RETUR ESTIMATA": item.status === 'Inchiriat' ? lastHistory?.return_by : 'N/A',
      "OBSERVATII": item.status === 'Inchiriat' && lastHistory?.observations ? lastHistory.observations : 'N/A',
      "VALOARE INCHIRIERE": item.status === 'Inchiriat' && lastHistory?.rentalValue ? lastHistory.rentalValue : 'N/A',
    };
  });

  const mainWorksheet = window.XLSX.utils.json_to_sheet(reportData);
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, mainWorksheet, "Raport Echipamente");

  // 2. Create individual history sheets for each piece of equipment
  equipment.forEach(item => {
    if (item.history && item.history.length > 0) {
      const historyData = item.history.map(entry => ({
        "Tip Actiune": entry.type === HistoryType.RENTAL ? 'Inchiriat' : 'Returnat',
        "Data Actiune": entry.date,
        "Client": entry.renter || 'N/A',
        "Data Retur Estimata": entry.return_by || 'N/A',
        "Observatii": entry.observations || 'N/A',
        "VALOARE INCHIRIERE": entry.rentalValue ? entry.rentalValue : 'N/A',
      }));
      
      const historyWorksheet = window.XLSX.utils.json_to_sheet(historyData);
      // Sheet names must be <= 31 chars. Serial numbers should be safe.
      const sheetName = String(item.serial).slice(0, 31);
      window.XLSX.utils.book_append_sheet(workbook, historyWorksheet, sheetName);
    }
  });

  window.XLSX.writeFile(workbook, "Raport_Complet_Echipamente.xlsx");
};

export const handleHistoryExport = (equipment: EquipmentWithSerial) => {
  if (!equipment.history || equipment.history.length === 0) {
    alert("Acest echipament nu are istoric de exportat.");
    return;
  }

  const reportData = equipment.history.map(entry => {
    return {
      "Tip Actiune": entry.type === HistoryType.RENTAL ? 'Inchiriat' : 'Returnat',
      "Data Actiune": entry.date,
      "Client": entry.renter || 'N/A',
      "Data Retur Estimata": entry.return_by || 'N/A',
      "Observatii": entry.observations || 'N/A',
      "VALOARE INCHIRIERE": entry.rentalValue ? entry.rentalValue : 'N/A',
    };
  });

  const worksheet = window.XLSX.utils.json_to_sheet(reportData);
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, worksheet, "Istoric Echipament");
  window.XLSX.writeFile(workbook, `Istoric_${equipment.name}_${equipment.serial}.xlsx`);
};


/**
 * A highly robust date parser that handles JS Date objects, Excel serial numbers,
 * and common string formats (ISO, US, and European DD.MM.YYYY).
 * @param dateInput The value from the Excel cell.
 * @returns A Date object or null if parsing fails.
 */
const parseDate = (dateInput: any): Date | null => {
  if (dateInput instanceof Date && !isNaN(dateInput.getTime())) return dateInput;

  if (typeof dateInput === 'number' && dateInput > 1) {
    const jsDate = new Date(Math.round((dateInput - 25569) * 86400 * 1000));
    if (!isNaN(jsDate.getTime())) return jsDate;
  }

  if (typeof dateInput === 'string') {
    const str = dateInput.trim();
    if (str === '' || str.toLowerCase() === 'n/a') return null;

    let parsedDate = new Date(str);
    if (!isNaN(parsedDate.getTime()) && parsedDate.getFullYear() > 1900) return parsedDate;

    const euroParts = str.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    if (euroParts) {
      const day = parseInt(euroParts[1], 10);
      const month = parseInt(euroParts[2], 10) - 1;
      const year = parseInt(euroParts[3], 10);
      if (day > 0 && day <= 31 && month >= 0 && month < 12 && year > 1900) {
        parsedDate = new Date(Date.UTC(year, month, day));
        if (!isNaN(parsedDate.getTime())) return parsedDate;
      }
    }
  }
  return null;
};


export const processExcelFile = async (
  file: File,
  currentData: EquipmentDatabase
): Promise<{ newItems: EquipmentDatabase; duplicateItems: EquipmentDatabase }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("File content is empty.");
        
        const workbook = window.XLSX.read(data, { type: 'binary', cellDates: true });
        const sheetNames = workbook.SheetNames;
        if (sheetNames.length === 0) throw new Error("Excel file has no sheets.");

        const newItems: EquipmentDatabase = {};
        const duplicateItems: EquipmentDatabase = {};

        // --- CASE 1: MULTI-SHEET (FULL BACKUP) IMPORT ---
        // Identifies a full backup by checking if sheet names (serials) exist in the main report.
        const mainSheetName = sheetNames[0];
        const mainWorksheet = workbook.Sheets[mainSheetName];
        const mainJsonRaw = window.XLSX.utils.sheet_to_json(mainWorksheet, { defval: "" });
        const mainSerials = new Set(mainJsonRaw.map((row: any) => String(row['SERIE'] || '')));
        const isFullBackup = sheetNames.slice(1).some(name => mainSerials.has(name));

        if (sheetNames.length > 1 && isFullBackup) {
            const importedEquipment: EquipmentDatabase = {};
            // First pass: create all equipment objects with empty history from the main sheet.
            mainJsonRaw.forEach((row: any) => {
                const normalizedRow = Object.keys(row).reduce((acc, key) => { acc[key.trim().toLowerCase()] = row[key]; return acc; }, {} as { [key: string]: any });
                const name = String(normalizedRow['denumire echipament'] || '').trim();
                const code = String(normalizedRow['cod'] || '').trim();
                const serial = String(normalizedRow['serie'] || '').trim();
                const dotare = String(normalizedRow['dotare'] || '').trim();
                if (name && code && serial) {
                  const newEquipment: Equipment = { name, code, history: [] };
                  if (dotare && dotare !== 'N/A') {
                    newEquipment.dotare = dotare;
                  }
                  importedEquipment[serial] = newEquipment;
                }
            });

            // Second pass: populate history from other sheets.
            sheetNames.forEach(sheetName => {
                const serial = sheetName.trim();
                if (importedEquipment[serial]) {
                    const historyWorksheet = workbook.Sheets[sheetName];
                    const historyJsonRaw = window.XLSX.utils.sheet_to_json(historyWorksheet, { defval: "" });
                    const newHistory: HistoryEntry[] = [];
                    historyJsonRaw.forEach((row: any) => {
                        const normalizedRow = Object.keys(row).reduce((acc, key) => { acc[key.trim().toLowerCase()] = row[key]; return acc; }, {} as { [key: string]: any });
                        const actionType = String(normalizedRow['tip actiune'] || '').trim().toLowerCase();
                        const actionDate = parseDate(normalizedRow['data actiune']);
                        if (actionDate) {
                            if (actionType.includes('inchiriat') || actionType.includes('rented')) {
                                const entry: HistoryEntry = { type: HistoryType.RENTAL, date: actionDate.toISOString().slice(0, 19).replace('T', ' ') };
                                const renter = String(normalizedRow['client'] || '').trim();
                                const returnByDate = parseDate(normalizedRow['data retur estimata']);
                                const observations = String(normalizedRow['observatii'] || '').trim();
                                const rentalValueRaw = normalizedRow['valoare inchiriere'];
                                const rentalValue = typeof rentalValueRaw === 'number' ? rentalValueRaw : parseFloat(String(rentalValueRaw || '0').replace(',', '.'));
                                
                                if (renter && renter !== 'N/A') entry.renter = renter;
                                if (returnByDate) entry.return_by = returnByDate.toISOString().split('T')[0];
                                if (observations && observations !== 'N/A') entry.observations = observations;
                                if (rentalValue > 0) entry.rentalValue = rentalValue;

                                newHistory.push(entry);
                            } else if (actionType.includes('returnat')) {
                                newHistory.push({ type: HistoryType.RETURN, date: actionDate.toISOString().slice(0, 19).replace('T', ' ') });
                            }
                        }
                    });
                    importedEquipment[serial].history = newHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                }
            });
            
            Object.keys(importedEquipment).forEach(serial => {
                if (serial in currentData) duplicateItems[serial] = importedEquipment[serial];
                else newItems[serial] = importedEquipment[serial];
            });

        // --- CASE 2: SINGLE-SHEET (SIMPLE REPORT) IMPORT ---
        } else {
            const json = mainJsonRaw.map((row: any) => Object.keys(row).reduce((acc, key) => { acc[key.trim().toLowerCase()] = row[key]; return acc; }, {} as { [key:string]: any }));
            json.forEach((row: any) => {
              const name = String(row['denumire echipament'] || '').trim();
              const code = String(row['cod'] || '').trim();
              const serial = String(row['serie'] || '').trim();
              const dotare = String(row['dotare'] || '').trim();
              const status = String(row['status'] || '').trim();

              if (name && code && serial) {
                const newHistory: HistoryEntry[] = [];
                const lowerStatus = status.toLowerCase();
                
                if (lowerStatus.includes('inchiriat') || lowerStatus.includes('închiriat') || lowerStatus.includes('rented')) {
                  const renter = String(row['client'] || '').trim();
                  const rentalDate = parseDate(row['data inchiriere']);
                  if (renter && renter.toLowerCase() !== 'n/a' && rentalDate) {
                    const entry: HistoryEntry = { type: HistoryType.RENTAL, renter: renter, date: rentalDate.toISOString().slice(0, 19).replace('T', ' ') };
                    const returnByDate = parseDate(row['data retur estimata']);
                    const observations = String(row['observatii'] || '').trim();
                    const rentalValueRaw = row['valoare inchiriere'];
                    const rentalValue = typeof rentalValueRaw === 'number' ? rentalValueRaw : parseFloat(String(rentalValueRaw || '0').replace(',', '.'));
                    
                    if (returnByDate) entry.return_by = returnByDate.toISOString().split('T')[0];
                    if (observations && observations !== 'N/A') entry.observations = observations;
                    if (rentalValue > 0) entry.rentalValue = rentalValue;

                    newHistory.push(entry);
                  }
                }
                const equipmentItem: Equipment = { name, code, history: newHistory };
                if (dotare && dotare !== 'N/A') {
                    equipmentItem.dotare = dotare;
                }
                
                if (serial in currentData) duplicateItems[serial] = equipmentItem;
                else newItems[serial] = equipmentItem;
              }
            });
        }
        
        resolve({ newItems, duplicateItems });

      } catch (error) {
        console.error("Excel import failed:", error);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    };
    reader.onerror = (errorEvent) => {
      console.error("File reader error:", errorEvent);
      reject(new Error("Failed to read the file."));
    };
    reader.readAsBinaryString(file);
  });
};