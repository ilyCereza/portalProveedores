import { Component, inject } from '@angular/core';
import { FooterComponent } from "../../components/footer/footer.component";
import { ServiciosComponent } from "../../components/servicios/servicios.component";
import { NavbarComponent } from "../../components/navbar/navbar.component";
import { HeroComponent } from "../../components/hero/hero.component";
import { AboutComponent } from "../../components/about/about.component";
import { ButtonComponent } from "../../components/button/button.component";
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  imports: [FooterComponent, ServiciosComponent, NavbarComponent, HeroComponent, AboutComponent, ButtonComponent]
})
export class HomeComponent {

  private trpc = inject(TrpcService);

  async initBD(){
    try {
      const request = await this.trpc.client.procedures.initializeDatabase.mutate();

      if(request.accomplished){
        Swal.fire({
          icon: "success",
          title: "Exito",
          confirmButtonText: 'Entendido',
          text: "Base de datos inicializada."
        });
      }      

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error desconocido",
        confirmButtonText: 'Entendido',
        text: error + ''
      });      
    }
  }

}
