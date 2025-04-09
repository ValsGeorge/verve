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
          const change = activity.changes[0];
          if (change.field === 'description') {
            if (change.newValue === '(removed)') {
              return `${username} removed the description`;
            } else if (change.oldValue === '(empty)') {
              return `${username} added a description`;
            }
            return `${username} updated the description`;
          }
          return `${username} updated ${change.field}`;
        }
        return `${username} updated the task`;

      case ActivityType.TASK_COMPLETED:
        return `${username} marked this task as complete`;

      case ActivityType.TASK_UNCOMPLETED:
        return `${username} marked this task as incomplete`;

      case ActivityType.LABEL_ADDED:
        const addedLabel = activity.changes?.[0]?.newValue;
        return `${username} added label "${addedLabel}"`;

      case ActivityType.LABEL_REMOVED:
        const removedLabel = activity.changes?.[0]?.oldValue;
        return `${username} removed label "${removedLabel}"`;

      case ActivityType.MEMBER_ADDED:
        const addedMember =
          activity.changes?.[0]?.displayValue ||
          activity.changes?.[0]?.newValue;
        return `${username} added ${addedMember} to the task`;

      case ActivityType.MEMBER_REMOVED:
        const removedMember =
          activity.changes?.[0]?.displayValue ||
          activity.changes?.[0]?.oldValue;
        return `${username} removed ${removedMember} from the task`;

      case ActivityType.DUE_DATE_SET:
        return `${username} set the due date`;

      case ActivityType.DUE_DATE_CHANGED:
        return `${username} changed the due date`;

      default:
        return `${username} modified the task`;
    }
  }
}
