import { Component } from '@angular/core';
import { TimerService } from 'src/app/services/timer/timer.service';

@Component({
  selector: 'app-panel',
  templateUrl: './panel.component.html',
  styleUrls: ['./panel.component.css'],
})
export class PanelComponent {
  // create a new variable called activeTimer that takes one of the values from the array
  // ['individual', 'board']

  activeTimer: string = 'individual';

  constructor(private timerService: TimerService) {
    console.log('activeTimer: ', this.activeTimer);
  }

  ngOnInit() {
    this.timerService.individualTimerUpdated$.subscribe((data) => {});
  }

  switchActiveTimer(timer: string) {
    this.activeTimer = timer;
  }
}
