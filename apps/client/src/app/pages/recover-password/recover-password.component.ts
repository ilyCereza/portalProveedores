import { Component } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recover-password',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './recover-password.component.html'
})
export class RecoverPasswordComponent {

}
