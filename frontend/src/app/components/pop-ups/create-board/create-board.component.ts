import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BoardService } from 'src/app/services/board.service';
import { Board } from 'src/app/models/board.model';

@Component({
  selector: 'app-create-board',
  templateUrl: './create-board.component.html',
  styleUrls: ['./create-board.component.css'],
})
export class CreateBoardComponent {
  constructor(private boardService: BoardService) {}

  @Input() visible: boolean = false;
  isJoinMode: boolean = false;
  joinCode: string = '';
  previewBoard?: Board;

  @Input() board: Board = {
    id: '',
    name: '',
    description: '',
    user: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    code: '',
    order: 0,
  };

  createBoard() {
    this.boardService.createBoard(this.board).subscribe({
      next: (res) => {
        this.modalClosed.emit();
      },
      error: (err) => {
        console.log('err: ', err);
      },
    });
  }

  joinBoard() {
    this.boardService.joinBoard(this.joinCode).subscribe({
      next: (res) => {
        this.modalClosed.emit();
      },
      error: (err) => {
        console.log('err: ', err);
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
