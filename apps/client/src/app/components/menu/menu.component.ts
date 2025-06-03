import { Component, Input, OnInit } from '@angular/core';

import { LinkComponent } from "../link/link.component";
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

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

  routes = [
    {
      name: '',
      route: ''
    }
  ]

  constructor(
    private router: Router
  ) { 
    
  }

  ngOnInit(){
    if(this.role == 'admin'){
      this.routes = [
        {
          name: 'Inicio',
          route: ''
        },
        {
          name: 'Lista de proveedores',
          route: '/listProvider'
        }
      ];
    }else{
      if(this.role == 'provider'){
          this.routes = [
          {
            name: 'Inicio',
            route: ''
          },
          {
            name: 'Formulario de verificacion',
            route: '/formProvider'
          }
        ];
      }
    }
  }

}
