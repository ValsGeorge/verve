import { model, Schema, Document } from "mongoose";
import { Categories } from "@/interfaces/categories.interface";
import taskModel from "./tasks.model";

const categorySchema: Schema = new Schema({
    name: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        required: true,
    },
    updatedAt: {
        type: Date,
        required: true,
    },
    order: {
        type: Number,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    board: {
        type: Schema.Types.ObjectId,
        ref: "Board",
    },
    tasks: [
        {
            type: Schema.Types.ObjectId,
            ref: "Task",
        },
    ],
    category: {
        type: Schema.Types.ObjectId,
        ref: "Category",
    },
});

categorySchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

categorySchema.virtual("userDetails", {
    ref: "User",
    localField: "user",
    foreignField: "_id",
    justOne: true,
});

categorySchema.virtual("boardDetails", {
    ref: "Board",
    localField: "board",
    foreignField: "_id",
    justOne: true,
});

categorySchema.virtual("tasksDetails", {
    ref: "Task",
    localField: "tasks",
    foreignField: "_id",
});

// Ensure virtual fields are serialised.
categorySchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

categorySchema.pre<Categories & Document>("remove", async function (next) {
    try {
        // Delete the entries from taskModel
        // Call the remove() method on each task
        const tasks = await taskModel.find({ category: this.id });

        tasks.forEach(async (task) => {
            await task.remove();
        });

        next();
    } catch (error) {
        next(error);
    }
});

const categoryModel = model<Categories & Document>("Category", categorySchema);

export default categoryModel;
