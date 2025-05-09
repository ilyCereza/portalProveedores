import { Component } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {

}
