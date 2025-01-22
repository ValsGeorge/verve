import { CreateLabelDto, UpdateLabelDto } from "@/dtos/labels.dto";
import { Labels } from "@/interfaces/labels.interface";
import labelModel from "@/models/labels.model";
import taskModel from "@/models/tasks.model";
import { HttpException } from "@/exceptions/HttpException";
import { isEmpty } from "class-validator";

class LabelService {
    public labels = labelModel;

    public async findAllLabelsByBoardIdAndUserId(
        boardId: string,
        userId: string
    ): Promise<Labels[]> {
        const labels: Labels[] = await this.labels.find({
            board: boardId,
            user: userId,
        });
        return labels;
    }

    public async findAllLabelByBoardId(boardId: string): Promise<Labels[]> {
        const labels: Labels[] = await this.labels.find({
            board: boardId,
        });
        return labels;
    }

    public async findAllLabelByUserId(userId: string): Promise<Labels[]> {
        const labels: Labels[] = await this.labels.find({ user: userId });
        return labels;
    }

    public async createLabel(labelData: CreateLabelDto): Promise<Labels> {
        const createLabelData: Labels = await this.labels.create(labelData);
        return createLabelData;
    }

    public async findLabelById(labelId: string): Promise<Labels> {
        const label: Labels = await this.labels.findById(labelId);
        return label;
    }

    public async updateLabel(
        labelId: string,
        labelData: UpdateLabelDto
    ): Promise<Labels> {
        const updateLabelData: Labels = await this.labels.findByIdAndUpdate(
            labelId,
            labelData
        );
        return updateLabelData;
    }

    public async deleteLabel(labelId: string): Promise<void> {
        if (isEmpty(labelId)) throw new HttpException(400, "LabelId is empty");

        // First remove the label from all tasks that use it
        await taskModel.updateMany(
            { labels: labelId },
            { $pull: { labels: labelId } }
        );

        // Then delete the label itself
        const deleteLabel = await this.labels.findByIdAndDelete(labelId);
        if (!deleteLabel) throw new HttpException(409, "Label not found");
    }
}

export default LabelService;
