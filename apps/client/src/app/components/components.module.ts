import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputEmailComponent } from './input-email/input-email.component';
import { InputPasswordComponent } from './input-password/input-password.component';
import { ButtonComponent } from './button/button.component';
import { TitleComponent } from './title/title.component';
import { SubtitleComponent } from './subtitle/subtitle.component';
import { TextComponent } from './text/text.component';
import { LinkComponent } from './link/link.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    InputEmailComponent,
    InputEmailComponent,
    InputPasswordComponent,
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent  
  ],
  exports: [
    InputEmailComponent,
    InputEmailComponent,
    InputPasswordComponent,
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent
  ]

})
export class ComponentsModule { }
