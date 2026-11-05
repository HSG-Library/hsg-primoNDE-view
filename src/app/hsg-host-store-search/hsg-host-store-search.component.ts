/* eslint-disable no-console, @typescript-eslint/no-explicit-any -- debug tool: walks arbitrary hostComponent/store objects and prints the results to the console on purpose */
import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

// Example usage in console:
// window.hsgHostStoreSearch.search("pickup", { searchMode: "both", searchTarget: "both", caseSensitive: false })

type SearchMode = 'both' | 'key' | 'value';
type SearchTarget = 'both' | 'host' | 'store';
type MatchSource = 'hostComponent' | 'store';

interface SearchResult {
  source: MatchSource;
  path: string;
  matchType: 'key' | 'value';
  valuePreview: string;
}

interface ConsoleSearchOptions {
  searchMode?: SearchMode;
  searchTarget?: SearchTarget;
  caseSensitive?: boolean;
}

interface HostStoreSearchApi {
  search: (query: string, options?: ConsoleSearchOptions) => SearchResult[];
  hostComponent: unknown;
  getStoreSnapshot: () => unknown;
}

declare global {
  interface Window {
    hsgHostStoreSearch?: HostStoreSearchApi;
  }
}

@Component({
  selector: 'custom-hsg-host-store-search',
  standalone: true,
  imports: [],
  templateUrl: './hsg-host-store-search.component.html',
  styleUrl: './hsg-host-store-search.component.scss',
})
export class HsgHostStoreSearchComponent implements OnInit, OnDestroy {
  @Input() public hostComponent: any = {};

  private query = '';
  private searchMode: SearchMode = 'both';
  private searchTarget: SearchTarget = 'both';
  private caseSensitive = false;
  private results: SearchResult[] = [];

  private store = inject<Store<any> | null>(Store as any, { optional: true });
  private storeSnapshot: any = {};
  private storeSubscription?: Subscription;

  public ngOnInit(): void {
    if (this.store) {
      this.storeSubscription = this.store.subscribe((state: any) => {
        this.storeSnapshot = state;
      });
    }

    console.log('[HSG HostStoreSearch] HostComponent:', this.hostComponent);
    console.log(
      '[HSG HostStoreSearch] Console API bereit: window.hsgHostStoreSearch.search("deinSuchbegriff", { searchMode: "both", searchTarget: "both", caseSensitive: false })',
    );

    window.hsgHostStoreSearch = {
      search: (query: string, options?: ConsoleSearchOptions) =>
        this.searchInConsole(query, options),
      hostComponent: this.hostComponent,
      getStoreSnapshot: () => this.storeSnapshot,
    };
  }

  public ngOnDestroy(): void {
    this.storeSubscription?.unsubscribe();

    if (window.hsgHostStoreSearch) {
      delete window.hsgHostStoreSearch;
    }
  }

  public searchInConsole(
    query: string,
    options: ConsoleSearchOptions = {},
  ): SearchResult[] {
    this.query = query ?? '';
    this.searchMode = options.searchMode ?? 'both';
    this.searchTarget = options.searchTarget ?? 'both';
    this.caseSensitive = options.caseSensitive ?? false;

    const trimmedQuery = this.query.trim();

    if (!trimmedQuery) {
      this.results = [];
      console.log(
        '[HSG HostStoreSearch] Leere Query. Keine Suche ausgefuehrt.',
      );
      return this.results;
    }

    const normalizedQuery = this.normalize(trimmedQuery);
    const allResults: SearchResult[] = [];

    if (this.searchTarget === 'both' || this.searchTarget === 'host') {
      allResults.push(
        ...this.findMatches(
          this.hostComponent,
          'hostComponent',
          normalizedQuery,
          'hostComponent',
        ),
      );
    }

    if (this.searchTarget === 'both' || this.searchTarget === 'store') {
      allResults.push(
        ...this.findMatches(
          this.storeSnapshot,
          'store',
          normalizedQuery,
          'store',
        ),
      );
    }

    this.results = allResults;

    console.log('[HSG HostStoreSearch] HostComponent:', this.hostComponent);
    console.log('[HSG HostStoreSearch] Suchparameter:', {
      query: trimmedQuery,
      searchMode: this.searchMode,
      searchTarget: this.searchTarget,
      caseSensitive: this.caseSensitive,
    });
    console.log(`[HSG HostStoreSearch] Treffer: ${this.results.length}`);

    if (this.results.length > 0) {
      console.table(this.results);
    }

    return this.results;
  }

  private findMatches(
    data: unknown,
    currentPath: string,
    normalizedQuery: string,
    source: MatchSource,
    visited: WeakSet<object> = new WeakSet<object>(),
  ): SearchResult[] {
    if (data === null || data === undefined) {
      return [];
    }

    if (typeof data !== 'object') {
      return this.matchValue(data, currentPath, normalizedQuery, source);
    }

    const objectData = data as object;

    if (visited.has(objectData)) {
      return [];
    }

    visited.add(objectData);

    const localResults: SearchResult[] = [];

    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        const itemPath = `${currentPath}[${index}]`;
        localResults.push(
          ...this.findMatches(item, itemPath, normalizedQuery, source, visited),
        );
      });
      return localResults;
    }

    Object.entries(data as Record<string, unknown>).forEach(([key, value]) => {
      const nextPath = `${currentPath}.${key}`;

      if (this.canMatchKey() && this.normalize(key).includes(normalizedQuery)) {
        localResults.push({
          source,
          path: nextPath,
          matchType: 'key',
          valuePreview: this.toPreview(value),
        });
      }

      if (typeof value === 'object' && value !== null) {
        localResults.push(
          ...this.findMatches(
            value,
            nextPath,
            normalizedQuery,
            source,
            visited,
          ),
        );
      } else {
        localResults.push(
          ...this.matchValue(value, nextPath, normalizedQuery, source),
        );
      }
    });

    return localResults;
  }

  private matchValue(
    value: unknown,
    path: string,
    normalizedQuery: string,
    source: MatchSource,
  ): SearchResult[] {
    if (!this.canMatchValue()) {
      return [];
    }

    if (value === null || value === undefined) {
      return [];
    }

    const valueString = this.normalize(String(value));

    if (!valueString.includes(normalizedQuery)) {
      return [];
    }

    return [
      {
        source,
        path,
        matchType: 'value',
        valuePreview: this.toPreview(value),
      },
    ];
  }

  private canMatchKey(): boolean {
    return this.searchMode === 'both' || this.searchMode === 'key';
  }

  private canMatchValue(): boolean {
    return this.searchMode === 'both' || this.searchMode === 'value';
  }

  private normalize(value: string): string {
    return this.caseSensitive ? value : value.toLowerCase();
  }

  private toPreview(value: unknown): string {
    if (typeof value === 'string') {
      return value;
    }

    try {
      const serialized = JSON.stringify(value);
      return serialized.length > 200
        ? `${serialized.slice(0, 200)}...`
        : serialized;
    } catch {
      return String(value);
    }
  }
}
