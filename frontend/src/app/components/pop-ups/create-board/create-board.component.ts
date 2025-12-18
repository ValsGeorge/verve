import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { BoardService } from 'src/app/services/board.service';
import { Board } from 'src/app/models/board.model';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-create-board',
  templateUrl: './create-board.component.html',
  styleUrls: ['./create-board.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateBoardComponent {
  constructor(
    private boardService: BoardService,
    private toastService: ToastService
  ) {}

  @Input() visible: boolean = false;
  isJoinMode: boolean = false;
  joinCode: string = '';
  previewBoard?: Board;

  @Input() board: Board = {
    id: '',
    name: '',
    description: '',
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    code: '',
    order: 0,
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  @Output() boardCreated = new EventEmitter<Board>();

  createBoard() {
    this.boardService.createBoard(this.board).subscribe({
      next: (board) => {
        this.boardCreated.emit(board as Board);
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Board created successfully'
        );
        this.modalClosed.emit();
      },
      error: (err) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          err.error.message || 'Failed to create board'
        );
        this.modalClosed.emit();
      },
    });
  }

  joinBoard() {
    this.boardService.joinBoard(this.joinCode).subscribe({
      next: (res) => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Successfully joined the board'
        );
        this.modalClosed.emit();
        this.boardCreated.emit(res as Board);
      },
      error: (err) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          err.error.message || 'Failed to join the board'
        );
        this.modalClosed.emit();
      },
    });
  }

  previewBoardByCode() {
    if (this.joinCode.length > 0) {
      this.boardService.getBoardByCode(this.joinCode).subscribe({
        next: (board) => {
          this.previewBoard = board;
        },
        error: () => {
          this.previewBoard = undefined;
        },
      });
    }
  }

  @Output() modalClosed = new EventEmitter<void>();

  toggleMode() {
    this.isJoinMode = !this.isJoinMode;
    this.previewBoard = undefined;
    this.joinCode = '';
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
    this.isJoinMode = false;
    this.previewBoard = undefined;
    this.joinCode = '';
  }
}
