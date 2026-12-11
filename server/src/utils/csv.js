const escapeCell = (value = '') => {
  const text = String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
};

export function registrationsToCsv(registrations) {
  const headers = ['Registration ID', 'Name', 'Email', 'Phone', 'Ticket', 'Registered At'];
  const rows = registrations.map((item) => [
    item.registrationId,
    item.responses?.fullName || item.responses?.name || '',
    item.responses?.email || '',
    item.responses?.phone || '',
    item.ticketCategory?.name || '',
    item.createdAt?.toISOString?.() || ''
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
}
