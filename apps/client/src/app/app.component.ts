import { GreetingDisplayComponent } from '../lib/greating-display/greeting-display';
import { Component } from '@angular/core';

@Component({
  standalone: true,
  imports: [GreetingDisplayComponent],
  selector: 'app-root', // Make sure this matches your project's root selector
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {}
