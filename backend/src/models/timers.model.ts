import { model, Schema, Document } from "mongoose";
import { Timer } from "@interfaces/timers.interface";

const timerSchema: Schema = new Schema({
    work_hours: {
        type: Number,
        required: true,
    },
    work_minutes: {
        type: Number,
        required: true,
    },
    work_seconds: {
        type: Number,
        required: true,
    },
    break_hours: {
        type: Number,
        required: true,
    },
    break_minutes: {
        type: Number,
        required: true,
    },
    break_seconds: {
        type: Number,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    auto_restart: {
        type: Boolean,
        required: true,
    },
});

timerSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
timerSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

timerSchema.pre<Timer & Document>("remove", async function (next) {
    try {
        next();
    } catch (error) {
        next(error);
    }
});

const timerModel = model<Timer & Document>("Timer", timerSchema);

export default timerModel;
