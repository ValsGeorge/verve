import { Component, ElementRef, ViewChild } from '@angular/core';
import { BoardService } from 'src/app/services/board.service';

@Component({
  selector: 'app-board',
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.css'],
})
export class BoardComponent {
  constructor(private boardService: BoardService) {
    this.getBoards();
  }

  tabs = [
    {
      name: 'Boards',
      subTabs: [
        {
          name: 'Personal Boards',
          subTabs: [],
        },
        {
          name: 'Team Boards',
          subTabs: [
            {
              name: 'Team Boards',
              subTabs: [],
            },
          ],
        },
      ],
    },
    {
      name: 'Templates',
      subTabs: [],
    },
    {
      name: 'Home',
      subTabs: [],
    },
  ];

  selectedTab = this.tabs[0];
  selectedSubTab = this.selectedTab.subTabs[0];

  boards: any = [
    {
      id: 1,
      name: 'Board 1',
      description: 'Description 1',
    },
    {
      id: 2,
      name: 'Board 2',
      description: 'Description 2',
    },
    {
      id: 3,
      name: 'Board 3',
      description: 'Description 3',
    },
  ];

  showBoardOptions: string | null = null;
  showCreateBoard: boolean = false;

  getBoards() {
    this.boardService.getBoards().subscribe((response) => {
      console.log('Boards:', response);
    });
  }

  createBoard() {
    this.showCreateBoard = true;
  }

  //* Tab and sub-tab selection
  selectTab(tab: any) {
    this.selectedTab = tab;
    this.selectedSubTab = tab.subTabs[0];
  }

  selectSubTab(subTab: any) {
    this.selectedSubTab = subTab;
  }

  editBoard(board: any) {
    console.log('Edit board:', board);
  }

  deleteBoard(board: any) {
    console.log('Delete board:', board);
  }

  showOptions(board: any) {
    this.showBoardOptions = board.id;
  }

  hideOptions() {
    this.showBoardOptions = null;
  }

  //* Spotlight effect section
  focusedBoardID: string | null = null;

  position = { x: 0, y: 0 };
  opacity = 0;

  handleMouseMove(event: MouseEvent, boardId: string): void {
    const boardElement = (event.target as HTMLElement).closest('.board-card');
    if (boardElement) {
      const rect = boardElement.getBoundingClientRect();
      this.position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      this.focusedBoardID = boardId;
    }
  }

  handleFocus(boardID: string): void {
    this.focusedBoardID = boardID;

    this.opacity = 1;
  }

  handleBlur(): void {
    this.focusedBoardID = null;
    this.opacity = 0;
  }

  handleMouseEnter(boardID: string): void {
    this.focusedBoardID = boardID;
    this.opacity = 1;
  }

  handleMouseLeave(): void {
    this.opacity = 0;
  }

  //* Create board section
  closeModal() {
    this.showCreateBoard = false;
  }
}
