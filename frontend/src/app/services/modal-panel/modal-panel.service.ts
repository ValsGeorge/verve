import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  SlideDirection,
  PanelContent,
} from '../../components/modal-panel/modal-panel.component';

export interface ModalPanelConfig {
  visible: boolean;
  direction: SlideDirection;
  content: PanelContent;
  width?: string;
  height?: string;
  customContent?: any;
  showOverlay?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ModalPanelService {
  private panelState = new BehaviorSubject<ModalPanelConfig>({
    visible: false,
    direction: 'left',
    content: 'navbar',
    width: 'w-80',
    height: 'h-full',
    showOverlay: true,
    closeOnOverlayClick: true,
    closeOnEscape: true,
  });

  constructor() {}

  getPanelState(): Observable<ModalPanelConfig> {
    return this.panelState.asObservable();
  }

  openNavbar(direction: SlideDirection = 'right'): void {
    const newState: ModalPanelConfig = {
      visible: true,
      direction,
      content: 'navbar' as PanelContent,
      width: 'w-80',
      height: 'h-full',
      showOverlay: true,
      closeOnOverlayClick: true,
      closeOnEscape: true,
    };
    this.panelState.next(newState);
  }

  openTimer(direction: SlideDirection = 'left'): void {
    this.panelState.next({
      visible: true,
      direction,
      content: 'timer',
      width: 'w-80',
      height: 'h-full',
      showOverlay: true,
      closeOnOverlayClick: true,
      closeOnEscape: true,
    });
  }

  openCustom(config: Partial<ModalPanelConfig>): void {
    const currentState = this.panelState.value;
    this.panelState.next({
      ...currentState,
      ...config,
      visible: true,
      content: 'custom',
    });
  }

  close(): void {
    const currentState = this.panelState.value;
    this.panelState.next({
      ...currentState,
      visible: false,
    });
  }

  toggleNavbar(direction: SlideDirection = 'left'): void {
    const currentState = this.panelState.value;
    if (currentState.visible && currentState.content === 'navbar') {
      this.close();
    } else {
      this.openNavbar(direction);
    }
  }

  toggleTimer(direction: SlideDirection = 'right'): void {
    const currentState = this.panelState.value;
    if (currentState.visible && currentState.content === 'timer') {
      this.close();
    } else {
      this.openTimer(direction);
    }
  }

  // Mobile-specific methods
  openMobileNavbar(): void {
    this.openNavbar('right');
  }

  openMobileTimer(): void {
    this.openTimer('left');
  }

  // Check if we're on mobile
  isMobile(): boolean {
    return window.innerWidth <= 768;
  }
}
