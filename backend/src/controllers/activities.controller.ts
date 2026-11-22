import { NextFunction, Response } from 'express';
import { RequestWithUser } from '../types/express';
import { HttpException } from '@exceptions/HttpException';
import ActivityService from '@services/activities.service';
import { Activities, PaginatedActivities } from '@interfaces/activities.interface';
import { CreateActivityDto } from '@dtos/activities.dto';
import UserService from '@services/users.service';

class ActivitiesController {
  //* Not routed (see activities.route.ts). Before exposing again, add an access check:
  //! the user must be a member of the task's board.
  /*
  public async getActivities(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const userId: string = req.user.id;
      const taskId: string = req.params.taskId;
      const findAllActivitiesData: Activities[] = await new ActivityService().findAllActivitiesByUserId(userId, taskId);

      res.status(200).json(findAllActivitiesData);
    } catch (error) {
      next(error);
    }
  }

  public async getActivityById(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const activityId: string = req.params.id;
      const userId: string = req.user.id;
      const findActivityData: Activities = await new ActivityService().findActivityById(activityId);

      res.status(200).json(findActivityData);
    } catch (error) {
      next(error);
    }
  }
  */

  public async findAllActivitiesByTaskId(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const taskId: string = req.params.id;
      const userId: string = req.user.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      const cursor = req.query.cursor as string | undefined;
      const findActivityData: PaginatedActivities = await new ActivityService().findAllActivitiesByTaskId(
        taskId,
        userId,
        {
          limit,
          cursor,
        },
      );

      res.status(200).json(findActivityData);
    } catch (error) {
      next(error);
    }
  }

  //* Not routed (see activities.route.ts)
  /*
  public async createActivity(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const activityData: CreateActivityDto = req.body;
      const userId: string = req.user.id;
      const createActivityData: Activities = await new ActivityService().createActivity(activityData, userId);

      res.status(201).json(createActivityData);
    } catch (error) {
      next(error);
    }
  }

  public async updateActivity(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const activityId: string = req.params.id;
      const activityData: CreateActivityDto = req.body;
      const userId: string = req.user.id;
      const updateActivityData: Activities = await new ActivityService().updateActivity(
        activityId,
        activityData,
        userId,
      );

      res.status(200).json(updateActivityData);
    } catch (error) {
      next(error);
    }
  }

  public async deleteActivity(req: RequestWithUser, res: Response, next: NextFunction) {
    try {
      const activityId: string = req.params.id;
      const userId: string = req.user.id;
      const deleteActivityData: Activities = await new ActivityService().deleteActivity(activityId);

      res.status(200).json(deleteActivityData);
    } catch (error) {
      next(error);
    }
  }
  */
}

export default ActivitiesController;
