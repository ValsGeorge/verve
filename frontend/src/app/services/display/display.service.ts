import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewType = 'board' | 'list';
export interface TaskPropertiesVisibility {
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

  private taskPropertiesSubject = new BehaviorSubject<TaskPropertiesVisibility>(
    {
      description: true,
      dueDate: true,
      labels: true,
    }
  );
  taskProperties$ = this.taskPropertiesSubject.asObservable();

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
    const savedTaskProperties = localStorage.getItem('taskProperties');
    if (savedTaskProperties) {
      this.taskPropertiesSubject.next(JSON.parse(savedTaskProperties));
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

  setTaskPropertyVisibility(properties: TaskPropertiesVisibility) {
    this.taskPropertiesSubject.next(properties);
    localStorage.setItem('taskProperties', JSON.stringify(properties));
  }

  getTaskPropertyVisibility(): TaskPropertiesVisibility {
    return this.taskPropertiesSubject.value;
  }
}
