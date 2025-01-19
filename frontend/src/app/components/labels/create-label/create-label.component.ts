import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Label } from 'src/app/models/label.model';

@Component({
  selector: 'app-create-label',
  template: `
    <div class="p-2">
      <div class="space-y-3">
        <h4 class="text-sm font-medium">Create New Label</h4>

        <div>
          <label class="block mb-1 text-sm">Name</label>
          <input
            type="text"
            [(ngModel)]="label.name"
            class="w-full p-2 border-none rounded bg-secondary text-text focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label class="block mb-1 text-sm">Color</label>
          <div class="grid grid-cols-4 gap-2">
            <div
              *ngFor="let color of availableColors"
              [style.backgroundColor]="color"
              [class.ring-2]="label.color.toLowerCase() === color.toLowerCase()"
              class="w-8 h-8 rounded cursor-pointer"
              (click)="label.color = color"
            ></div>
          </div>
        </div>

        <div class="flex justify-end space-x-2">
          <button
            class="px-3 py-1 rounded bg-secondary hover:bg-accent"
            (click)="cancel.emit()"
          >
            Cancel
          </button>
          <button
            class="px-3 py-1 rounded bg-accent hover:bg-accent/80"
            [disabled]="!label.color"
            (click)="save.emit(label)"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CreateLabelComponent {
  @Input() label!: Label;
  @Input() availableColors: string[] = [];
  @Output() save = new EventEmitter<Label>();
  @Output() cancel = new EventEmitter<void>();
}
