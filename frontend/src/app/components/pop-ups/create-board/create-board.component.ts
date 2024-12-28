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
        console.log('res: ', res);
        this.modalClosed.emit();
      },
      error: (err) => {
        console.log('err: ', err);
      },
    });
  }
  @Output() modalClosed = new EventEmitter<void>();

  // create a variable that updates the task.ts that a new task has been created

  showDialog() {
    this.visible = true;
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }
}
