import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router'; 
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { UserService } from '../../lib/user/user.service';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [RouterLink,ComponentsModule,CommonModule],
})
export class NavbarComponent implements OnInit {
  navItems = [
    { label: 'INICIO', path: '/home' },
    { label: 'NOSOTROS', path: '/about-us' },
    { label: 'SERVICIOS', path: '/servicios' },
    { label: 'BLOG', path: '/blog' },
    { label: 'CONTACTO', path: '/contacto' }
  ];

  private trpc = inject(TrpcService);

  registerPath = '/login';
  
  session = false;
  email = ''; 

  constructor(
    private cookieService: CookieService,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(){
    console.log("a");
    this.checkLoginSession();
  }

  async checkLoginSession(){
    try {
      await this.userService.requestUserData();

      const data = await this.userService.getUserData();

      if(data.validSession == true && data.email){
        this.session = true;
        this.email = data.email;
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

}
