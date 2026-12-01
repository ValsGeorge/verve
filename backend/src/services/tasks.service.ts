import { CreateTaskDto, UpdateTaskDto, UpdateTaskOrderDto } from '@/dtos/tasks.dto';
import { HttpException } from '@/exceptions/HttpException';
import { Task, TaskPosition } from '@/interfaces/tasks.interface';
import taskModel from '@/models/tasks.model';
import { PUBLIC_USER_FIELDS } from '@/models/users.model';
import categoryModel from '@/models/categories.model';
import { isEmpty } from '@/utils/util';
import { runInTransaction } from '@/utils/transaction';
import { ClientSession, Types } from 'mongoose';
import UserService from '@services/users.service';
import { Categories } from '@/interfaces/categories.interface';
import { Boards } from '@/interfaces/boards.interface';
import BoardsService from './boards.service';
import activityModel from '@/models/activities.model';
import { ActivityType } from '@/interfaces/activities.interface';
import labelModel from '@/models/labels.model';
import AccessService from './access.service';
import CategoryService from '@/services/categories.service';
class TaskService {
  public tasks = taskModel;
  public activities = activityModel;
  public labels = labelModel;

  public async findAllTask(boardId: string, userId: string): Promise<Task[]> {
    // All tasks on the board. Tasks don't store their board, only their
    // category, so first get the board's categories (this also checks that
    // the user is a member), then the tasks in those categories.
    const board: Boards = await new BoardsService().findBoardById(boardId);

    if (!board) throw new HttpException(404, 'Board not found');

    const categories: Categories[] = await new CategoryService().findAllCategoryByBoardId(boardId, userId);
    const categoryIds = categories.map((cat) => cat.id);

    const tasks: Task[] = await this.tasks.find({ category: { $in: categoryIds } }).populate('category');

    return tasks;
  }

  public async findTaskById(taskId: string): Promise<Task> {
    if (isEmpty(taskId)) throw new HttpException(400, 'TaskId is empty');

    const findTask: Task = await this.tasks.findOne({ _id: taskId }).populate('members', PUBLIC_USER_FIELDS);
    if (!findTask) throw new HttpException(409, 'Task not found');

    return findTask;
  }

  public async createTask(taskData: CreateTaskDto, userID: string): Promise<Task> {
    if (isEmpty(taskData)) throw new HttpException(400, 'Task data is empty');

    await new AccessService().findCategoryForMember(taskData.categoryID, userID);
    // Lock the column, count its tasks, insert at the end, log it: all in one
    // transaction. Without the lock, two creates at the same time both count
    // n and both get order n.
    return runInTransaction(async (session) => {
      const category = await this.lockCategory(taskData.categoryID, session);
      const order = await this.tasks.countDocuments({ category: category._id }).session(session);

      const [createTaskData] = await this.tasks.create(
        [
          {
            title: taskData.title,
            description: taskData.description,
            createdAt: new Date(),
            updatedAt: new Date(),
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
            category: category,
            order: order,
            user: userID,
          },
        ],
        { session },
      );

      // Create activity for task creation with category information
      await this.activities.create(
        [
          {
            task: createTaskData.id,
            type: ActivityType.TASK_CREATED,
            performedBy: new Types.ObjectId(userID),
            changes: [
              {
                field: 'category',
                oldValue: null,
                newValue: category.id,
              },
            ],
          },
        ],
        { session },
      );

      return createTaskData;
    });
  }

  public async updateTask(taskId: string, taskData: UpdateTaskDto, userId: string): Promise<Task> {
    if (isEmpty(taskData)) throw new HttpException(400, 'Task data is empty');

    const { board } = await new AccessService().findTaskWithBoardForMember(taskId, userId);
    await this.checkLabelsAndMembers(board, taskData.labels, taskData.members);

    const updateTaskById: Task = await this.tasks
      .findById(taskId)
      .populate('labels')
      .populate('members', PUBLIC_USER_FIELDS);

    // Store old values for activity logging
    const oldLabelIds = updateTaskById.labels.map((label: any) => label.id);
    const oldMemberIds = updateTaskById.members.map((member) => member.id);
    const wasCompleted = updateTaskById.completed;

    // Only these fields can be changed here. Not `category` or `order` (those
    // go through update-order), not `user`. A field the client didn't send is
    // undefined, and Mongoose leaves undefined fields out of the update.
    const fields = {
      title: taskData.title,
      description: taskData.description,
      dueDate: taskData.dueDate,
      completed: taskData.completed,
      labels: taskData.labels,
      members: taskData.members,
    };

    // Update the task first
    let updatedTask;
    if (taskData.completed) {
      const completedAt = new Date();
      updatedTask = await this.tasks.findByIdAndUpdate(
        { _id: updateTaskById.id },
        { ...fields, completedAt, updatedAt: new Date() },
        { new: true },
      );
    } else {
      updatedTask = await this.tasks.findByIdAndUpdate(
        { _id: updateTaskById.id },
        { ...fields, updatedAt: new Date() },
        { new: true },
      );
    }

    // Log activities after successful update. Labels or members that weren't
    // sent (e.g. "mark complete") didn't change, so compare with the old ones.
    const newLabelIds = taskData.labels ?? oldLabelIds;
    const newMemberIds = taskData.members ?? oldMemberIds;

    // Track basic changes
    const changes = [];
    if (taskData.title !== updateTaskById.title) {
      changes.push({
        field: 'title',
        oldValue: updateTaskById.title,
        newValue: taskData.title,
      });
    }

    if (taskData.description !== updateTaskById.description) {
      changes.push({
        field: 'description',
        oldValue: updateTaskById.description || '(empty)',
        newValue: taskData.description || '(removed)',
      });
    }

    // Fix due date comparison
    const oldDueDate = updateTaskById.dueDate?.toISOString() || null;
    const newDueDate = taskData.dueDate || null;
    if (oldDueDate !== newDueDate) {
      changes.push({
        field: 'dueDate',
        oldValue: updateTaskById.dueDate,
        newValue: taskData.dueDate ? new Date(taskData.dueDate) : null,
      });
    }

    // Log general changes if any
    if (changes.length > 0) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: ActivityType.TASK_UPDATED,
        performedBy: new Types.ObjectId(userId),
        changes: changes,
      });
    }

    // Log label changes
    const addedLabels = newLabelIds.filter((id) => !oldLabelIds.includes(id));
    const removedLabels = oldLabelIds.filter((id) => !newLabelIds.includes(id));

    for (const labelId of addedLabels) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: ActivityType.LABEL_ADDED,
        performedBy: new Types.ObjectId(userId),
        changes: [{ field: 'label', oldValue: null, newValue: labelId }],
      });
    }

    for (const labelId of removedLabels) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: ActivityType.LABEL_REMOVED,
        performedBy: new Types.ObjectId(userId),
        changes: [{ field: 'label', oldValue: labelId, newValue: null }],
      });
    }

    // Log member changes
    const addedMembers = newMemberIds.filter((id) => !oldMemberIds.includes(id));
    const removedMembers = oldMemberIds.filter((id) => !newMemberIds.includes(id));

    for (const memberId of addedMembers) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: ActivityType.MEMBER_ADDED,
        performedBy: new Types.ObjectId(userId),
        changes: [{ field: 'member', oldValue: null, newValue: memberId }],
      });
    }

    for (const memberId of removedMembers) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: ActivityType.MEMBER_REMOVED,
        performedBy: new Types.ObjectId(userId),
        changes: [{ field: 'member', oldValue: memberId, newValue: null }],
      });
    }

    // Log completion status change
    if (taskData.completed !== wasCompleted) {
      await this.activities.create({
        task: new Types.ObjectId(taskId),
        type: taskData.completed ? ActivityType.TASK_COMPLETED : ActivityType.TASK_UNCOMPLETED,
        performedBy: new Types.ObjectId(userId),
      });
    }

    return updatedTask;
  }

  // The access check proves the user may edit the task. This checks the ids
  // they put into it: every label must be on the task's board, and every
  // member must be the board's owner or a member. Skipped when not sent.
  private async checkLabelsAndMembers(board: Boards, labelIds?: string[], memberIds?: string[]) {
    if (labelIds) {
      const unique = [...new Set(labelIds)]; // the same id twice is counted once
      const found = await this.labels.countDocuments({ _id: { $in: unique }, board: board.id });
      if (found !== unique.length) throw new HttpException(400, 'Some labels are not on this board');
    }

    if (memberIds) {
      // Not populated (findBoardForMember), so these are plain ObjectIds.
      const allowed = new Set([String(board.owner), ...board.members.map(String)]);
      if (!memberIds.every((id) => allowed.has(id))) {
        throw new HttpException(400, 'Some members are not on this board');
      }
    }
  }

  /**
   * Moves a task to position `order` in `targetCategory` (its own column or
   * another one on the same board), shifting the other tasks so that every
   * column keeps the orders 0..n-1.
   *
   * All writes (shifts, the move, the activity log) happen in one transaction:
   * they are saved together or not at all. Both columns are locked first, so
   * two moves at the same time cannot both work from the same old orders.
   */
  public async updateTaskOrder(
    taskData: UpdateTaskOrderDto,
    userId: string,
  ): Promise<{ sourceTasks: TaskPosition[]; targetTasks: TaskPosition[] }> {
    await new AccessService().findTaskForMember(taskData.taskId, userId);

    const { sourceId, targetId } = await runInTransaction(async (session) => {
      const task = await this.findTaskOr404(taskData.taskId, session);

      // The task's real column comes from the database. The client also sends
      // a sourceCategory, but its copy of the board can be out of date.
      const source = await this.lockCategory(task.category, session);
      const sameColumn = source.id === taskData.targetCategory;
      const target = sameColumn ? source : await this.lockCategory(taskData.targetCategory, session);

      if (source.board.toString() !== target.board.toString()) {
        throw new HttpException(400, 'Cannot move a task to a column on another board');
      }

      // Clamp to a real position. In its own column a task can go to 0..n-1;
      // in another column it can also go after the last task, so 0..n.
      const tasksInTarget = await this.tasks.countDocuments({ category: target._id }).session(session);
      const lastPosition = sameColumn ? tasksInTarget - 1 : tasksInTarget;
      const newOrder = Math.max(0, Math.min(taskData.order, lastPosition));

      if (sameColumn && newOrder === task.order) {
        return { sourceId: source.id, targetId: target.id }; // nothing moves, nothing to log
      }

      if (sameColumn) {
        await this.handleSameCategoryReorder(task, newOrder, session);
      } else {
        await this.handleCategoryChange(task, target._id, newOrder, session);
      }

      await this.activities.create(
        [
          {
            task: task._id,
            type: ActivityType.TASK_MOVED,
            performedBy: new Types.ObjectId(userId),
            changes: [
              { field: 'order', oldValue: task.order, newValue: newOrder },
              { field: 'category', oldValue: source._id, newValue: target._id },
            ],
          },
        ],
        { session },
      );

      return { sourceId: source.id, targetId: target.id };
    });

    // Read after the commit. Same shape as before: the frontend sends these
    // lists to the other users on the board.
    const [sourceTasks, targetTasks] = await Promise.all([this.positionsIn(sourceId), this.positionsIn(targetId)]);
    return { sourceTasks, targetTasks };
  }

  // Moving down: the tasks between the old and new position move up by one.
  // Moving up: they move down by one. Then the task takes its new position.
  private async handleSameCategoryReorder(task: Task, newOrder: number, session: ClientSession) {
    const oldOrder = task.order;

    if (oldOrder < newOrder) {
      await this.tasks.updateMany(
        { category: task.category, order: { $gt: oldOrder, $lte: newOrder } },
        { $inc: { order: -1 } },
        { session },
      );
    } else {
      await this.tasks.updateMany(
        { category: task.category, order: { $gte: newOrder, $lt: oldOrder } },
        { $inc: { order: 1 } },
        { session },
      );
    }

    await this.tasks.updateOne({ _id: task.id }, { order: newOrder }, { session });
  }

  // Close the gap in the old column, open a gap in the new one, move the task into it.
  private async handleCategoryChange(
    task: Task,
    targetCategory: Types.ObjectId,
    newOrder: number,
    session: ClientSession,
  ) {
    await this.tasks.updateMany(
      { category: task.category, order: { $gt: task.order } },
      { $inc: { order: -1 } },
      { session },
    );

    await this.tasks.updateMany(
      { category: targetCategory, order: { $gte: newOrder } },
      { $inc: { order: 1 } },
      { session },
    );

    await this.tasks.updateOne({ _id: task.id }, { category: targetCategory, order: newOrder }, { session });
  }

  public async deleteTask(taskId: string, userId: string): Promise<Task> {
    // Delete and close the gap in one transaction, with the column locked,
    // so a failure or a second delete at the same time can't leave a gap.
    await new AccessService().findTaskForMember(taskId, userId);

    return runInTransaction(async (session) => {
      const task = await this.findTaskOr404(taskId, session);
      await this.lockCategory(task.category, session);

      await this.tasks.deleteOne({ _id: task.id }, { session });
      await this.tasks.updateMany(
        { category: task.category, order: { $gt: task.order } },
        { $inc: { order: -1 } },
        { session },
      );

      return task;
    });
  }

  /**
   * Loads a column and bumps its `orderVersion`, inside the transaction.
   *
   * MongoDB transactions only conflict when they write the same document. Two
   * creates in one column insert different documents, so without this both
   * would count n and both take order n. Because every change to a column's
   * task orders first writes the column itself, two such changes always
   * conflict: MongoDB aborts one and runInTransaction retries it on fresh
   * data. Same idea as SELECT ... FOR UPDATE on the parent row in SQL.
   */
  private async lockCategory(categoryId: unknown, session: ClientSession) {
    const id = String(categoryId);
    if (!Types.ObjectId.isValid(id)) throw new HttpException(404, 'Category not found');

    const category = await categoryModel.findOneAndUpdate(
      { _id: id },
      { $inc: { orderVersion: 1 } },
      { new: true, session },
    );
    if (!category) throw new HttpException(404, 'Category not found');

    return category;
  }

  private async findTaskOr404(taskId: string, session: ClientSession) {
    const task = Types.ObjectId.isValid(taskId) ? await this.tasks.findById(taskId).session(session) : null;
    if (!task) throw new HttpException(404, 'Task not found');
    return task;
  }

  private async positionsIn(categoryId: string): Promise<TaskPosition[]> {
    const tasks = await this.tasks.find({ category: categoryId }).select('_id order').sort({ order: 1 }).lean();
    return tasks.map((t: any) => ({ id: t._id.toString(), order: t.order }));
  }

  public async addTaskAttachment(taskId: string, attachmentData: any): Promise<Task> {
    if (isEmpty(taskId)) throw new HttpException(400, 'TaskId is empty');

    const updateTaskById: Task = await this.tasks.findById(taskId);
    if (!updateTaskById) throw new HttpException(409, 'Task not found');

    // Add the new attachment to the array
    if (!updateTaskById.attachments) {
      updateTaskById.attachments = [];
    }

    updateTaskById.attachments.push(attachmentData);

    const updatedTask = await this.tasks.findByIdAndUpdate(
      { _id: updateTaskById.id },
      { attachments: updateTaskById.attachments, updatedAt: new Date() },
      { new: true },
    );

    return updatedTask;
  }

  public async removeTaskAttachment(taskId: string, publicId: string, userId: string): Promise<Task> {
    const task: Task = await new AccessService().findTaskForMember(taskId, userId);

    // The file must belong to this task. Without this, a member could delete
    // another board's Cloudinary file by sending its public_id.
    if (!task.attachments) {
      throw new HttpException(404, 'Attachment not found');
    }

    const filteredAttachments = task.attachments.filter((attachment) => attachment.public_id !== publicId);

    if (filteredAttachments.length === task.attachments.length) {
      throw new HttpException(404, 'Attachment not found');
    }

    const updatedTask = await this.tasks.findByIdAndUpdate(
      { _id: task.id },
      { attachments: filteredAttachments, updatedAt: new Date() },
      { new: true },
    );

    return updatedTask;
  }
}

export default TaskService;
