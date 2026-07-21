import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HsgOpenurlComponent } from './hsg-openurl.component';

describe('HsgOpenurlComponent', () => {
  let component: HsgOpenurlComponent;
  let fixture: ComponentFixture<HsgOpenurlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgOpenurlComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HsgOpenurlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
