import { Component } from '@angular/core';
import { NavbarComponent } from "../../components/navbar/navbar.component";
import { HeroComponent } from "../../components/hero/hero.component";
import { PerfilComponent } from "../../components/perfil/perfil.component";
import { DrawerToggleComponent } from "../../components/draw-toggle/drawer-toggle.component";
import { TablaOrdenesComponent } from "../../components/tabla-ordenes/tabla-ordenes.component";
import { ModalSubirFacturaComponent } from "../../components/modal-subir-factura/modal-subir-factura.component";
import { DrawerSideComponent } from "../../components/drawer-sid/drawer-side.component";

@Component({
  selector: 'app-provider',
  imports: [NavbarComponent, HeroComponent, PerfilComponent, DrawerToggleComponent, TablaOrdenesComponent, ModalSubirFacturaComponent, DrawerSideComponent],
  templateUrl: './provider.component.html',
  
})
export class ProviderComponent {

}
