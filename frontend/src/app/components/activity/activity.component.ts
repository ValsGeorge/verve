import { Component, Input, OnInit } from '@angular/core';
import { Activities, ActivityType } from '../../models/activities.model';
import { ActivityService } from '../../services/activity/activity.service';
import { SocketService } from '../../services/socket/socket.service';

@Component({
  selector: 'app-activity',
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss'],
})
export class ActivityComponent implements OnInit {
  @Input() taskId!: string;
  activities: Activities[] = [];

  constructor(
    private activityService: ActivityService,
    private socketService: SocketService
  ) {}

  ngOnInit() {
    console.log('ngOnInit');
    this.loadActivities();
    this.setupSocketListener();
  }

  private loadActivities() {
    console.log('taskId:', this.taskId);
    this.activityService.getTaskActivities(this.taskId).subscribe(
      (activities) => {
        console.log('activities:', activities);
        this.activities = activities.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      (error) => console.error('Error loading activities:', error)
    );
  }

  private setupSocketListener() {
    this.socketService.taskUpdate$.subscribe((data) => {
      if (data.activity && data.task.id === this.taskId) {
        this.activities.unshift(data.activity);
      }
    });
  }

  getActivityText(activity: Activities): string {
    const username = activity.performedBy.username;

    switch (activity.type) {
      case ActivityType.TASK_CREATED:
        return `${username} created this task`;
      case ActivityType.TASK_UPDATED:
        if (activity.changes?.[0]) {
          return `${username} updated ${activity.changes[0].field}`;
        }
        return `${username} updated the task`;
      case ActivityType.TASK_COMPLETED:
        return `${username} marked this task as complete`;
      case ActivityType.TASK_UNCOMPLETED:
        return `${username} marked this task as incomplete`;
      case ActivityType.LABEL_ADDED:
        return `${username} added a label`;
      case ActivityType.LABEL_REMOVED:
        return `${username} removed a label`;
      case ActivityType.MEMBER_ADDED:
        return `${username} added a member`;
      case ActivityType.MEMBER_REMOVED:
        return `${username} removed a member`;
      default:
        return `${username} modified the task`;
    }
  }
}
