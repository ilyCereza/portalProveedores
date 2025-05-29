import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from './button/button.component';
import { TitleComponent } from './title/title.component';
import { SubtitleComponent } from './subtitle/subtitle.component';
import { TextComponent } from './text/text.component';
import { LinkComponent } from './link/link.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from './menu/menu.component';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent,
    ReactiveFormsModule,
    MenuComponent
  ],
  exports: [
    ButtonComponent,
    TitleComponent,
    SubtitleComponent,
    TextComponent,
    LinkComponent,
    ReactiveFormsModule,
    MenuComponent
  ]

})
export class ComponentsModule { }
