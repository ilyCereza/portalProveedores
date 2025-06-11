import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../../../lib/user/user.service';
import { Provider } from 'shared/src/lib/interfaces/bdProcedures';
import { ComponentsModule } from '../../../components/components.module';
import { Router, RouterLink } from '@angular/router';
import { TrpcService } from '../../../trpc.service';
import { TRPCClientError } from '@trpc/client';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-waiting-verification',
  imports: [
    ComponentsModule,
    RouterLink
  ],
  templateUrl: './waiting-verification.component.html'
})
export class WaitingVerificationComponent implements OnInit {

  private trpc = inject(TrpcService);

  provider: Provider = {
    id: 0,
    id_sae: null,
    company: null,
    verified: false
  };

  email = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(){
    this.getData();
  }

  async getData(){
    try {
      await this.userService.requestUserData();
      const data = this.userService.getUserData();

      if(data.validSession && data.provider && data.email){
        this.provider = data.provider;
        this.email = data.email;
      }

    } catch (error) {
      console.log(error);
    }
  }

  async deleteProvider (){
    try {
      const request = await this.trpc.client.procedures.deleteProviderRequest.mutate({
        email: this.email
      });

      if(request.accomplished){
        Swal.fire({
          icon: "success",
          title: 'Solicitud anterior eliminada',
          text: 'Ahora puedes realizar una nueva solicitud.',
          timer: 10000,
          timerProgressBar: true,
          confirmButtonText: 'Entendido',
        }).then(
          () => {
            this.router.navigate(['/formProvider']);
          }
        );
      }

    } catch (error) {
      if (error instanceof TRPCClientError) {
        Swal.fire({
          icon: "error",
          title: "Error",
          confirmButtonText: 'Entendido',
          text: error.message || "Algo ha salido mal."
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
