import { model, Schema, Document } from "mongoose";
import { Session } from "@interfaces/sessions.interface";

const sessionSchema: Schema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    session_type: {
        type: String,
        required: true,
    },
    session_start: {
        type: Date,
        required: true,
    },
    session_end: {
        type: Date,
        required: true,
    },
    session_hours: {
        type: Number,
        required: true,
    },
    session_minutes: {
        type: Number,
        required: true,
    },
    session_seconds: {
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
