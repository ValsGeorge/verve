import { Component } from '@angular/core';

@Component({
  selector: 'app-board',
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.css'],
})
export class BoardComponent {
  constructor() {}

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
}
