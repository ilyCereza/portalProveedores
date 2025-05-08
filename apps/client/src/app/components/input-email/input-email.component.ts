import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-input-email',
  imports: [],
  templateUrl: './input-email.component.html',
  styleUrl: './input-email.component.css'
})
export class InputEmailComponent {
  @Input() placeholder = '';
}
