import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewType = 'board' | 'list';
export type SortType = 'none' | 'dueDate' | 'labels' | 'owner' | 'completed';

@Injectable({
  providedIn: 'root',
})
export class DisplayService {
  private viewTypeSubject = new BehaviorSubject<ViewType>('board');
  viewType$ = this.viewTypeSubject.asObservable();

  private compactViewSubject = new BehaviorSubject<boolean>(false);
  compactView$ = this.compactViewSubject.asObservable();

  private sortTypeSubject = new BehaviorSubject<SortType>('none');
  sortType$ = this.sortTypeSubject.asObservable();

  constructor() {
    // Try to load saved view type from localStorage
    const savedViewType = localStorage.getItem('viewType') as ViewType;
    if (savedViewType) {
      this.viewTypeSubject.next(savedViewType);
    }

    // Load compact view preference
    const compactView = localStorage.getItem('compactView') === 'true';
    this.compactViewSubject.next(compactView);

    // Load sort type preference
    const savedSortType = localStorage.getItem('sortType') as SortType;
    if (savedSortType) {
      this.sortTypeSubject.next(savedSortType);
    }
  }

  setViewType(type: ViewType) {
    this.viewTypeSubject.next(type);
    localStorage.setItem('viewType', type);
  }

  getViewType(): ViewType {
    return this.viewTypeSubject.value;
  }

  setCompactView(isCompact: boolean) {
    this.compactViewSubject.next(isCompact);
    localStorage.setItem('compactView', isCompact.toString());
  }

  getCompactView(): boolean {
    return this.compactViewSubject.value;
  }

  setSortType(type: SortType) {
    this.sortTypeSubject.next(type);
    localStorage.setItem('sortType', type);
  }

  getSortType(): SortType {
    return this.sortTypeSubject.value;
  }
}
