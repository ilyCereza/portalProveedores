import { Component, inject, OnInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TrpcService } from '../../trpc.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-verify-account',
  imports: [
    ComponentsModule,
    CommonModule,
    RouterModule
  ],
  templateUrl: './verify-account.component.html'
})
export class VerifyAccountComponent implements OnInit  {
  state = "Presiona el boton";
  verifiedUser = false;
  working = false;
  token = "";
  verifiedToken = false;

  private trpc = inject(TrpcService);

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('activation_token') || "";
    
    this.checkExistingToken();
  }

  async checkExistingToken(){
    try {
      if(this.token != ""){
        const verifyToken = await this.trpc.client.procedures.verifyExistingToken.mutate({
        token: this.token
        });

        if(verifyToken.status){
          this.verifiedToken = true;
        }
      }

    } catch (error) {
      console.log(error);
    }
  }

  async verifyToken(token: string){

    if(this.working == false){
      this.working = true;

      try {
        const request = await this.trpc.client.procedures.verifyAccount.mutate({
        token: token
        });

        if(request.status == 'success'){
          this.verifiedUser = true;
          this.state = "Usuario verificado correctamente";
        
          Swal.fire({
            icon: "success",
            title: "Verificacion completada",
            text: "Ahora puedes iniciar sesion.",
            confirmButtonText: 'Entendido',
            timer: 10000,
            timerProgressBar: true,
          }).then(
          () => {
            this.router.navigate(['/login']);
          });
        }        
        
      } catch (error) {
        if (error instanceof Error) {
          Swal.fire({
          icon: "error",
          title: "Error" + error.message,
          confirmButtonText: 'Entendido',
          timer: 10000,
          timerProgressBar: true,
          showConfirmButton: false,
          text: error.message || "Algo ha salido mal."
          }).then(
            () => {
              if(error.cause == "user" || error.cause == "expires null" || error.cause == "expires invalid"){
                  this.router.navigate(['/home']);
              }
            }
          );

        }else{
          if(error instanceof TRPCClientError){
            Swal.fire({
              icon: "error",
              title: "Error",
              confirmButtonText: 'Entendido',
              text: error.message || "Algo ha salido mal."
            });
          }else{
              Swal.fire({
              icon: "error",
              title: "Error",
              confirmButtonText: 'Entendido',
              timer: 10000,
              timerProgressBar: true,
              showConfirmButton: false,
              text: "Algo ha salido mal."
            });
          }
        }

        this.state = "Error durante la verificacion";
        
      }
    }
  }

}
