import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-input-password',
  imports: [],
  templateUrl: './input-password.component.html',
  styleUrl: './input-password.component.css'
})
export class InputPasswordComponent {
  @Input() placeholder = '';
  @Input() validator = true;
  
  // eslint-disable-next-line no-useless-escape
  @Input() pattern = "(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}";
}
