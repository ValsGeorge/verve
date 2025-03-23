import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewType = 'board' | 'list';
export interface TaskAddonVisibility {
  description: boolean;
  dueDate: boolean;
  labels: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class DisplayService {
  private viewTypeSubject = new BehaviorSubject<ViewType>('board');
  viewType$ = this.viewTypeSubject.asObservable();

  private compactViewSubject = new BehaviorSubject<boolean>(false);
  compactView$ = this.compactViewSubject.asObservable();

  private taskAddonsSubject = new BehaviorSubject<TaskAddonVisibility>({
    description: true,
    dueDate: true,
    labels: true,
  });
  taskAddons$ = this.taskAddonsSubject.asObservable();

  constructor() {
    // Try to load saved view type from localStorage
    const savedViewType = localStorage.getItem('viewType') as ViewType;
    if (savedViewType) {
      this.viewTypeSubject.next(savedViewType);
    }

    // Load compact view preference
    const compactView = localStorage.getItem('compactView') === 'true';
    this.compactViewSubject.next(compactView);

    // Load task addon visibility preferences
    const savedTaskAddons = localStorage.getItem('taskAddons');
    if (savedTaskAddons) {
      this.taskAddonsSubject.next(JSON.parse(savedTaskAddons));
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

  setTaskAddonVisibility(addons: TaskAddonVisibility) {
    this.taskAddonsSubject.next(addons);
    localStorage.setItem('taskAddons', JSON.stringify(addons));
  }

  getTaskAddonVisibility(): TaskAddonVisibility {
    return this.taskAddonsSubject.value;
  }
}
