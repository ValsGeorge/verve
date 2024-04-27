import { model, Schema, Document } from "mongoose";
import { Categories } from "@/interfaces/categories.interface";
import taskModel from "./tasks.model";

const categorySchema: Schema = new Schema({
    name: {
        type: String,
        required: true,
    },
    created_at: {
        type: Date,
        required: true,
    },
    updated_at: {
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
        console.log("Removing tasks from category: ", this.id);
        const tasks = await taskModel.find({ category: this.id });
        console.log("tasks: ", tasks);

        tasks.forEach(async (task) => {
            console.log("task: ", task);
            await task.remove();
        });

        next();
    } catch (error) {
        next(error);
    }
});

const categoryModel = model<Categories & Document>("Category", categorySchema);

export default categoryModel;
