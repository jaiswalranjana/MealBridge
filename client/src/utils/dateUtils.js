export const toLocalDateTimeInput = (dateValue = new Date()) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

export const isDonationExpiringSoon = (expiryDate, hours = 6) => {
  if (!expiryDate) return false;
  const expiryMs = new Date(expiryDate).getTime();
  const nowMs = Date.now();
  return expiryMs > nowMs && expiryMs <= nowMs + hours * 60 * 60 * 1000;
};

export const getExpiryLabel = (expiryDate) => {
  if (!expiryDate) return "Unknown deadline";
  const diffMs = new Date(expiryDate).getTime() - Date.now();
  if (diffMs <= 0) return "Expired";

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }
  return `${minutes}m left`;
};
