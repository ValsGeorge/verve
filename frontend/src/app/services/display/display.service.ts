import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewType = 'board' | 'list';
export type BackgroundType = 'default' | 'color' | 'image';
export interface TaskPropertiesVisibility {
  description: boolean;
  dueDate: boolean;
  labels: boolean;
  members: boolean;
  timeSpent: boolean;
}

export interface BackgroundSettings {
  type: BackgroundType;
  color?: string;
  imageUrl?: string;
}

export interface DisplaySettings {
  viewType: ViewType;
  compactView: boolean;
  taskProperties: TaskPropertiesVisibility;
  background?: BackgroundSettings;
}

@Injectable({
  providedIn: 'root',
})
export class DisplayService {
  private displaySettingsSubject = new BehaviorSubject<{
    [boardId: string]: DisplaySettings;
  }>({});
  displaySettings$ = this.displaySettingsSubject.asObservable();

  constructor() {
    // Try to load saved display settings from localStorage
    const savedSettings = localStorage.getItem('displaySettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        // Ensure each board has valid settings
        Object.keys(parsedSettings).forEach((boardId) => {
          if (!parsedSettings[boardId]) {
            parsedSettings[boardId] = this.getDefaultSettings();
          }
        });
        this.displaySettingsSubject.next(parsedSettings);
      } catch (error) {
        console.error('Error parsing display settings:', error);
        this.displaySettingsSubject.next({});
      }
    }
  }

  getDefaultSettings(): DisplaySettings {
    return {
      viewType: 'board',
      compactView: false,
      taskProperties: {
        description: true,
        dueDate: true,
        labels: true,
        members: true,
        timeSpent: true,
      },
      background: {
        type: 'default',
      },
    };
  }

  private getBoardSettings(boardId: string): DisplaySettings {
    if (!boardId) {
      console.warn('No boardId provided to getBoardSettings');
      return this.getDefaultSettings();
    }
    const settings = this.displaySettingsSubject.value[boardId];
    return settings || this.getDefaultSettings();
  }

  private saveSettings(boardId: string, settings: DisplaySettings) {
    if (!boardId) {
      console.warn('No boardId provided to saveSettings');
      return;
    }
    const allSettings = { ...this.displaySettingsSubject.value };
    allSettings[boardId] = { ...settings };
    this.displaySettingsSubject.next(allSettings);
    localStorage.setItem('displaySettings', JSON.stringify(allSettings));
  }

  setViewType(type: ViewType, boardId: string) {
    const settings = this.getBoardSettings(boardId);
    this.saveSettings(boardId, { ...settings, viewType: type });
  }

  getViewType(boardId: string): ViewType {
    return this.getBoardSettings(boardId).viewType;
  }

  setCompactView(isCompact: boolean, boardId: string) {
    const settings = this.getBoardSettings(boardId);
    this.saveSettings(boardId, { ...settings, compactView: isCompact });
  }

  getCompactView(boardId: string): boolean {
    return this.getBoardSettings(boardId).compactView;
  }

  setTaskPropertyVisibility(
    properties: TaskPropertiesVisibility,
    boardId: string
  ) {
    const settings = this.getBoardSettings(boardId);
    this.saveSettings(boardId, { ...settings, taskProperties: properties });
  }

  getTaskPropertyVisibility(boardId: string): TaskPropertiesVisibility {
    return this.getBoardSettings(boardId).taskProperties;
  }

  setBackground(background: BackgroundSettings, boardId: string) {
    const settings = this.getBoardSettings(boardId);
    this.saveSettings(boardId, { ...settings, background });
  }

  getBackground(boardId: string): BackgroundSettings {
    return this.getBoardSettings(boardId).background || { type: 'default' };
  }
}
