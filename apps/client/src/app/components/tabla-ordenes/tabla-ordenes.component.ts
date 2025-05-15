import { Component } from '@angular/core';

@Component({
  selector: 'app-tabla-ordenes',
  templateUrl: './tabla-ordenes.component.html'
})
export class TablaOrdenesComponent {
  ordenes = [
    {
      folio: 'OC-00123',
      proveedor: 'Logística MX',
      fecha: '2025-05-01',
      estado: 'Recibida'
    }
  ];

  verFactura(folio: string) {
    console.log('Ver factura de:', folio);
  }

  abrirModalSubida(folio: string) {
    console.log('Subir factura para:', folio);
    // Aquí podrías abrir un modal controlado por lógica Angular
  }
}
