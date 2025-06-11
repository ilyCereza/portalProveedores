import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router'; 
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { UserService } from '../../lib/user/user.service';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';
import { Provider } from 'shared/src/lib/interfaces/bdProcedures';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [RouterLink,ComponentsModule,CommonModule],
})
export class NavbarComponent implements OnInit {
  navItems = [
    { label: 'INICIO', path: '' },
    { label: 'NOSOTROS', path: '/about-us' },
  ];

  private trpc = inject(TrpcService);

  registerPath = '/login';
  
  session = false;
  email = ''; 
  role = '';
  provider: Provider = {
    id: 0,
    id_sae: null,
    company: null,
    verified: false
  };

  constructor(
    private cookieService: CookieService,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(){
    this.checkLoginSession();
  }

  async checkLoginSession(){
    try {
      await this.userService.requestUserData();

      const data = await this.userService.getUserData();

      if(data.validSession == true && data.email && data.role){
        this.session = true;
        this.email = data.email;
        this.role = data.role;

        if(data.provider){
          this.provider = data.provider;
        }
      }else{
        this.session = false;
        this.email = '';

      }
    } catch (error) {
      console.log("No hay usuario");
    }
  }

  async logout(){
    try {
      const request = await this.trpc.client.procedures.logoutUser.mutate({
        email: this.email
      });

      if(request.accomplished === true){
        this.cookieService.delete('sessionToken');
        this.userService.deleteUserData();
        this.session = false;
        this.email = '';
        
        const currentUrl = this.router.url;
        
        this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
          this.router.navigate([currentUrl]);
        });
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

  goToDashboard(){
    console.log('role:' + this.role);
            if(this.role == 'admin'){
              console.log("admin");
              this.router.navigate(['/dashboardAdmin']);
            }else{
              if(this.role == 'provider'){
                if(this.provider.verified){
                  console.log("verified provider");
                  this.router.navigate(['/dashboardProvider']);
                }else{
                  if(this.provider.company === null && this.provider.id_sae === null && this.provider.verified === false){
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
