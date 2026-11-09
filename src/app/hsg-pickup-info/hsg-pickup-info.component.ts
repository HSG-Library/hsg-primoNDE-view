import { AsyncPipe } from '@angular/common';
import {
  Component,
  Injector,
  Input,
  OnInit,
  Signal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs';
import { RequestFormHostComponent } from '../models/hsg.models';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';
import { HsgStoreService } from '../services/hsg-store.service';
import {
  SGKBV_PICKUP_LOCATION_PREFIX,
  SGSBI_LIBRARY_CODE,
} from './hsg-pickup-info.config';

export function needsPickupInfo(
  pickupLocation: unknown,
  holdingLibraryCodes: string[],
): boolean {
  const isSgkbvPickupLocation =
    typeof pickupLocation === 'string' &&
    pickupLocation.startsWith(SGKBV_PICKUP_LOCATION_PREFIX);
  return (
    isSgkbvPickupLocation && !holdingLibraryCodes.includes(SGSBI_LIBRARY_CODE)
  );
}

@Component({
  selector: 'custom-hsg-pickup-info',
  standalone: true,
  imports: [AsyncPipe, SafeTranslatePipe],
  templateUrl: './hsg-pickup-info.component.html',
  styleUrl: './hsg-pickup-info.component.scss',
  // Stable class for the CSS in custom.css that moves the hint below the dialog title
  host: { class: 'hsg-pickup-info-host' },
})
export class HsgPickupInfoComponent implements OnInit {
  @Input() public hostComponent: RequestFormHostComponent = {};

  public showInfo: Signal<boolean> = signal(false);

  private readonly injector = inject(Injector);
  private readonly hsgStoreService = inject(HsgStoreService);

  public ngOnInit(): void {
    const form = this.hostComponent?.form;
    if (!form?.valueChanges) {
      return;
    }
    // The pickup location can be changed in the form, so follow the form value.
    // hostComponent is only available here, so toSignal() needs the injector explicitly.
    const pickupLocation = toSignal(
      form.valueChanges.pipe(
        startWith(form.value),
        map((formValue) => formValue?.pickupLocation),
      ),
      { initialValue: undefined, injector: this.injector },
    );
    // The request form has no location of its own (title-level request), so
    // check the holdings of the record like the old view did
    this.showInfo = computed(() =>
      needsPickupInfo(
        pickupLocation(),
        this.hsgStoreService.fullDisplayHoldingLibraryCodes(),
      ),
    );
  }
}
