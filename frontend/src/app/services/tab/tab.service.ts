import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Tab } from 'src/app/models/tabs.model';

@Injectable({
  providedIn: 'root',
})
export class TabService {
  private selectedTabSource = new BehaviorSubject<Tab | null>(null);
  selectedTab$ = this.selectedTabSource.asObservable();

  setSelectedTab(tab: Tab) {
    this.selectedTabSource.next(tab);
  }
}
