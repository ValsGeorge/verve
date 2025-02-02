import { model, Schema, Document } from "mongoose";
import { Checklist } from "@interfaces/checklist.interface";

const checklistSchema: Schema = new Schema({
    name: {
        type: String,
        required: true,
    },
    completed: {
        type: Boolean,
        default: false,
    },
    task: {
        type: Schema.Types.ObjectId,
        ref: "Task",
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

checklistSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

checklistSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

const checklistModel = model<Checklist & Document>(
    "Checklist",
    checklistSchema
);

export default checklistModel;
