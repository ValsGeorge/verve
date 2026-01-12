import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Board } from 'src/app/models/board.model';
import { DisplayService } from 'src/app/services/display/display.service';
import { BoardService } from 'src/app/services/board.service';
import { ToastService } from 'src/app/services/toast/toast.service';
@Component({
  selector: 'app-edit-board',
  templateUrl: './edit-board.component.html',
  styleUrl: './edit-board.component.scss',
})
export class EditBoardComponent implements OnInit, OnChanges {
  @Input() visible: boolean = false;
  @Input() board: Board = {
    id: '',
    name: '',
    description: '',
    code: '',
    order: 0,
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
  };

  hasChanges: boolean = false;
  private originalName: string = '';
  private originalDescription: string = '';

  constructor(
    private displayService: DisplayService,
    private boardService: BoardService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.storeOriginalValues();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['board'] && changes['board'].currentValue) {
      this.storeOriginalValues();
      this.checkForChanges();
    }
  }

  storeOriginalValues() {
    this.originalName = this.board.name || '';
    this.originalDescription = this.board.description || '';
  }

  checkForChanges() {
    this.hasChanges =
      (this.board.name || '') !== this.originalName ||
      (this.board.description || '') !== this.originalDescription;
  }

  onNameChange() {
    this.checkForChanges();
  }

  onDescriptionChange() {
    this.checkForChanges();
  }

  @Output() modalClosed = new EventEmitter<void>();

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }

  handleDialogContentClick(event: MouseEvent) {
    event.stopPropagation();
  }

  getBoardBackgroundStyle(boardId: string): { [key: string]: string } {
    const backgroundSettings = this.displayService.getBackground(boardId);

    if (backgroundSettings.type === 'color' && backgroundSettings.color) {
      return {
        'background-color': backgroundSettings.color,
      };
    } else if (
      backgroundSettings.type === 'image' &&
      backgroundSettings.imageUrl
    ) {
      return {
        'background-image': `url(${backgroundSettings.imageUrl})`,
        'background-size': 'cover',
        'background-position': 'center',
        'background-repeat': 'no-repeat',
      };
    }
    return {};
  }

  hasImageBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return backgroundSettings.type === 'image' && !!backgroundSettings.imageUrl;
  }

  hasCustomBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return (
      (backgroundSettings.type === 'color' && !!backgroundSettings.color) ||
      (backgroundSettings.type === 'image' && !!backgroundSettings.imageUrl)
    );
  }

  hasColorBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return backgroundSettings.type === 'color' && !!backgroundSettings.color;
  }

  saveChanges() {
    this.boardService.updateBoard(this.board.id, this.board).subscribe({
      next: (res) => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Board updated successfully'
        );
        this.storeOriginalValues();
        this.checkForChanges();
      },
    });
    this.closeDialog();
  }
}
