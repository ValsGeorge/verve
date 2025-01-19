import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  HostListener,
} from '@angular/core';

@Component({
  selector: 'app-labels',
  templateUrl: './labels.component.html',
  styleUrls: ['./labels.component.css'],
})
export class LabelsComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() selectedLabels: string[] = [];
  @Input() position = { x: 0, y: 0 };
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() labelsChange = new EventEmitter<string[]>();

  searchText: string = '';

  predefinedLabels = [
    { color: '#61BD4F', name: 'Done' },
    { color: '#F2D600', name: 'Todo' },
    { color: '#FF9F1A', name: 'In progress' },
    { color: '#EB5A46', name: 'Urgent' },
    { color: '#C377E0', name: 'Core refactor' },
  ];

  toggleLabel(color: string): void {
    const index = this.selectedLabels.indexOf(color);
    if (index === -1) {
      this.selectedLabels.push(color);
    } else {
      this.selectedLabels.splice(index, 1);
    }
    this.labelsChange.emit(this.selectedLabels);
  }

  close(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  get filteredLabels() {
    return this.predefinedLabels.filter((label) =>
      label.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    if (
      this.visible &&
      !(event.target as HTMLElement).closest('.labels-popup')
    ) {
      this.close();
    }
  }

  ngOnInit() {
    // Additional initialization logic if needed
  }
}
