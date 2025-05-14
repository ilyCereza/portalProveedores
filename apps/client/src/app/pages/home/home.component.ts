import { Component } from '@angular/core';
import { FooterComponent } from "../../components/footer/footer.component";
import { ServiciosComponent } from "../../components/servicios/servicios.component";
import { NavbarComponent } from "../../components/navbar/navbar.component";
import { HeroComponent } from "../../components/hero/hero.component";
import { AboutComponent } from "../../components/about/about.component";

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  imports: [FooterComponent, ServiciosComponent, NavbarComponent, HeroComponent, AboutComponent]
})
export class HomeComponent {}
