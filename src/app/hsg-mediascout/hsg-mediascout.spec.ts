import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HsgMediascout } from './hsg-mediascout';

describe('HsgMediascout', () => {
  let component: HsgMediascout;
  let fixture: ComponentFixture<HsgMediascout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgMediascout],
    }).compileComponents();

    fixture = TestBed.createComponent(HsgMediascout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
