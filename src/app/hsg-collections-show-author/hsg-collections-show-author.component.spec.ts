import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PnxDoc } from '../models/hsg.models';
import {
  HsgCollectionsShowAuthorComponent,
  getAuthorNames,
} from './hsg-collections-show-author.component';

function pnxWith(addata: NonNullable<PnxDoc['pnx']>['addata']): PnxDoc['pnx'] {
  return { addata };
}

describe('getAuthorNames', () => {
  it('returns the authors', () => {
    expect(getAuthorNames(pnxWith({ au: ['Muster, Max'] }))).toEqual([
      'Muster, Max',
    ]);
  });

  it('prefers authors over contributors', () => {
    expect(
      getAuthorNames(
        pnxWith({ au: ['Muster, Max'], addau: ['Muster, Erika'] }),
      ),
    ).toEqual(['Muster, Max']);
  });

  it('falls back to contributors', () => {
    expect(getAuthorNames(pnxWith({ addau: ['Muster, Erika'] }))).toEqual([
      'Muster, Erika',
    ]);
    expect(
      getAuthorNames(pnxWith({ au: [], addau: ['Muster, Erika'] })),
    ).toEqual(['Muster, Erika']);
  });

  it('returns an empty list without data', () => {
    expect(getAuthorNames(undefined)).toEqual([]);
    expect(getAuthorNames(pnxWith({}))).toEqual([]);
  });
});

describe('HsgCollectionsShowAuthorComponent', () => {
  let fixture: ComponentFixture<HsgCollectionsShowAuthorComponent>;
  let component: HsgCollectionsShowAuthorComponent;

  function render(
    addata: NonNullable<PnxDoc['pnx']>['addata'],
  ): HTMLElement | null {
    component.hostComponent = { item: { pnx: { addata } } };
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.hsg-collections-show-author');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsgCollectionsShowAuthorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HsgCollectionsShowAuthorComponent);
    component = fixture.componentInstance;
  });

  it('shows nothing without author', () => {
    expect(render({})).toBeNull();
  });

  it('joins up to three authors with "; "', () => {
    const element = render({ au: ['A, A', 'B, B', 'C, C'] });
    expect(element?.textContent?.trim()).toBe('A, A; B, B; C, C');
    expect(component.allAuthors()).toBe('A, A; B, B; C, C');
  });

  it('cuts after three authors and keeps the full list in the title', () => {
    const element = render({ au: ['A, A', 'B, B', 'C, C', 'D, D'] });
    expect(element?.textContent).toContain('A, A; B, B; C, C');
    expect(element?.textContent).not.toContain('D, D');
    expect(element?.textContent).toContain('…');
    expect(component.allAuthors()).toBe('A, A; B, B; C, C; D, D');
    expect(element?.getAttribute('title')).toBe('A, A; B, B; C, C; D, D');
  });
});
