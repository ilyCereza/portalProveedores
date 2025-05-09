import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-text',
  imports: [],
  templateUrl: './text.component.html'
})
export class TextComponent {
  @Input() mensaje = '';
}
