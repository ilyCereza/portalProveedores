import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-link',
  imports: [],
  templateUrl: './link.component.html'
})
export class LinkComponent {
  @Input() router = '';
  @Input() link = '';
}
