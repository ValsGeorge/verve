import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  OnInit,
} from '@angular/core';
import { Activities, ActivityType } from '../../models/activities.model';
import { ActivityService } from '../../services/activity/activity.service';
import { SocketService } from '../../services/socket/socket.service';
import { TaskService } from '../../services/task/task.service';
import { CustomDatePipe } from '../../models/customDate.datepipe';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Subscription, filter, merge } from 'rxjs';

interface ProcessedActivity extends Activities {
  displayTitle: string;
  displayText: SafeHtml;
  displayTime: string;
}
@Component({
  selector: 'app-activity',
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss'],
  providers: [CustomDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() taskId!: string;
  activities: Activities[] = [];
  isLoading: boolean = true;
  isLoadingMore: boolean = false;

  pageSize = 25;
  nextCursor: string | null = null;
  hasMore: boolean = false;

  displayedActivities: ProcessedActivity[] = [];

  @ViewChild('loadMoreSentinel', { static: false })
  loadMoreSentinel?: ElementRef<HTMLElement>;

  private intersectionObserver: IntersectionObserver | null = null;
  private taskChanges?: Subscription;

  constructor(
    private activityService: ActivityService,
    private socketService: SocketService,
    private taskService: TaskService,
    private customDatePipe: CustomDatePipe,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.fetchActivities();
    this.reloadWhenTaskChanges();
  }

  ngAfterViewInit(): void {
    this.setupInfiniteScroll();
  }

  ngOnDestroy(): void {
    this.intersectionObserver?.disconnect();
    this.taskChanges?.unsubscribe();
  }

  loadMore() {
    if (!this.hasMore || !this.nextCursor || this.isLoadingMore) {
      return;
    }

    this.fetchActivities(this.nextCursor);
  }

  private setupInfiniteScroll() {
    if (!this.loadMoreSentinel) return;

    this.intersectionObserver?.disconnect();
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.loadMore();
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px 200px 0px' }
    );

    this.intersectionObserver.observe(this.loadMoreSentinel.nativeElement);
  }

  private fetchActivities(cursor?: string) {
    this.isLoading = !cursor;
    this.isLoadingMore = !!cursor;

    // Force change detection to show loading state
    if (cursor) {
      this.cdr.detectChanges();
    }

    this.activityService
      .getTaskActivities(this.taskId, cursor, this.pageSize)
      .subscribe(
        (response) => {
          const mapped = this.mapActivitiesToDisplay(response.items);
          this.activities = cursor
            ? [...this.activities, ...response.items]
            : response.items;

          if (cursor) {
            this.displayedActivities = [...this.displayedActivities, ...mapped];
          } else {
            this.displayedActivities = mapped;
          }

          this.nextCursor = response.nextCursor;
          this.hasMore = response.hasMore;
          this.isLoading = false;
          this.isLoadingMore = false;
          this.cdr.detectChanges();
          this.setupInfiniteScroll();
        },
        (error) => {
          console.error('Error loading activities:', error);
          this.isLoading = false;
          this.isLoadingMore = false;
          this.cdr.markForCheck();
        }
      );
  }

  private mapActivitiesToDisplay(
    activities: Activities[]
  ): ProcessedActivity[] {
    return activities.map((activity) => ({
      ...activity,
      displayTitle: this.getActivityTitle(activity),
      displayText: this.sanitizer.bypassSecurityTrustHtml(
        this.getActivityText(activity)
      ),
      displayTime: this.customDatePipe.transform(
        activity.createdAt,
        'MMM d, y, h:mm a'
      ),
    }));
  }

  private reloadWhenTaskChanges() {
    this.taskChanges = merge(
      this.taskService.taskUpdated$,
      this.socketService.taskUpdate$
    )
      .pipe(
        filter(
          (change) =>
            change?.task?.id === this.taskId && change.action !== 'delete'
        )
      )
      .subscribe(() => this.fetchActivities());
  }

  getActivityTitle(activity: Activities): string {
    const username = activity.performedBy.username;

    switch (activity.type) {
      case ActivityType.TASK_CREATED:
        return `${username} created task`;

      case ActivityType.TASK_UPDATED:
        if (activity.changes?.[0]) {
          const change = activity.changes[0];
          if (change.field === 'description') {
            return `${username} updated description`;
          }
          if (change.field === 'dueDate') {
            return `${username} updated due date`;
          }
          return `${username} updated ${change.field}`;
        }
        return `${username} updated task`;

      case ActivityType.TASK_COMPLETED:
        return `${username} completed task`;

      case ActivityType.TASK_UNCOMPLETED:
        return `${username} uncompleted task`;

      case ActivityType.LABEL_ADDED:
        return `${username} added label`;

      case ActivityType.LABEL_REMOVED:
        return `${username} removed label`;

      case ActivityType.MEMBER_ADDED:
        return `${username} added member`;

      case ActivityType.MEMBER_REMOVED:
        return `${username} removed member`;

      case ActivityType.DUE_DATE_SET:
        return `${username} set due date`;

      case ActivityType.DUE_DATE_CHANGED:
        return `${username} changed due date`;

      case ActivityType.CHECKLIST_ADDED:
        return `${username} added checklist`;

      case ActivityType.CHECKLIST_REMOVED:
        return `${username} removed checklist`;

      case ActivityType.CHECKLIST_COMPLETED:
        return `${username} completed checklist`;

      case ActivityType.CHECKLIST_UNCOMPLETED:
        return `${username} uncompleted checklist`;

      case ActivityType.TASK_MOVED:
        return `${username} moved task`;

      default:
        return `${username} modified task`;
    }
  }

  getActivityText(activity: Activities): string {
    switch (activity.type) {
      case ActivityType.TASK_CREATED:
        const categoryChange = activity.changes?.find(
          (change) => change.field === 'category'
        );
        if (categoryChange?.newValue) {
          return `Created this task in "${categoryChange.newValue.name}"`;
        }
        return 'Created this task';

      case ActivityType.TASK_UPDATED:
        if (activity.changes?.[0]) {
          const change = activity.changes[0];
          if (change.field === 'description') {
            if (change.newValue === '(removed)') {
              return 'Removed the description';
            } else if (change.oldValue === '(empty)') {
              return 'Added a description';
            }
            return 'Updated the description';
          } else if (change.field === 'title') {
            return `Changed title from "${change.oldValue}" to "${change.newValue}"`;
          } else if (change.field === 'dueDate') {
            if (change.newValue === '(removed)') {
              return 'Removed the due date';
            } else if (change.oldValue === null) {
              return (
                'Due date set to ' +
                this.customDatePipe.transform(change.newValue, 'onlyDate')
              );
            }
            return `Changed due date from ${this.customDatePipe.transform(
              change.oldValue,
              'onlyDate'
            )} to ${this.customDatePipe.transform(
              change.newValue,
              'onlyDate'
            )}`;
          }
          return `Updated ${change.field}`;
        }
        return 'Updated task details';

      case ActivityType.TASK_COMPLETED:
        return 'Marked this task as complete';

      case ActivityType.TASK_UNCOMPLETED:
        return 'Marked this task as incomplete';

      case ActivityType.LABEL_ADDED:
        const addedLabel = activity.changes?.[0]?.newValue;
        return `Added label "${addedLabel.name}" <span style="display: inline-block; width: 12px; height: 12px; background-color: ${addedLabel.color}; margin: 0 4px; vertical-align: middle; border-radius: 2px;"></span>`;

      case ActivityType.LABEL_REMOVED:
        const removedLabel = activity.changes?.[0]?.oldValue;
        return `Removed label "${removedLabel.name}" <span style="display: inline-block; width: 12px; height: 12px; background-color: ${removedLabel.color}; margin: 0 4px; vertical-align: middle; border-radius: 2px;"></span>`;

      case ActivityType.MEMBER_ADDED:
        const addedMember = activity.changes?.[0]?.newValue;
        return `Added ${addedMember.username} (${addedMember.email}) to the task`;

      case ActivityType.MEMBER_REMOVED:
        const removedMember = activity.changes?.[0]?.oldValue;
        return `Removed ${removedMember.username} (${removedMember.email}) from the task`;

      case ActivityType.DUE_DATE_SET:
        const dueDate = this.customDatePipe.transform(
          activity.changes?.[0]?.newValue,
          'onlyDate'
        );
        return `Set due date to ${dueDate}`;

      case ActivityType.DUE_DATE_CHANGED:
        const oldDate = this.customDatePipe.transform(
          activity.changes?.[0]?.oldValue,
          'onlyDate'
        );
        const newDate = this.customDatePipe.transform(
          activity.changes?.[0]?.newValue,
          'onlyDate'
        );
        if (!oldDate) {
          return `Set due date to ${newDate}`;
        }
        if (!newDate) {
          return `Removed due date (was ${oldDate})`;
        }
        return `Changed due date from ${oldDate} to ${newDate}`;

      case ActivityType.CHECKLIST_ADDED:
        const addedChecklist = activity.changes?.[0]?.newValue;
        return `Added checklist "${addedChecklist.name}"`;

      case ActivityType.CHECKLIST_REMOVED:
        const removedChecklist = activity.changes?.[0]?.oldValue;
        return `Removed checklist "${removedChecklist.name}"`;

      case ActivityType.CHECKLIST_COMPLETED:
        const completedChecklist = activity.changes?.[0]?.newValue;
        return `Completed checklist "${completedChecklist.name}"`;

      case ActivityType.CHECKLIST_UNCOMPLETED:
        const uncompletedChecklist = activity.changes?.[0]?.newValue;
        return `Uncompleted checklist "${uncompletedChecklist.name}"`;

      case ActivityType.TASK_MOVED:
        const movedCategoryChange = activity.changes?.find(
          (change) => change.field === 'category'
        );
        const oldCategory = movedCategoryChange?.oldValue;
        const newCategory = movedCategoryChange?.newValue;

        if (!oldCategory || !newCategory) {
          return 'Moved task to a different category';
        }

        if (oldCategory.id === newCategory.id) {
          return `Moved task within "${oldCategory.name}"`;
        }
        return `Moved task from "${oldCategory.name}" to "${newCategory.name}"`;

      default:
        return 'Modified the task';
    }
  }
}
