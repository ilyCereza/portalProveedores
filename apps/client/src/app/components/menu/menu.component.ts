import { Component } from '@angular/core';

import { ComponentsModule } from '../components.module';
import { TitleComponent } from '../title/title.component';
import { LinkComponent } from "../link/link.component";
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu',
  imports: [
    TitleComponent,
    LinkComponent
],
  templateUrl: './menu.component.html'
})
export class MenuComponent {

  constructor(
    private router: Router
  ) { }

}
