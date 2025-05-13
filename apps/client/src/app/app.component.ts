import { RouterModule } from '@angular/router';
import { Component} from '@angular/core';
import { ComponentsModule } from './components/components.module';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [RouterModule,
    ComponentsModule,
    ReactiveFormsModule
  ],
  selector: 'app-root', // Make sure this matches your project's root selector
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
}
