import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewType = 'board' | 'list';

@Injectable({
  providedIn: 'root',
})
export class DisplayService {
  private viewTypeSubject = new BehaviorSubject<ViewType>('board');
  viewType$ = this.viewTypeSubject.asObservable();

  constructor() {
    // Try to load saved view type from localStorage
    const savedViewType = localStorage.getItem('viewType') as ViewType;
    if (savedViewType) {
      this.viewTypeSubject.next(savedViewType);
    }
  }

  setViewType(type: ViewType) {
    this.viewTypeSubject.next(type);
    localStorage.setItem('viewType', type);
  }

  getViewType(): ViewType {
    return this.viewTypeSubject.value;
  }
}
