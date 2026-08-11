/**
 * Generic browser utility to export arbitrary data objects to structured CSV documents.
 */
export function exportToCSV(filename: string, data: any[]) {
  if (!data || !data.length) {
    console.warn('Export warning: No data available for export.');
    return;
  }

  const headers = Object.keys(data[0]);
  const csvRows: string[] = [];

  // Add Header Row
  csvRows.push(headers.join(','));

  // Add Data Rows
  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header];
      let cell = val === undefined || val === null ? '' : val;
      
      // If object or array, stringify it
      if (typeof cell === 'object') {
        cell = JSON.stringify(cell);
      } else {
        cell = String(cell);
      }

      // Escape quotes by doubling them, and wrap cell if delimiters exist
      const escaped = cell.replace(/"/g, '""');
      if (escaped.includes(',') || escaped.includes('\n') || escaped.includes('\r') || escaped.includes('"')) {
        return `"${escaped}"`;
      }
      return escaped;
    });
    csvRows.push(values.join(','));
  }

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
