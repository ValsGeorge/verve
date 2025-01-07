import { NextFunction, Response } from "express";
import { RequestWithUser } from "@interfaces/auth.interface";
import {
    CreateTimerDto,
    UpdateBoardTimerDto,
    UpdatePersonalTimerDto,
} from "@/dtos/timers.dto";
import { Timer } from "@/interfaces/timers.interface";
import timerService from "@/services/timers.service";

class TimersController {
    public timerService = new timerService();

    public getTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId = req.params.boardId;
            const userId = req.user.id;
            const findTimerData: Timer =
                await this.timerService.findTimerByUserIdAndBoardId(
                    userId,
                    boardId
                );
            res.status(200).json(findTimerData);
        } catch (error) {
            next(error);
        }
    };

    public getTimerById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerId: string = req.params.id;
            const findOneTimerData: Timer =
                await this.timerService.findTimerById(timerId);
            res.status(200).json(findOneTimerData);
        } catch (error) {
            next(error);
        }
    };

    public getPersonalTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId = req.user.id;
            console.log("userId: ", userId);
            const findPersonalTimerData: Timer =
                await this.timerService.findPersonalTimerByUserId(userId);
            console.log("findPersonalTimerData: ", findPersonalTimerData);
            res.status(200).json(findPersonalTimerData);
        } catch (error) {
            next(error);
        }
    };

    public getBoardTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId = req.params.boardId;
            const findBoardTimerData: Timer =
                await this.timerService.findBoardTimerByBoardId(boardId);
            res.status(200).json(findBoardTimerData);
        } catch (error) {
            next(error);
        }
    };

    public createTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerData: CreateTimerDto = req.body;
            const createTimerData: Timer = await this.timerService.createTimer(
                timerData,
                req.user.id
            );
            res.status(201).json(createTimerData);
        } catch (error) {
            next(error);
        }
    };

    public updatePersonalTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerId: string = req.params.id;
            const timerData: UpdatePersonalTimerDto = req.body;
            const updateTimerData: Timer =
                await this.timerService.updatePersonalTimer(timerId, timerData);
            res.status(200).json(updateTimerData);
        } catch (error) {
            next(error);
        }
    };

    public updateBoardTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerId: string = req.params.id;
            const timerData: UpdateBoardTimerDto = req.body;
            const updateTimerData: Timer =
                await this.timerService.updateBoardTimer(timerId, timerData);
            res.status(200).json(updateTimerData);
        } catch (error) {
            next(error);
        }
    };

    public deletePersonalTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerId: string = req.params.id;
            const deleteTimerData: Timer = await this.timerService.deleteTimer(
                timerId
            );
            res.status(200).json(deleteTimerData);
        } catch (error) {
            next(error);
        }
    };

    public deleteBoardTimer = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const timerId: string = req.params.id;
            const deleteTimerData: Timer = await this.timerService.deleteTimer(
                timerId
            );
            res.status(200).json(deleteTimerData);
        } catch (error) {
            next(error);
        }
    };
}

export default TimersController;
