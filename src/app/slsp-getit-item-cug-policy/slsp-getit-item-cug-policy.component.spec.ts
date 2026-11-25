import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SlspGetitItemCugPolicyComponent } from './slsp-getit-item-cug-policy.component';

describe('SlspGetitItemCugPolicyComponent', () => {
  let component: SlspGetitItemCugPolicyComponent;
  let fixture: ComponentFixture<SlspGetitItemCugPolicyComponent>;
  let store: MockStore;
  let locationItem: HTMLElement;
  let locationContent: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlspGetitItemCugPolicyComponent],
      providers: [
        provideMockStore({
          initialState: { user: { decodedJwt: { userGroup: 'NON_SLSP' } } }
        })
      ]
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(SlspGetitItemCugPolicyComponent);
    component = fixture.componentInstance;

    locationItem = document.createElement('nde-location-item');
    locationContent = document.createElement('div');
    locationContent.className = 'location-content';
    locationItem.appendChild(locationContent);
    document.body.appendChild(locationItem);
    locationItem.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    fixture.destroy();
    locationItem.remove();
  });

  function initializeComponent(userGroup = 'NON_SLSP', itemcategoryname = 'CUG policy'): void {
    component.hostComponent = { item: { itemcategoryname } };
    store.setState({ user: { decodedJwt: { userGroup } } });
    fixture.detectChanges();
  }

  function addPolicyProperty(): HTMLElement {
    const property = document.createElement('div');
    property.className = 'getit-items-brief-property';
    locationContent.appendChild(property);
    return property;
  }

  it('creates', () => {
    expect(component).toBeTruthy();
  });

  it('does not hide the policy for an SLSP patron user group', () => {
    const policy = addPolicyProperty();
    initializeComponent('01');

    expect(policy.style.display).not.toBe('none');
  });

  it('hides the last policy property when a CUG policy applies', () => {
    const firstPolicy = addPolicyProperty();
    const lastPolicy = addPolicyProperty();
    initializeComponent();

    expect(firstPolicy.style.display).not.toBe('none');
    expect(lastPolicy.style.display).toBe('none');
  });

  it('does not start observing when there is no CUG policy', () => {
    const policy = addPolicyProperty();
    initializeComponent('NON_SLSP', '   ');

    expect(policy.style.display).not.toBe('none');
  });

  it('logs observer setup errors without breaking component initialization', () => {
    const observer = jasmine.createSpyObj<MutationObserver>('MutationObserver', ['observe', 'disconnect']);
    observer.observe.and.throwError('observer setup failed');
    spyOn(window, 'MutationObserver').and.returnValue(observer);
    spyOn(console, 'error');

    expect(() => initializeComponent()).not.toThrow();
    expect(console.error).toHaveBeenCalledWith(
      'SlspGetitItemCugPolicyComponent: startMutationObserver',
      jasmine.any(Error)
    );
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('waits for the policy property to appear, then hides it and disconnects observation', async () => {
    initializeComponent();

    const policy = addPolicyProperty();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(policy.style.display).toBe('none');

    const laterPolicy = addPolicyProperty();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(laterPolicy.style.display).not.toBe('none');
  });

  it('disconnects observation when the component is destroyed', async () => {
    initializeComponent();
    fixture.destroy();

    const policy = addPolicyProperty();
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(policy.style.display).not.toBe('none');
  });
});
