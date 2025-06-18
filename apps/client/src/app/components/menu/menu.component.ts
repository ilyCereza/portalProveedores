import { Component, inject, Input, OnInit } from '@angular/core';

import { LinkComponent } from "../link/link.component";
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { CookieService } from 'ngx-cookie-service';
import { UserService } from '../../lib/user/user.service';
import { TrpcService } from '../../trpc.service';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-menu',
  imports: [
    LinkComponent,
    RouterLink,
    CommonModule
],
  templateUrl: './menu.component.html'
})
export class MenuComponent implements OnInit {
  @Input() role: string | null = null;

  private trpc = inject(TrpcService);

  email = '';

  routes = [
    {
      name: '',
      route: ''
    }
  ]


  constructor(
    private cookieService: CookieService,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(){
    this.checkLoginSession();

    if(this.role == 'admin'){
      this.routes = [
        {
          name: 'Inicio',
          route: '/dashboardAdmin'
        },        
        {
          name: 'Lista de proveedores',
          route: '/listProvider'
        },
        {
          name: 'Ordenes de compra',
          route: '/purchaseOrders'
        },        
      ];
    }else{
      if(this.role == 'provider'){
          this.routes = [
          {
            name: 'Inicio',
            route: '/dashboardProvider'
          },
          {
            name: 'Ordenes de compra',
            route: '/purchaseOrdersProvider'
          },
        ];
      }
    }
  }

    async checkLoginSession(){
    try {
      await this.userService.requestUserData();

      const data = await this.userService.getUserData();

      if(data.validSession == true && data.email && data.role){
        this.email = data.email;
        this.role = data.role;

      }else{
        this.email = '';

      }
    } catch (error) {
      console.log(error);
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
