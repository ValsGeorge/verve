import { Injectable } from '@angular/core';
import { ContextOption } from 'src/app/components/pop-ups/context-dialog/context-dialog.component';

export interface ContextMenuPosition {
  x: number;
  y: number;
}

@Injectable({
  providedIn: 'root',
})
export class ContextMenuService {
  positionFromEvent(event: MouseEvent): ContextMenuPosition {
    event.preventDefault();
    event.stopPropagation();
    return { x: event.clientX, y: event.clientY };
  }

  buildCategoryMenu(handlers: {
    onAddTask: () => void;
    onEdit: () => void;
    onFilter: () => void;
    onDelete: () => void;
  }): ContextOption[] {
    return [
      { label: 'Add Task', action: handlers.onAddTask, icon: 'plus' },
      {
        label: 'Edit Category',
        action: handlers.onEdit,
        icon: 'pencil_edit_01',
      },
      { label: 'Filter Tasks', action: handlers.onFilter, icon: 'filter' },
      {
        label: 'Delete Category',
        action: handlers.onDelete,
        icon: 'trash',
      },
    ];
  }

  buildTaskMenu(handlers: {
    onEdit: () => void;
    onDelete: () => void;
    onLabels: () => void;
  }): ContextOption[] {
    return [
      { label: 'Edit', action: handlers.onEdit, icon: 'pencil_edit_01' },
      { label: 'Delete', action: handlers.onDelete, icon: 'trash' },
      { label: 'Labels', action: handlers.onLabels, icon: 'label' },
    ];
  }
}
