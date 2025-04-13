import { NextFunction, Response } from "express";
import { RequestWithUser } from "../types/express";
import ChecklistService from "@/services/checklist.service";
import { Checklist } from "@/interfaces/checklist.interface";
import { CreateChecklistDto, UpdateChecklistDto } from "@/dtos/checklist.dto";

class ChecklistsController {
    public checklistService = new ChecklistService();

    public getChecklistsByTaskId = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const taskId: string = req.params.taskId;
            const findAllChecklistsData: Checklist[] =
                await this.checklistService.findAllChecklistsByTaskId(taskId);
            res.status(200).json(findAllChecklistsData);
        } catch (error) {
            next(error);
        }
    };

    public createChecklist = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const checklistData: CreateChecklistDto = req.body;
            const createChecklistData: Checklist =
                await this.checklistService.createChecklist(
                    checklistData,
                    req.user.id
                );
            res.status(201).json(createChecklistData);
        } catch (error) {
            next(error);
        }
    };

    public updateChecklist = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const checklistId: string = req.params.id;
            const checklistData: UpdateChecklistDto = req.body;
            const updateChecklistData: Checklist =
                await this.checklistService.updateChecklist(
                    checklistId,
                    checklistData,
                    req.user.id
                );
            res.status(200).json(updateChecklistData);
        } catch (error) {
            next(error);
        }
    };

    public deleteChecklist = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const checklistId: string = req.params.id;
            const deleteChecklistData: Checklist =
                await this.checklistService.deleteChecklist(
                    checklistId,
                    req.user.id
                );
            res.status(200).json(deleteChecklistData);
        } catch (error) {
            next(error);
        }
    };
}

export default ChecklistsController;
