import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BoardNameService } from '../../services/board-name/board-name.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-board-title-name',
  templateUrl: './board-title-name.component.html',
  styleUrls: ['./board-title-name.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardTitleNameComponent implements OnInit {
  boardName: string = '';
  focusedLink: string | null = null;
  private nameChange = new Subject<string>();
  showSaveHint = false;
  isHovered: boolean = false;

  constructor(
    private boardNameService: BoardNameService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    // Remove the debounce subscription
  }

  ngOnInit(): void {
    const boardId = this.route.snapshot.paramMap.get('boardId') as string;
    if (boardId) {
      this.boardNameService.getBoardInfo(boardId).subscribe((board: any) => {
        this.boardName = board.name;
        this.cdr.markForCheck();
      });
    }
    this.boardNameService.boardName$.subscribe((boardName) => {
      this.boardName = boardName;
      this.cdr.markForCheck();
    });
  }

  position = { x: 0, y: 0 };
  opacity = 0;

  handleMouseMove(event: MouseEvent): void {
    const boardElement = (event.target as HTMLElement).closest('.board-card');
    if (boardElement) {
      const rect = boardElement.getBoundingClientRect();
      this.position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }
  }

  handleFocus(): void {
    this.opacity = 1;
  }

  handleBlur(): void {
    this.opacity = 0;
  }

  handleMouseEnter(): void {
    this.isHovered = true;
    this.opacity = 1;
  }

  handleMouseLeave(): void {
    this.isHovered = false;
    this.opacity = 0;
  }

  onNameChange(newName: string) {
    this.boardName = newName;
  }

  saveBoardName(newName: string) {
    const boardId = this.route.snapshot.paramMap.get('boardId');
    if (boardId && newName && newName.trim()) {
      this.boardNameService
        .updateBoardName(boardId, newName.trim())
        .subscribe(() => {
          this.showSaveHint = false;
        });
    }
  }
}
