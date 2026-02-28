import { firstValueFrom } from 'rxjs';

export const formatDate = (date: any): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}



  export const onStartDateChange    = (date: any): any => {
    
    console.log('Start date changed:', date);
    const start_date = date.target.value;
    return start_date;

  }
 export const onEndDateChange = (date: any) => {
    const end_date = date.target.value;
    return end_date;
 
  }

  export const resetFilter= () => {
    const start_date = null;
    const end_date = null;
    return {start_date, end_date};
  }

 export  const getNested = (obj: any, path: string) => {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
  }


  export const generateReceipt = ({
    data,
    onSuccess,
    onError,
    showModal = true,
    toastService,
    operationService,
    changeDetectorRef,
  }: {
    data: any; // Données nécessaires pour générer le reçu
    onSuccess?: (receipt: any) => void; // Callback en cas de succès
    onError?: (error: any) => void; // Callback en cas d'erreur
    showModal?: boolean; // Afficher ou non le modal de succès
    toastService: any; // Service pour afficher les notifications
    operationService: any; // Service pour les opérations
    changeDetectorRef: any; // ChangeDetectorRef pour détecter les changements
  }) => {
    operationService.generate_receipt(data).subscribe({
      next: (resReceipt: any) => {
        console.log('Reçu généré:', resReceipt);
        const receiptData = resReceipt?.data;
  
        // Exécuter le callback de succès si défini
        if (onSuccess) {
          onSuccess(receiptData);
        }
  
        // Afficher le modal de succès si nécessaire
        if (showModal) {
          console.log('Afficher le modal de succès pour le reçu généré.');
        }
  
        // Détecter les changements
        changeDetectorRef.detectChanges();
        changeDetectorRef.markForCheck();
  
        console.log('Données du reçu:', receiptData);
      },
      error: (errReceipt: any) => {
        console.error('Erreur lors de la génération du reçu:', errReceipt?.message);
  
        // Afficher une notification d'erreur
        toastService.show(
          'Erreur lors de la génération du reçu: ' + errReceipt?.message,
          'error'
        );
  
        // Exécuter le callback d'erreur si défini
        if (onError) {
          onError(errReceipt);
        }
      },
    });
  }


  export const exportData = async ({
    fetchData, // Fonction pour récupérer les données (Observable)
    columns, // Colonnes à exporter
    type, // Type d'export (excel, pdf, csv)
    filenamePrefix = 'export_data', // Préfixe du fichier
    toastService, // Service pour afficher les notifications
    changeDetectorRef, // ChangeDetectorRef pour détecter les changements
  }: {
    fetchData: () => any;
    columns: { key: string; label?: string }[];
    type: { value: string };
    filenamePrefix?: string;
    toastService: any;
    changeDetectorRef: any;
  }) => {
    try {
      // Afficher un message si aucune donnée n'est disponible
      const res: any = await firstValueFrom(fetchData());
      const dataExport: any[] = res?.data?.items || [];
  
      if (!dataExport.length) {
        toastService.show('Aucune donnée trouvée pour l\'export.', 'info');
        return;
      }
  
      // Construire un tableau plat basé sur les colonnes fournies
      const exportData = dataExport.map((item: any) => {
        const row: any = {};
        columns.forEach(col => {
          row[col.label || col.key] = item[col.key] || '';
        });
        return row;
      });
  
      const filenameBase = `${filenamePrefix}_${new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:T]/g, '-')}`;
  
      // Exporter selon le type spécifié
      switch (type?.value) {
        case 'excel': {
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Data');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          toastService.show('Export Excel généré.', 'success');
          break;
        }
  
        case 'pdf': {
          const jsPDFModule = await import('jspdf');
          const autoTable = (await import('jspdf-autotable')).default;
          const { jsPDF } = jsPDFModule as any;
  
          const doc = new jsPDF();
          const headers = Object.keys(exportData[0]);
          const body = exportData.map((row: any) =>
            headers.map(h => (row[h] != null ? String(row[h]) : ''))
          );
  
          autoTable(doc, {
            head: [headers],
            body,
            styles: { fontSize: 8 },
            margin: { top: 10 },
          });
  
          doc.save(`${filenameBase}.pdf`);
          toastService.show('Export PDF généré.', 'success');
          break;
        }
  
        case 'csv': {
          const Papa = await import('papaparse');
          const csv = (Papa as any).unparse(exportData);
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const link = document.createElement('a');
          const url = URL.createObjectURL(blob);
          link.href = url;
          link.setAttribute('download', `${filenameBase}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          toastService.show('Export CSV généré.', 'success');
          break;
        }
  
        default: {
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Data');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          toastService.show('Format non reconnu. Export Excel généré par défaut.', 'warning');
          break;
        }
      }
    } catch (err) {
      console.error('Erreur lors de l\'export:', err);
      toastService.show('Erreur lors de l\'export.', 'error');
    } finally {
      changeDetectorRef.detectChanges();
    }
  };
   

  