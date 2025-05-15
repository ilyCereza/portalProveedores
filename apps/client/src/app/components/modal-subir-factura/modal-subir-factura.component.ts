import { Component } from '@angular/core';

@Component({
  selector: 'app-modal-subir-factura',
  templateUrl: './modal-subir-factura.component.html'
})
export class ModalSubirFacturaComponent {
  subirFactura() {
    // Aquí podrías implementar la lógica de subida real
    console.log('Factura subida');
  }
}
