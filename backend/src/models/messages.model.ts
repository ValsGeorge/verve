import { model, Schema, Document } from "mongoose";
import { Messages } from "@/interfaces/messages.interface";
import userModel from "./users.model";
import boardModel from "./boards.model";

const messageSchema: Schema = new Schema(
    {
        content: {
            type: String,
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
        seenBy: [
            {
                type: Schema.Types.ObjectId,
                ref: "User",
            },
        ],
    },
    { timestamps: true }
);

messageSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

messageSchema.virtual("userDetails", {
    ref: "User",
    localField: "user",
    foreignField: "_id",
    justOne: true,
});

messageSchema.virtual("boardDetails", {
    ref: "Board",
    localField: "board",
    foreignField: "_id",
    justOne: true,
});

messageSchema.virtual("seenByDetails", {
    ref: "User",
    localField: "seenBy",
    foreignField: "_id",
});

// Ensure virtual fields are serialised.
messageSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

const messageModel = model<Messages & Document>("Message", messageSchema);

export default messageModel;
