import { Component, inject } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';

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

        if(request.status == 'success'){
          Swal.fire({
            icon: "success",
            title: "Correo enviado.",
            text: "Revisa tu bandeja de entrada.",
            timer: 10000,
            timerProgressBar: true,
          }).then(
            (result) => {
            this.router.navigate(['/login']);                                
          });
          
        }
      } catch (error) {

        if (error instanceof Error) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message || "Algo ha salido mal."
          });
        } else {

        Swal.fire({
          icon: "error",
          title: "Error desconocido",
          text: "Algo ha salido mal."
          });
        }
      }
    }


  }

}
