import { NextFunction, Response } from "express";
import { RequestWithUser } from "../types/express";
import LabelService from "@/services/labels.service";
import { Labels } from "@/interfaces/labels.interface";
import { CreateLabelDto, UpdateLabelDto } from "@/dtos/labels.dto";

class LabelsController {
    public labelService = new LabelService();

    public getLabels = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.boardId;
            const findAllLabelsData: Labels[] =
                await this.labelService.findAllLabelByBoardId(
                    boardId,
                    req.user.id
                );
            res.status(200).json(findAllLabelsData);
        } catch (error) {
            next(error);
        }
    };

    public getLabelById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const labelId: string = req.params.labelId;
            const findLabelData: Labels = await this.labelService.findLabelById(
                labelId
            );
            res.status(200).json(findLabelData);
        } catch (error) {
            next(error);
        }
    };

    public getLabelsByBoardId = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.boardId;
            const findAllLabelsData: Labels[] =
                await this.labelService.findAllLabelByBoardId(
                    boardId,
                    req.user.id
                );
            res.status(200).json(findAllLabelsData);
        } catch (error) {
            next(error);
        }
    };

    public getLabelsByUserId = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.user.id;
            const findAllLabelsData: Labels[] =
                await this.labelService.findAllLabelByUserId(userId);
            res.status(200).json(findAllLabelsData);
        } catch (error) {
            next(error);
        }
    };

    public createLabel = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const labelData = req.body;
            const userId: string = req.user.id;
            const createLabelData: Labels = await this.labelService.createLabel(
                {
                    ...labelData,
                    user: userId,
                }
            );
            res.status(201).json(createLabelData);
        } catch (error) {
            next(error);
        }
    };

    public updateLabel = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        console.log("req.body: ", req.body);
        console.log("req.params: ", req.params);
        try {
            const labelId: string = req.params.labelId;
            const labelData: UpdateLabelDto = req.body;
            const updateLabelData: Labels = await this.labelService.updateLabel(
                labelId,
                labelData
            );
            res.status(200).json(updateLabelData);
        } catch (error) {
            next(error);
        }
    };

    public deleteLabel = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const labelId: string = req.params.labelId;
            await this.labelService.deleteLabel(labelId);
            res.status(200).json({ message: "Label deleted successfully" });
        } catch (error) {
            next(error);
        }
    };
}

export default LabelsController;
