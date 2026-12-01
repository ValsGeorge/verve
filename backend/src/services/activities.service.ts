import { CreateActivityDto } from '@/dtos/activities.dto';
import { HttpException } from '@/exceptions/HttpException';
import { Activities, PaginatedActivities } from '@/interfaces/activities.interface';
import { Task } from '@/interfaces/tasks.interface';
import { User } from '@/interfaces/users.interface';
import activityModel from '@/models/activities.model';
import userModel, { PUBLIC_USER_FIELDS } from '@/models/users.model';
import labelModel from '@/models/labels.model';
import categoryModel from '@/models/categories.model';
import userService from '@/services/users.service';
import taskService from '@/services/tasks.service';
import { isEmpty } from 'class-validator';
import { Types } from 'mongoose';
import checklistService from './checklist.service';
import checklistModel from '@/models/checklist.model';
import categoryService from './categories.service';
import AccessService from '@/services/access.service';
class ActivityService {
  public activities = activityModel;
  public labels = labelModel;
  public categories = categoryModel;

  public userService = userService;
  public taskService = taskService;

  public checklistService = checklistService;
  public checklistModel = checklistModel;

  public categoryService = categoryService;

  // Not used (routes removed). No access checks: the caller must be a member
  // of the task's board before any of these are used again.
  /*
  public async findAllActivitiesByUserId(userId: string, taskId: string): Promise<Activities[]> {
    const activities: Activities[] = await this.activities.find({ task: new Types.ObjectId(taskId) });
    return activities;
  }

  public async findActivityById(activityId: string): Promise<Activities> {
    if (isEmpty(activityId)) throw new HttpException(400, 'Activity Id is empty');

    const findActivity: Activities = await this.activities.findById(activityId);
    if (!findActivity) throw new HttpException(404, 'Activity not found');
    return findActivity;
  }
  */

  public async findAllActivitiesByTaskId(
    taskId: string,
    userId: string,
    options?: { limit?: number; cursor?: string },
  ): Promise<PaginatedActivities> {
    if (isEmpty(taskId)) throw new HttpException(400, 'Task Id is empty');
    const user: User = await new userService().findUserById(userId);
    if (!user) throw new HttpException(404, 'User not found');

    await new AccessService().findTaskForMember(taskId, userId);

    const limit = Math.min(Math.max(options?.limit ?? 25, 1), 100);
    const cursorId = options?.cursor;

    let cursorActivity: any | null = null;
    if (cursorId) {
      if (!Types.ObjectId.isValid(cursorId)) {
        throw new HttpException(400, 'Invalid cursor');
      }

      cursorActivity = await this.activities.findById(cursorId).lean();
      if (!cursorActivity) {
        throw new HttpException(404, 'Cursor activity not found');
      }
    }

    const filter: any = {
      task: new Types.ObjectId(taskId),
    };

    if (cursorActivity) {
      filter.$or = [
        {
          createdAt: { $lt: cursorActivity.createdAt },
        },
        {
          createdAt: cursorActivity.createdAt,
          _id: { $lt: cursorActivity._id },
        },
      ];
    }

    const activities = await this.activities
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .populate('performedBy', PUBLIC_USER_FIELDS)
      .populate({
        path: 'task',
        populate: [{ path: 'category labels' }, { path: 'members', select: PUBLIC_USER_FIELDS }],
      })
      .lean();

    const hasMore = activities.length > limit;
    const trimmedActivities = hasMore ? activities.slice(0, limit) : activities;
    const nextCursor = hasMore ? trimmedActivities[trimmedActivities.length - 1]._id.toString() : null;

    for (const activity of trimmedActivities) {
      this.normalizeActivity(activity);
      await this.hydrateChanges(activity);
    }

    return {
      items: trimmedActivities as unknown as Activities[],
      nextCursor,
      hasMore,
    };
  }

  private normalizeActivity(activity: any) {
    if ((activity as any)._id) {
      (activity as any).id = (activity as any)._id.toString();
      delete (activity as any)._id;
    }
  }

  private async hydrateChanges(activity: any): Promise<void> {
    if (!activity.changes?.length) return;

    for (const change of activity.changes) {
      if (change.field === 'label') {
        if (change.newValue) {
          const label = await this.labels.findById(change.newValue).lean();
          if (label) {
            change.newValue = { ...label, id: (label as any)._id.toString() };
            delete (change.newValue as any)._id;
          }
        }
        if (change.oldValue) {
          const label = await this.labels.findById(change.oldValue).lean();
          if (label) {
            change.oldValue = { ...label, id: (label as any)._id.toString() };
            delete (change.oldValue as any)._id;
          }
        }
      } else if (change.field === 'member') {
        // Only public fields: the activity feed is shown to the whole board,
        // so it must not carry members' emails. findById returns null for a
        // deleted user (findUserById threw and broke the whole feed).
        if (change.newValue) {
          const member = await userModel.findById(change.newValue).select(PUBLIC_USER_FIELDS);
          if (member) {
            change.newValue = member;
          }
        }
        if (change.oldValue) {
          const member = await userModel.findById(change.oldValue).select(PUBLIC_USER_FIELDS);
          if (member) {
            change.oldValue = member;
          }
        }
      } else if (change.field === 'checklist') {
        if (change.newValue) {
          const checklist = await this.checklistModel.findById(change.newValue).lean();
          if (checklist) {
            change.newValue = {
              ...checklist,
              id: (checklist as any)._id.toString(),
            };
            delete (change.newValue as any)._id;
          }
        } else if (change.oldValue) {
          const checklist = await this.checklistModel.findById(change.oldValue).lean();
          if (checklist) {
            change.oldValue = {
              ...checklist,
              id: (checklist as any)._id.toString(),
            };
            delete (change.oldValue as any)._id;
          }
        }
      } else if (change.field === 'category') {
        if (change.newValue) {
          const category = await this.categories.findById(change.newValue.toString()).lean();
          if (category) {
            change.newValue = {
              ...category,
              id: (category as any)._id.toString(),
            };
            delete (change.newValue as any)._id;
          }
        }
        if (change.oldValue) {
          const category = await this.categories.findById(change.oldValue.toString()).lean();
          if (category) {
            change.oldValue = {
              ...category,
              id: (category as any)._id.toString(),
            };
            delete (change.oldValue as any)._id;
          }
        }
      }
    }
  }

  // Not used (routes removed). The other services create activities through
  // the model directly. If edit/delete comes back, limit it to specific roles.
  // Note: deleteActivity and updateActivity need findActivityById (above).
  /*
  public async createActivity(activityData: CreateActivityDto, userId: string): Promise<Activities> {
    console.log('activityData:', activityData);
    if (isEmpty(activityData)) throw new HttpException(400, 'Activity data is empty');

    const user: User = await new userService().findUserById(userId);
    if (!user) throw new HttpException(404, 'User not found');

    const findTask: Task = await new taskService().findTaskById(activityData.taskId);
    if (!findTask) throw new HttpException(404, 'Task not found');

    const createActivity: Activities = await this.activities.create(activityData);
    return createActivity;
  }

  public async updateActivity(
    activityId: string,
    activityData: CreateActivityDto,
    userId: string,
  ): Promise<Activities> {
    const user: User = await new userService().findUserById(userId);
    if (!user) throw new HttpException(404, 'User not found');

    const findActivity: Activities = await this.findActivityById(activityId);
    if (!findActivity) throw new HttpException(404, 'Activity not found');

    const updateActivity: Activities = await this.activities.findByIdAndUpdate(activityId, activityData);
    return updateActivity;
  }

  public async deleteActivity(activityId: string): Promise<Activities> {
    const findActivity: Activities = await this.findActivityById(activityId);
    if (!findActivity) throw new HttpException(404, 'Activity not found');

    const deleteActivity: Activities = await this.activities.findByIdAndDelete(activityId);
    return deleteActivity;
  }
  */
}

export default ActivityService;
