import { RouterModule } from '@angular/router';
import { Component} from '@angular/core';
import { ComponentsModule } from './components/components.module';

@Component({
  standalone: true,
  imports: [RouterModule,
    ComponentsModule
  ],
  selector: 'app-root', // Make sure this matches your project's root selector
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
}
