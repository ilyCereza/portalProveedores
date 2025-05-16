import { Component, inject } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-recover-password',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './recover-password.component.html'
})
export class RecoverPasswordComponent {

  recoveryForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  private trpc = inject(TrpcService);
  
  constructor(private router: Router) {
  }

  async sendRecoveryToken(){
    console.log("Triying to send token");
    const formData = this.recoveryForm.value;

    if(formData.email){
      try {
        const request = await this.trpc.client.procedures.recoverPassword.mutate({email: formData.email});
        // console.log(request);

        if(request && request.accomplished == true){
          Swal.fire({
            icon: "success",
            title: "Correo enviado.",
            text: "Revisa tu bandeja de entrada.",
            confirmButtonText: 'Entendido',
            timer: 10000,
            timerProgressBar: true,
          }).then(
            () => {
            this.router.navigate(['/login']);                                
          });
          
        }
      } catch (error) {

        if (error instanceof TRPCClientError) {
          console.log("A");
          Swal.fire({
            icon: "error",
            title: "Error",
            confirmButtonText: 'Entendido',
            text: error.message || "Algo ha salido mal."
          });
        } else {
        console.log("a");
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

}
