import { model, Schema, Document } from "mongoose";
import { Session } from "@interfaces/sessions.interface";

const sessionSchema: Schema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    sessionType: {
        type: String,
        required: true,
    },
    sessionStart: {
        type: Date,
        required: true,
    },
    sessionEnd: {
        type: Date,
        required: true,
    },
    sessionHours: {
        type: Number,
        required: true,
    },
    sessionMinutes: {
        type: Number,
        required: true,
    },
    sessionSeconds: {
        type: Number,
        required: true,
    },
});

sessionSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
sessionSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

sessionSchema.pre<Session & Document>("remove", async function (next) {
    try {
        next();
    } catch (error) {
        next(error);
    }
});

const sessionModel = model<Session & Document>("Session", sessionSchema);

export default sessionModel;
