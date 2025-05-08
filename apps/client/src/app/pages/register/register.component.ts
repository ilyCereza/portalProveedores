import { Component, inject } from '@angular/core';
import { TrpcService } from '../../trpc.service';
import { ComponentsModule } from '../../components/components.module';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [RouterModule, ComponentsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private trpc = inject(TrpcService);

}
