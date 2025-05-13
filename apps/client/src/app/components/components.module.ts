import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from './button/button.component';
import { TitleComponent } from './title/title.component';
import { SubtitleComponent } from './subtitle/subtitle.component';
import { TextComponent } from './text/text.component';
import { LinkComponent } from './link/link.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent,
    ReactiveFormsModule  
  ],
  exports: [
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent,
    ReactiveFormsModule
  ]

})
export class ComponentsModule { }
