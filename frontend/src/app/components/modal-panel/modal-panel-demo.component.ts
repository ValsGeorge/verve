import { Component } from '@angular/core';
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';
import { SlideDirection } from './modal-panel.component';

@Component({
  selector: 'app-modal-panel-demo',
  template: `
    <div class="p-4 space-y-4">
      <h2 class="text-xl font-semibold text-text mb-4">Modal Panel Demo</h2>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <!-- Navbar from Left -->
        <button
          (click)="openNavbar('left')"
          class="p-3 rounded-lg bg-neutral hover:bg-hover transition-colors duration-200">
          <div class="text-center">
            <div class="text-sm font-medium text-text">Navbar</div>
            <div class="text-xs text-text-faded">From Left</div>
          </div>
        </button>

        <!-- Timer from Right -->
        <button
          (click)="openTimer('right')"
          class="p-3 rounded-lg bg-neutral hover:bg-hover transition-colors duration-200">
          <div class="text-center">
            <div class="text-sm font-medium text-text">Timer</div>
            <div class="text-xs text-text-faded">From Right</div>
          </div>
        </button>

        <!-- Navbar from Top -->
        <button
          (click)="openNavbar('top')"
          class="p-3 rounded-lg bg-neutral hover:bg-hover transition-colors duration-200">
          <div class="text-center">
            <div class="text-sm font-medium text-text">Navbar</div>
            <div class="text-xs text-text-faded">From Top</div>
          </div>
        </button>

        <!-- Timer from Bottom -->
        <button
          (click)="openTimer('bottom')"
          class="p-3 rounded-lg bg-neutral hover:bg-hover transition-colors duration-200">
          <div class="text-center">
            <div class="text-sm font-medium text-text">Timer</div>
            <div class="text-xs text-text-faded">From Bottom</div>
          </div>
        </button>
      </div>

      <div class="mt-6 p-4 bg-secondary rounded-lg">
        <h3 class="text-lg font-medium text-text mb-2">Usage Instructions</h3>
        <ul class="text-sm text-text-faded space-y-1">
          <li>• Click any button to open a modal panel</li>
          <li>• Panels slide in from different directions</li>
          <li>• Click overlay or press Escape to close</li>
          <li>• Perfect for mobile navigation</li>
        </ul>
      </div>
    </div>
  `,
})
export class ModalPanelDemoComponent {
  constructor(private modalPanelService: ModalPanelService) {}

  openNavbar(direction: SlideDirection) {
    this.modalPanelService.openNavbar(direction);
  }

  openTimer(direction: SlideDirection) {
    this.modalPanelService.openTimer(direction);
  }
}
