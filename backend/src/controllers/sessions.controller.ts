import { NextFunction, Response } from "express";
import { Request } from "@interfaces/req.interface";
import { CreateSessionDto } from "@dtos/sessions.dto";
import { Session } from "@interfaces/sessions.interface";
import sessionService from "@services/sessions.service";

class SessionsController {
    public sessionService = new sessionService();

    public getSessions = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const findAllSessionsData: Session[] =
                await this.sessionService.findAllSession();

            res.status(200).json(findAllSessionsData);
        } catch (error) {
            next(error);
        }
    };

    public getSessionById = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const sessionId: string = req.params.id;
            const findOneSessionData: Session =
                await this.sessionService.findSessionById(sessionId);

            res.status(200).json(findOneSessionData);
        } catch (error) {
            next(error);
        }
    };

    public getSessionsByUserId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.user.id;
            console.log("userId", userId);
            const findAllSessionsData: Session[] =
                await this.sessionService.findSessionsByUserId(userId);

            res.status(200).json(findAllSessionsData);
        } catch (error) {
            next(error);
        }
    };

    public createSession = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const sessionData: CreateSessionDto = req.body;
            const createSessionData: Session =
                await this.sessionService.createSession(
                    sessionData,
                    req.user.id
                );

            res.status(201).json(createSessionData);
        } catch (error) {
            next(error);
        }
    };
}

export default SessionsController;
