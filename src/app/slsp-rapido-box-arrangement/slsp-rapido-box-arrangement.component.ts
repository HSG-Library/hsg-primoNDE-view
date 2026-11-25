import { Component, DestroyRef, Input, Renderer2, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'custom-slsp-rapido-box-arrangement',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './slsp-rapido-box-arrangement.component.html',
  styleUrl: './slsp-rapido-box-arrangement.component.scss'
})
export class SlspRapidoBoxArrangementComponent {
  private readonly renderer = inject(Renderer2);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  @Input() hostComponent!: any;
  public noOfferLine2: HTMLElement | null = null;
  public titleLabel: string = '';
  public physicalWithoutTerms: boolean = false;
  public physicalTileType: string = '';
  public physicalJournalLine3: HTMLElement | null = null;

  ngOnInit(): void {
    this.physicalTileType = this.hostComponent.ngrsOfferComponent.tileType;
    this.physicalWithoutTerms = this.hostComponent.ngrsOfferComponent.isPhysicalWithoutTerms;

    this.noOfferLine2 = document.querySelector('span[data-qa="rapido.tiles.physicalWithoutTermsTileLine2"]');
    this.physicalJournalLine3 = document.querySelector('span[data-qa="rapido.tiles.physicalJournalLine2"]');

    if (this.physicalTileType !== 'RapidoPhysicalTile') {
      return;
    }

    const targets = [
      this.physicalJournalLine3?.parentNode ? this.physicalJournalLine3 : null,
      this.physicalWithoutTerms && this.noOfferLine2?.parentNode ? this.noOfferLine2 : null
    ].filter((target): target is HTMLElement => target !== null);

    if (!targets.length) {
      return;
    }

    const titleElements = new Map<HTMLElement, HTMLElement>();
    this.translate.stream('rapido.tiles.physical.best_offer.line_1')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((translated: string) => {
        this.titleLabel = translated;

        for (const target of targets) {
          const parent = target.parentNode;
          if (!parent) {
            continue;
          }

          let titleElement = titleElements.get(target);
          if (!titleElement) {
            const createdTitleElement: HTMLElement = this.renderer.createElement('div');
            this.renderer.addClass(createdTitleElement, 'slsp-rapido-title-copy');
            this.renderer.addClass(createdTitleElement, 'nde-ngrs-offer-drawer-dark-text');
            this.renderer.addClass(createdTitleElement, 'ng-star-inserted');
            this.renderer.insertBefore(parent, createdTitleElement, target);
            titleElement = createdTitleElement;
            titleElements.set(target, titleElement);
          }
          this.renderer.setProperty(titleElement, 'innerText', this.titleLabel);
        }
      });
  }
}
