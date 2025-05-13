import { Component, inject } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';

@Component({
  selector: 'app-recover-password',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './recover-password.component.html'
})
export class RecoverPasswordComponent {

  recoveryForm = new FormGroup({
    email: new FormControl('', Validators.required)
  });

  private trpc = inject(TrpcService);

  async sendRecoveryToken(){
    console.log("Triying to send token");
    const formData = this.recoveryForm.value;

    if(formData.email){
      try {
        const request = await this.trpc.client.procedures.recoverPassword.mutate({email: formData.email});
        console.log(request);

        if(request == true){
          alert("Correo enviado");
        }
      } catch (error) {
        console.log(error);
      }
    }


  }

}
