import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function exportToCsv(filename: string, rows: string[][]) {
  const processRow = (row: string[]) =>
    row
      .map((item) => {
        const strItem = String(item).replace(/"/g, '""');
        return `"${strItem}"`;
      })
      .join(',');

  const csvContent = "data:text/csv;charset=utf-8," + rows.map(processRow).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
