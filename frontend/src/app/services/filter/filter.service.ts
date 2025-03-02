import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FilterGroup } from 'src/app/models/filter.model';
@Injectable({
  providedIn: 'root',
})
export class FilterService {
  filters: FilterGroup[] = [];
  private filterSubject = new BehaviorSubject<FilterGroup[]>([]);
  filter$ = this.filterSubject.asObservable();
  constructor() {}

  addFilter(filters: FilterGroup[]) {
    this.filters = [...filters];
    this.filterSubject.next(this.filters);
    console.log('this.filters: ', this.filters);
  }

  removeFilter(filter: FilterGroup) {
    this.filters = this.filters.filter((f) => f !== filter);
    this.filterSubject.next(this.filters);
  }

  clearFilters() {
    this.filters = [];
    this.filterSubject.next(this.filters);
  }

  getFilters() {
    return this.filters;
  }
}
