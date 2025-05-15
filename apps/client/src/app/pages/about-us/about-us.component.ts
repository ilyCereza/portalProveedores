import { Component } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from "../../components/navbar/navbar.component";
import { HeroComponent } from "../../components/hero/hero.component";
import { NosotrosComponent } from "../../components/nosotros/nosotros.component";

@Component({
  selector: 'app-about-us',
  imports: [ComponentsModule, CommonModule, NavbarComponent, HeroComponent, NosotrosComponent],
  templateUrl: './about-us.component.html',
  
})
export class AboutUsComponent {

}
