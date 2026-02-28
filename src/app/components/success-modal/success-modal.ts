import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { formatDate } from '../../utils/indes';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';
import { OperationServices } from '../../services/operation-services';
import { apiurl } from '../../constants/fields';

@Component({
  selector: 'app-success-modal',
  standalone: true,
  imports: [
CommonModule,

  ],
  templateUrl: './success-modal.html',
  styleUrl: './success-modal.css',

})
export class SuccessModal {
  @Input() show = false;
  @Input() data: any;
  @Output() close = new EventEmitter<void>();
  @Input() filename: string = '';
  formattedDate: string = '';

  donwloadedReceipt: any
  isDownloading: boolean = true;f
  apiUrl : any = apiurl
  constructor(private operationService: OperationServices) {

  }

  ngOnInit(){
    console.log('operation data', this.data)
  }
  ngAfterViewInit(){
    console.log('operation data', this.data)
    console.log('filename', this.filename)

  }
  format(date: any){
    return formatDate(new Date(date));
  }
  onClose() {
    this.close.emit();
  }

// Fonction pour télécharger le reçu en PDF
downloadReceipt(type: string) {
  this.isDownloading = true;
  if(this.filename === ''){
    console.error('Le nom de fichier est vide.');
    this.isDownloading = false;
    return;
  }
  this.prepareReceiptForSharing( type);
  window.open(this.apiUrl +  'download/receipt/' + this.filename , '_blank');window.open(this.apiUrl +  'download/receipt/' + this.filename , '_blank');

  // Télécharger le reçu via le service
  // this.operationService.download_receipt(this.filename).subscribe({
  //   next: (response: any) => {
  //     const blob = new Blob([response], { type: 'application/pdf' });
  //     const url = window.URL.createObjectURL(blob);

  //     // Télécharger le fichier
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = `reçu_${this.data.id}.pdf`;
  //     document.body.appendChild(a);
  //     a.click();
  //     window.URL.revokeObjectURL(url);
  //     document.body.removeChild(a);

  //     // Préparer le fichier pour l'envoi par email ou WhatsApp
    
  //     this.isDownloading = false;
  //     console.log('Reçu téléchargé en PDF via le service');
  //   },
  //   error: (error: any) => {
  //     this.isDownloading = false;
  //     console.error('Erreur lors du téléchargement du reçu :', error);
  //   }
  // });
}

// Préparer le reçu pour l'envoi par email ou WhatsApp
prepareReceiptForSharing(type: string) {
  // Convertir le Blob en base64 pour l'envoi par email ou WhatsApp
  


    // Envoi par email
   if(type === 'email') this.sendReceiptByEmail();

    // Partage sur WhatsApp
    if(type === 'whatsapp') this.shareReceiptOnWhatsApp();
  
  
}

// Fonction pour envoyer le reçu par email
sendReceiptByEmail() {
  const email = 'example@example.com'; // Adresse email de destination

  const imageUrl = this.apiUrl + 'download/receipt/' + this.filename; // Remplacez par l'URL de votre API d'upload
  const subject = encodeURIComponent('Votre reçu d\'Agence Banking');
  const body = encodeURIComponent(`Bonjour cher ${this.data.client},  veuillez trouver ci-joint votre reçu de type ${this.data.type} effectué le ${this.format(this.data.createdAt)} : ${imageUrl}, Agency Banking, merci pour votre confiance !`);
  const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;
  window.open(mailtoLink, '_blank');
  console.log('Reçu prêt à être envoyé par email');
}

// Fonction pour partager le reçu sur WhatsApp
shareReceiptOnWhatsApp() {
  // Convertir le base64 en Blob

      const imageUrl =  this.apiUrl +  'download/receipt/' + this.filename; // Remplacez par l'URL de votre API d'upload
      // Construire le message WhatsApp avec le lien de l’image
      const whatsappNumber = this.data.phone;
      const message = encodeURIComponent(` Bonjour cher ${this.data.client},  veuillez trouver ci-joint votre reçu de type ${this.data.type} effectué le ${this.format(this.data.createdAt)} : ${imageUrl}, Agency Banking, merci pour votre confiance !`);
      const whatsappLink = `https://wa.me/${whatsappNumber ? whatsappNumber: '0707070714'}?text=${message}`;
      console.log('WhatsApp Link:', whatsappLink);
      window.open(whatsappLink, '_blank');


      console.log('Reçu partagé avec image via WhatsApp');
  
}

}
