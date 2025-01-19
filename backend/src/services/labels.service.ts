import { CreateLabelDto, UpdateLabelDto } from "@/dtos/labels.dto";
import { Labels } from "@/interfaces/labels.interface";
import labelModel from "@/models/labels.model";

class LabelService {
    public labels = labelModel;

    public async findAllLabelByBoardId(
        boardId: string,
        userId: string
    ): Promise<Labels[]> {
        const labels: Labels[] = await this.labels.find({
            board: boardId,
            user: userId,
        });
        return labels;
    }

    public async findAllLabelByUserId(userId: string): Promise<Labels[]> {
        const labels: Labels[] = await this.labels.find({ user: userId });
        return labels;
    }

    public async createLabel(labelData: CreateLabelDto): Promise<Labels> {
        console.log("labelData: ", labelData);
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

    public async deleteLabel(labelId: string): Promise<Labels> {
        const deleteLabelData: Labels = await this.labels.findByIdAndDelete(
            labelId
        );
        return deleteLabelData;
    }
}

export default LabelService;
