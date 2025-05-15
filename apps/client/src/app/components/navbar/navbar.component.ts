import { Component } from '@angular/core';
import { RouterLink } from '@angular/router'; 
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [RouterLink,ComponentsModule,CommonModule],
})
export class NavbarComponent {
  navItems = [
    { label: 'INICIO', path: '/inicio' },
    { label: 'NOSOTROS', path: '/nosotros' },
    { label: 'SERVICIOS', path: '/servicios' },
    { label: 'BLOG', path: '/blog' },
    { label: 'CONTACTO', path: '/contacto' }
  ];

  registerPath = '/registro';
  
}
