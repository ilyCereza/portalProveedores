import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router'; 
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { UserService } from '../../lib/user/user.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [RouterLink,ComponentsModule,CommonModule],
})
export class NavbarComponent implements OnInit {
  navItems = [
    { label: 'INICIO', path: '/inicio' },
    { label: 'NOSOTROS', path: '/nosotros' },
    { label: 'SERVICIOS', path: '/servicios' },
    { label: 'BLOG', path: '/blog' },
    { label: 'CONTACTO', path: '/contacto' }
  ];

  registerPath = '/registro';
  
  session = false;
  email = ''; 

  constructor(
    private cookieService: CookieService,
    private userService: UserService
  ) { }

  ngOnInit(){
    console.log("a");
    this.checkLoginSession();
  }

  async checkLoginSession(){
    try {
      await this.userService.requestUserData();

      const data = this.userService.getUserData();

      if(data.validSession == true && data.email){
        this.session = true;
        this.email = data.email;
      }
    } catch (error) {
      console.log("Error");
    }
  }

}
