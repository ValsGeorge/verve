import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  HostListener,
} from '@angular/core';
import { Label } from 'src/app/models/label.model';
import { LabelService } from 'src/app/services/label/label.service';

@Component({
  selector: 'app-labels',
  templateUrl: './labels.component.html',
  styleUrls: ['./labels.component.css'],
})
export class LabelsComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() boardId: string = '';
  @Input() selectedLabels: string[] = [];
  @Input() position = { x: 0, y: 0 };
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() labelsChange = new EventEmitter<string[]>();

  searchText: string = '';

  labels: Label[] = [];

  isEditing: boolean = false;
  isCreating: boolean = false;
  editingLabel: Label | null = null;
  newLabel: Label = {
    name: '',
    color: '',
  };

  availableColors: string[] = [
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#ffff00',
    '#ff00ff',
    '#00ffff',
    '#ff8800',
    '#88ff00',
  ];

  constructor(private labelService: LabelService) {
    console.log('boardId: ', this.boardId);
  }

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
    return this.labels.filter((label) =>
      label.name?.toLowerCase().includes(this.searchText.toLowerCase())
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
    this.labelService.getLabelsByBoardId(this.boardId).subscribe((labels) => {
      this.labels = labels;
    });
  }

  startEditingLabel(label: Label, event: Event): void {
    event.stopPropagation();
    this.isEditing = true;
    this.isCreating = false;
    this.editingLabel = { ...label };
  }

  startCreatingLabel(): void {
    this.isCreating = true;
    this.isEditing = false;
    this.newLabel = { name: '', color: '' };
  }

  saveLabel(): void {
    console.log('Saving label: ', this.newLabel);
    if (this.isEditing && this.editingLabel) {
      console.log('Editing label: ', this.editingLabel);
      this.labelService.updateLabel(this.editingLabel).subscribe(() => {
        this.refreshLabels();
        this.cancelEdit();
      });
    } else if (this.isCreating && this.newLabel.color) {
      console.log('Creating label: ', this.newLabel);
      this.labelService
        .createLabel({ ...this.newLabel }, this.boardId)
        .subscribe(() => {
          this.refreshLabels();
          this.cancelEdit();
        });
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.isCreating = false;
    this.editingLabel = null;
    this.newLabel = { name: '', color: '' };
  }

  private refreshLabels(): void {
    this.labelService.getLabelsByBoardId(this.boardId).subscribe((labels) => {
      this.labels = labels;
    });
  }
}
