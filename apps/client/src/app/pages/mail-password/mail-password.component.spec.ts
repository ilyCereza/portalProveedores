import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MailPasswordComponent } from './mail-password.component';

describe('MailPasswordComponent', () => {
  let component: MailPasswordComponent;
  let fixture: ComponentFixture<MailPasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MailPasswordComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MailPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
