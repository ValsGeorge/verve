import { NextFunction, Response } from 'express';
import { RequestWithUser } from '../types/express';
import { CreateTaskDto, UpdateTaskDto, UpdateTaskOrderDto } from '@dtos/tasks.dto';
import { Task } from '@interfaces/tasks.interface';
import taskService from '@services/tasks.service';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import { HttpException } from '@exceptions/HttpException';
import AccessService from '@services/access.service';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '@/middlewares/fileValidation.middleware';

class TasksController {
  public taskService = new taskService();
  public upload: multer.Multer;

  constructor() {
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    // Configure storage for task attachments
    const storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: async (req, file) => ({
        folder: 'task-attachments',
        allowedFormats: ['jpg', 'png', 'jpeg', 'pdf', 'doc', 'docx'],
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
        public_id: Date.now().toString() + '-' + file.originalname.replace(/\s+/g, '-'),
      }),
    });

    // CloudinaryStorage uploads while upload.single() runs, before the
    // controller. So the checks go here: limits and fileFilter run before
    // anything is stored.
    this.upload = multer({
      storage,
      limits: { fileSize: MAX_FILE_SIZE, files: 1 },
      fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
          return cb(new HttpException(400, 'Invalid file type'));
        }

        const userId = (req as RequestWithUser).user.id; // set by authMiddleware
        new AccessService()
          .findTaskForMember(req.params.id, userId)
          .then(() => cb(null, true)) // member: upload the file
          .catch((err) => cb(err)); // stranger: 404, nothing stored
      },
    });
  }

  public getTasks = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const boardId: string = req.params.boardId;
      const userId: string = req.user.id;
      const findAllTasksData: Task[] = await this.taskService.findAllTask(boardId, userId);

      res.status(200).json(findAllTasksData);
    } catch (error) {
      next(error);
    }
  };

  public getTaskById = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskId: string = req.params.id;
      const findOneTaskData: Task = await this.taskService.findTaskById(taskId);

      res.status(200).json(findOneTaskData);
    } catch (error) {
      next(error);
    }
  };

  public createTask = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskData: CreateTaskDto = req.body;
      const createTaskData: Task = await this.taskService.createTask(taskData, req.user.id);

      res.status(201).json(createTaskData);
    } catch (error) {
      next(error);
    }
  };

  public updateTask = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskId: string = req.params.id;
      const taskData: UpdateTaskDto = req.body;
      const updateTaskData: Task = await this.taskService.updateTask(taskId, taskData, req.user.id);

      res.status(200).json(updateTaskData);
    } catch (error) {
      next(error);
    }
  };

  public updateTaskOrder = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const orderData: UpdateTaskOrderDto = req.body;
      const updateTaskOrderData = await this.taskService.updateTaskOrder(orderData, req.user.id);

      res.status(200).json(updateTaskOrderData);
    } catch (error) {
      next(error);
    }
  };

  public deleteTask = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskId: string = req.params.id;
      const deleteTaskData: Task = await this.taskService.deleteTask(taskId, req.user.id);

      res.status(200).json(deleteTaskData);
    } catch (error) {
      next(error);
    }
  };

  public uploadTaskAttachment = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskId: string = req.params.id;
      const file = req.file;

      if (!file) {
        throw new Error('No file uploaded');
      }

      const attachmentData = {
        url: file.path, // Cloudinary URL
        public_id: file.filename,
        filename: file.originalname,
      };

      const updateTaskData = await this.taskService.addTaskAttachment(taskId, attachmentData);

      res.status(200).json({
        attachment: attachmentData,
        message: 'File uploaded successfully',
      });
    } catch (error) {
      // The file is already in Cloudinary. Remove it so it isn't left with no
      // task pointing to it. A failed cleanup must not hide the real error.
      if (req.file) await cloudinary.uploader.destroy(req.file.filename).catch(() => undefined);
      next(error);
    }
  };

  public deleteTaskAttachment = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const taskId: string = req.params.id;
      const public_id: string = decodeURIComponent(req.params.publicId);

      const updateTaskData = await this.taskService.removeTaskAttachment(taskId, public_id, req.user.id);

      // Delete from Cloudinary
      await cloudinary.uploader.destroy(public_id);

      res.status(200).json({
        message: 'File deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

export default TasksController;
