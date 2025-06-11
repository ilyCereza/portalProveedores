import { Component, inject } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import { CookieService } from 'ngx-cookie-service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-login',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  private trpc = inject(TrpcService);

  loginForm = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  constructor(
    private router: Router,
    private cookieService: CookieService
  ) {}

  async tryLogin(){
    console.log("Login attemp");
    const formData = this.loginForm.value;
    
    if(formData.email && formData.password){
        const userData = {
        email: formData.email,
        password: formData.password
      };

      try {
        const request = await this.trpc.client.procedures.loginUser.mutate(userData);

        if(request.accomplished == true){
          // this.router.navigate(['/mailToken']);
          console.log("Login exitoso");
          
          const expirationDate = new Date();
          expirationDate.setMinutes(expirationDate.getMinutes() + 60);

          this.cookieService.set('sessionToken', request.token, expirationDate);

          console.log("a");
          
          if(!request.user.roles.rol){
            console.log("No rol");
          }else{
            if(request.user.roles.rol == 'admin'){
              console.log("admin");
              this.router.navigate(['/dashboardAdmin']);
            }else{
              if(request.user.roles.rol == 'provider'){
                if(request.user.providers?.verified){
                  console.log("verified provider");
                  this.router.navigate(['/dashboardProvider']);
                }else{
                  if(request.user.providers?.company === null && request.user.providers.id_sae === null && request.user.providers.verified === false){
                    console.log("invalid provider");
                    this.router.navigate(['/formProvider']);
                  }else{
                    console.log("waiting verification provider");
                    this.router.navigate(['/waitingVerification']);
                  }
                }
              }
            }
          }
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
        // console.log(error);
      }
    }
  }
}
