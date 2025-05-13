import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';

interface NavItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink,ComponentsModule,CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

  navItems: NavItem[] = [
    { label: 'INICIO', path: '/home' },
    { label: 'NOSOTROS', path: '/about-us' },
    { label: 'SERVICIOS', path: '/provider' },
    { label: 'BLOG', path: '/blog' },
    { label: 'CONTACTO', path: '/contact' },
  ];

  registerPath = '/register';
}
