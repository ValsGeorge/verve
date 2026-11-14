import { Router } from 'express';
import MessagesController from '@/controllers/messages.controller';
import { CreateMessageDto } from '@/dtos/messages.dto';
import { Routes } from '@interfaces/routes.interface';
import validationMiddleware from '@/middlewares/validation.middleware';
import authMiddleware from '@/middlewares/auth.middleware';
import boardAccessMiddleware from '@/middlewares/boardAccess.middleware';

class MessagesRoute implements Routes {
  public path = '/messages';
  public router = Router();
  public messagesController = new MessagesController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/:boardId/:skip`,
      authMiddleware,
      boardAccessMiddleware,
      this.messagesController.getMessages,
    );

    this.router.delete(`${this.path}/:id`, authMiddleware, this.messagesController.deleteMessage);
  }
}

export default MessagesRoute;
