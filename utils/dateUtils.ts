
export const getCurrentDateTime = (): string => {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A'; // Handle empty or undefined strings
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('ro-RO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (e) {
    return dateString; // Return original string if parsing fails
  }
};

/**
 * Formats a date string into DD.MM.YYYY format.
 * @param dateString The date string to format.
 * @returns The formatted date or 'N/A' if invalid.
 */
export const formatDateDDMMYYYY = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}.${month}.${year}`;
  } catch (e) {
    return 'N/A';
  }
};


export const isEquipmentOverdue = (returnBy?: string): boolean => {
  if (!returnBy) return false;
  try {
    const returnDate = new Date(returnBy);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Compare dates only
    return returnDate < today;
  } catch (e) {
    return false;
  }
};
