import { model, Schema, Document } from "mongoose";
import { Timer } from "@interfaces/timers.interface";

const timerSchema: Schema = new Schema({
    workHours: {
        type: Number,
        required: true,
    },
    workMinutes: {
        type: Number,
        required: true,
    },
    workSeconds: {
        type: Number,
        required: true,
    },
    breakHours: {
        type: Number,
        required: true,
    },
    breakMinutes: {
        type: Number,
        required: true,
    },
    breakSeconds: {
        type: Number,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    autoRestart: {
        type: Boolean,
        required: true,
    },
    board: {
        type: Schema.Types.ObjectId,
        ref: "Board",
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
