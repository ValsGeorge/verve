import { CreateSessionDto } from '@/dtos/sessions.dto';
import { Session } from '../interfaces/sessions.interface';
import SessionModel from '../models/sessions.model';
import { isEmpty } from '../utils/util';
import { HttpException } from '../exceptions/HttpException';

class SessionService {
  public sessions = SessionModel;

  public async findSessionsByUserId(userId: string): Promise<Session[]> {
    if (isEmpty(userId)) throw new HttpException(400, 'UserId is empty');

    const findSessions: Session[] = await this.sessions.find({
      user: userId,
    });
    if (!findSessions) throw new HttpException(409, 'Sessions not found');

    return findSessions;
  }

  public async createSession(sessionData: CreateSessionDto, userId: string): Promise<Session> {
    try {
      if (isEmpty(sessionData)) {
        throw new HttpException(400, 'Session data is empty');
      }

      if (isEmpty(userId)) {
        throw new HttpException(400, 'User ID is empty');
      }

      const creationValues = {
        sessionStart: new Date(sessionData.sessionStart),
        sessionEnd: new Date(sessionData.sessionEnd),
        sessionType: sessionData.sessionType,
        sessionHours: sessionData.sessionHours,
        sessionMinutes: sessionData.sessionMinutes,
        sessionSeconds: sessionData.sessionSeconds,
      };

      const createSessionData: Session = await this.sessions.create({
        ...creationValues,
        user: userId,
      });
      return createSessionData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, 'An error occurred while creating session');
    }
  }
}

export default SessionService;
