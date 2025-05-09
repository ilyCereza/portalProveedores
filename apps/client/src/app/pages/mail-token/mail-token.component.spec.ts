import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MailTokenComponent } from './mail-token.component';

describe('MailTokenComponent', () => {
  let component: MailTokenComponent;
  let fixture: ComponentFixture<MailTokenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MailTokenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MailTokenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
