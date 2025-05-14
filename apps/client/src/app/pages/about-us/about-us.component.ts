import { Component } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about-us',
  imports: [ComponentsModule,CommonModule],
  templateUrl: './about-us.component.html',
  
})
export class AboutUsComponent {

}
