import { Component, inject, OnInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { TrpcService } from '../../trpc.service';
import { CommonModule, Location } from '@angular/common';
import Swal from 'sweetalert2';
import { Router, RouterLink } from '@angular/router';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-mail-token',
  imports: [
    ComponentsModule,
    CommonModule,
    RouterLink
  ],
  templateUrl: './mail-token.component.html'
})

export class MailTokenComponent implements OnInit{

  private trpc = inject(TrpcService);
  private email = "";
  data = false;

  constructor(private location: Location,
    private router: Router
  ) {}

  ngOnInit() {
    const stateData = this.location.getState() as StateData;

    if (stateData && (stateData as StateData).email) {
      this.email = (stateData as StateData).email;
      this.data = true;
    }
  }

  async sendEmail(){
    try {
      console.log(this.email);
      const request = await this.trpc.client.procedures.reSendEmailVerification.mutate({email: this.email});
            // console.log(request);
    
            // const users = await this.trpc.client.procedures.findAllUsers.query();
            // console.log(users);
    
          if(request.accomplished == true){
            Swal.fire({
              icon: "success",
              title: "Correo reenviado",
              text: "Verifica tu bandeja de entrada.",
              confirmButtonText: 'Entendido',
              timer: 10000,
              timerProgressBar: true,
              showConfirmButton: false,
              allowOutsideClick: false,
              showCloseButton: false
            });
          }
    
    } catch (error) {
      if (error instanceof TRPCClientError) {
        Swal.fire({
          icon: "error",
          title: "Error",
          confirmButtonText: 'Entendido',
          text: error.message || "Algo ha salido mal."
        }).then(
          () => {
          this.router.navigate(['/Home']);
        });
      } else {
        Swal.fire({
        icon: "error",
        title: "Error desconocido",
        confirmButtonText: 'Entendido',
        text: "Algo ha salido mal."
        });
      }
    }
  }
  
}

interface StateData {
  email: string;
}