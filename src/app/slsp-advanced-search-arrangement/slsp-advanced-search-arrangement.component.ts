import { AfterViewInit, Component, OnDestroy } from '@angular/core';

@Component({
  selector: 'custom-slsp-advanced-search-arrangement',
  standalone: true,
  imports: [],
  templateUrl: './slsp-advanced-search-arrangement.component.html',
  styleUrl: './slsp-advanced-search-arrangement.component.scss'
})
export class SlspAdvancedSearchArrangementComponent {
  private observer?: MutationObserver;
  private observedContainer?: HTMLElement;
  private animationFrameId?: number;
  private readonly sectionClassName = 'slsp-advanced-search-section';
  private readonly subtitleClassName = 'advanced-search-sub-title';
  private isGrouping = false;
  private regroupScheduled = false;

  ngAfterViewInit(): void {
    this.groupAdvancedSearchSections();
    this.observeDomForAdvancedSearchChanges();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.observedContainer = undefined;

    if (this.animationFrameId !== undefined) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = undefined;
    }
  }

  private observeDomForAdvancedSearchChanges(): void {
    if (this.observer) {
      return;
    }

    if (!this.observedContainer) {
      return;
    }

    this.observer = new MutationObserver(() => {
      this.scheduleGrouping();
    });

    this.observer.observe(this.observedContainer, {
      childList: true,
      subtree: true
    });
  }

  private groupAdvancedSearchSections(): void {
    if (this.isGrouping) {
      return;
    }

    this.isGrouping = true;

    try {
      const subtitles = Array.from(document.querySelectorAll<HTMLElement>(`.${this.subtitleClassName}`))
        .filter((subtitle) => !subtitle.closest(`.${this.sectionClassName}`));

      if (!subtitles.length) {
        return;
      }

      const containers = new Set<HTMLElement>();
      subtitles.forEach((subtitle) => {
        if (subtitle.parentElement) {
          containers.add(subtitle.parentElement);
        }
      });

      this.observedContainer = containers.values().next().value;

      containers.forEach((container) => this.groupContainer(container));
    } finally {
      this.isGrouping = false;
    }
  }

  private groupContainer(container: HTMLElement): void {
    const directSubtitleChildren = Array.from(container.children).filter(
      (child) => child.classList.contains(this.subtitleClassName)
    );

    if (!directSubtitleChildren.length) {
      return;
    }

    for (const subtitleElement of directSubtitleChildren) {
      if (subtitleElement.parentElement !== container) {
        continue;
      }

      const section = document.createElement('section');
      section.classList.add(this.sectionClassName);
      section.setAttribute('role', 'group');

      container.insertBefore(section, subtitleElement);
      section.appendChild(subtitleElement);

      let nextSibling: ChildNode | null = section.nextSibling;
      while (nextSibling && !this.isSubtitleNode(nextSibling)) {
        const nodeToMove = nextSibling;
        nextSibling = nextSibling.nextSibling;
        section.appendChild(nodeToMove);
      }
    }
  }

  private isSubtitleNode(node: ChildNode): boolean {
    return node.nodeType === Node.ELEMENT_NODE
      && (node as HTMLElement).classList.contains(this.subtitleClassName);
  }

  private scheduleGrouping(): void {
    if (this.regroupScheduled) {
      return;
    }

    this.regroupScheduled = true;
    this.animationFrameId = requestAnimationFrame(() => {
      this.animationFrameId = undefined;
      this.regroupScheduled = false;
      this.groupAdvancedSearchSections();
    });
  }
}
