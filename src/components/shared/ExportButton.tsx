import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface ExportButtonProps {
  filename: string;
  title: string;
  rows: Record<string, string | number | boolean | undefined>[];
  format?: 'csv' | 'pdf';
  size?: 'sm' | 'default';
}

export function ExportButton({ filename, title, rows, format = 'csv', size = 'sm' }: ExportButtonProps) {
  const exportFile = () => {
    if (!rows.length) {
      toast.error('Aucune donnée à exporter');
      return;
    }

    const headers = Object.keys(rows[0]);
    const body = rows.map((row) => headers.map((header) => `"${String(row[header] ?? '').replace(/"/g, '""')}"`).join(';'));
    const content = [title, '', headers.join(';'), ...body].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${format === 'pdf' ? 'txt' : 'csv'}`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(format === 'pdf' ? 'Export PDF simulé généré' : 'Export Excel généré');
  };

  return (
    <Button variant="outline" size={size} onClick={exportFile}>
      <Download className="w-4 h-4 mr-1" /> Exporter
    </Button>
  );
}