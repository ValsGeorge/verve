import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Label } from 'src/app/models/label.model';
import { LabelService } from 'src/app/services/label/label.service';

@Component({
  selector: 'app-labels',
  templateUrl: './labels.component.html',
  styleUrls: ['./labels.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelsComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() boardId: string = '';
  @Input() selectedLabels: Label[] = [];
  @Input() position = { x: 0, y: 0 };
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() labelsChange = new EventEmitter<Label[]>();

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
    '#F2D600',
    '#61BD4F',
    '#FF9F1A',
    '#EB5A46',
    '#C377E0',
    '#0079BF',
    '#FF78F0',
    '#00C2E0',
    '#51E898',
    '#B39DDB',
    '#B0403F',
    '#FFFFFF',
  ];

  constructor(private labelService: LabelService) {}

  toggleLabel(label: Label): void {
    const index = this.selectedLabels.findIndex((l) => l.id === label.id);
    if (index === -1) {
      this.selectedLabels.push(label);
    } else {
      this.selectedLabels.splice(index, 1);
    }
    this.labelsChange.emit(this.selectedLabels);
  }

  close(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.isEditing = false;
    this.isCreating = false;
    this.editingLabel = null;
  }

  get filteredLabels() {
    return this.labels.filter((label) =>
      label.name?.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  @HostListener('document:mousedown', ['$event'])
  handleClickOutside(event: Event) {
    if (!this.visible) return;

    const target = event.target as HTMLElement;
    const labelsPopup = target.closest('.labels-popup');
    const labelsTrigger = target.closest('.labels-trigger');
    const editDialog = target.closest('app-dialog');

    // Close if click is outside labels popup and not on the trigger
    if (!labelsPopup && !labelsTrigger) {
      event.stopPropagation();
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
    this.editingLabel = {
      id: label.id,
      name: label.name,
      color: label.color,
      board: label.board,
      user: label.user,
    };
  }

  startCreatingLabel(): void {
    this.isCreating = true;
    this.isEditing = false;
    this.newLabel = { name: '', color: '' };
  }

  saveLabel(): void {
    if (this.isEditing && this.editingLabel) {
      const updatedLabels = [...this.labels];
      const labelIndex = updatedLabels.findIndex(
        (l) => l.id === this.editingLabel!.id
      );

      if (labelIndex !== -1) {
        updatedLabels[labelIndex] = {
          ...updatedLabels[labelIndex],
          name: this.editingLabel.name,
          color: this.editingLabel.color,
        };
        this.labels = [...updatedLabels];
      }

      this.labelService.updateLabel(this.editingLabel).subscribe({
        next: () => {
          this.cancelEdit();
        },
        error: () => {
          this.refreshLabels();
        },
      });
    } else if (this.isCreating && this.newLabel.color) {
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

  deleteLabel(): void {
    if (this.isEditing && this.editingLabel?.id) {
      // Remove from local array first
      this.labels = this.labels.filter(
        (label) => label.id !== this.editingLabel?.id
      );

      this.labelService.deleteLabel(this.editingLabel.id).subscribe({
        next: () => {
          this.cancelEdit();
        },
        error: () => {
          // Revert on error
          this.refreshLabels();
        },
      });
    }
  }

  isLabelSelected(label: Label): boolean {
    return this.selectedLabels.some((l) => l.id === label.id);
  }
}
