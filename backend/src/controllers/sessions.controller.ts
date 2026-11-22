import { NextFunction, Response } from 'express';
import { RequestWithUser } from '../types/express';
import { CreateSessionDto } from '@dtos/sessions.dto';
import { Session } from '@interfaces/sessions.interface';
import sessionService from '@services/sessions.service';

class SessionsController {
  public sessionService = new sessionService();

  public getSessionsByUserId = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const userId: string = req.user.id;
      const findAllSessionsData: Session[] = await this.sessionService.findSessionsByUserId(userId);

      res.status(200).json(findAllSessionsData);
    } catch (error) {
      next(error);
    }
  };

  public createSession = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const sessionData: CreateSessionDto = req.body;
      const createSessionData: Session = await this.sessionService.createSession(sessionData, req.user.id);

      res.status(201).json(createSessionData);
    } catch (error) {
      next(error);
    }
  };
}

export default SessionsController;
