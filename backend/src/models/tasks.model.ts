import { model, Schema, Document } from "mongoose";
import { Task } from "@interfaces/tasks.interface";

const taskSchema: Schema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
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
    due_date: {
        type: Date,
        required: false,
    },
    order: {
        type: Number,
        required: true,
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: "Category",
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});

taskSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
taskSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

taskSchema.pre<Task & Document>("remove", async function (next) {
    try {
        next();
    } catch (error) {
        next(error);
    }
});

const taskModel = model<Task & Document>("Task", taskSchema);

export default taskModel;
