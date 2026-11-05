import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Component, inject } from '@angular/core';
import { map } from 'rxjs/operators';
import { combineLatest, Observable } from 'rxjs';
import { HsgStoreService } from '../services/hsg-store.service';

@Component({
  selector: 'custom-hsg-openurl',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hsg-openurl.component.html',
  styleUrl: './hsg-openurl.component.scss',
})
export class HsgOpenurlComponent {
  private hsgStoreService = inject(HsgStoreService);

  private readonly openurl$: Observable<boolean> =
    this.hsgStoreService.checkRouterState$('openurl');

  public readonly noAvailability$: Observable<boolean> =
    this.hsgStoreService.availability$.pipe(
      map((availability) => availability?.includes('no_inventory') ?? false),
    );

  public readonly showText$: Observable<boolean> = combineLatest([
    this.openurl$,
    this.noAvailability$,
  ]).pipe(map(([openurl, noAvailability]) => openurl && noAvailability));

  public readonly isBookOrUnknown$: Observable<boolean> = combineLatest([
    this.hsgStoreService.containsIsbn$,
    this.hsgStoreService.containsIssn$,
  ]).pipe(map(([isbn, issn]) => !!isbn || (!isbn && !issn)));

  public readonly isJournalOrUnknown$: Observable<boolean> = combineLatest([
    this.hsgStoreService.containsIsbn$,
    this.hsgStoreService.containsIssn$,
  ]).pipe(map(([isbn, issn]) => !!issn || (!isbn && !issn)));
}
