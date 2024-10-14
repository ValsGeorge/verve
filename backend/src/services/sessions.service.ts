import { CreateSessionDto } from "@/dtos/sessions.dto";
import { Session } from "../interfaces/sessions.interface";
import SessionModel from "../models/sessions.model";
import { isEmpty } from "../utils/util";
import { HttpException } from "../exceptions/HttpException";

class SessionService {
    public sessions = SessionModel;

    public async findAllSession(): Promise<Session[]> {
        const sessions: Session[] = await this.sessions.find();
        return sessions;
    }

    public async findSessionById(sessionId: string): Promise<Session> {
        if (isEmpty(sessionId))
            throw new HttpException(400, "SessionId is empty");

        const findSession: Session = await this.sessions.findOne({
            _id: sessionId,
        });
        if (!findSession) throw new HttpException(409, "Session not found");

        return findSession;
    }

    public async findSessionsByUserId(userId: string): Promise<Session[]> {
        if (isEmpty(userId)) throw new HttpException(400, "UserId is empty");

        const findSessions: Session[] = await this.sessions.find({
            user: userId,
        });
        if (!findSessions) throw new HttpException(409, "Sessions not found");

        return findSessions;
    }

    public async createSession(
        sessionData: CreateSessionDto,
        userId: string
    ): Promise<Session> {
        if (isEmpty(sessionData))
            throw new HttpException(400, "Session data is empty");

        const creationValues = {
            session_start: new Date(sessionData.sessionStart),
            session_end: new Date(sessionData.sessionEnd),
            session_type: sessionData.sessionType,
            session_hours: sessionData.sessionHours,
            session_minutes: sessionData.sessionMinutes,
            session_seconds: sessionData.sessionSeconds,
        };

        const createSessionData: Session = await this.sessions.create({
            ...creationValues,
            user: userId,
        });
        return createSessionData;
    }
}

export default SessionService;
