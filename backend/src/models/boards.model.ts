import { model, Schema, Document } from "mongoose";
import { Boards } from "@/interfaces/boards.interface";
import userModel from "./users.model";
import categoryModel from "./categories.model";
import messagesModel from "./messages.model";
import timerModel from "./timers.model";

const boardSchema: Schema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: false,
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        members: [
            {
                type: Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        code: {
            type: String,
            required: false,
        },
        order: {
            type: Number,
            required: true,
        },
    },
    { timestamps: true }
);

boardSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

boardSchema.virtual("ownerDetails", {
    ref: "User",
    localField: "owner",
    foreignField: "_id",
    justOne: true,
});

boardSchema.virtual("membersDetails", {
    ref: "User",
    localField: "members",
    foreignField: "_id",
});

boardSchema.virtual("timer", {
    ref: "Timer",
    localField: "_id",
    foreignField: "board",
    justOne: true,
});

// Ensure virtual fields are serialised.
boardSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

boardSchema.pre<Boards & Document>("remove", async function (next) {
    try {
        // Delete the entries from categoryModel
        // Call the remove() method on each category
        const categories = await categoryModel.find({ board: this.id });

        categories.forEach(async (category) => {
            await category.remove();
        });

        // Delete the entries from messagesModel
        const messages = await messagesModel.find({ board: this.id });
        messages.forEach(async (message) => {
            await message.remove();
        });

        // Delete the entries from timerModel
        const timer = await timerModel.find({ board: this.id });
        timer.forEach(async (timer) => {
            await timer.remove();
        });

        return next();
    } catch (error) {
        return next(error);
    }
});

const boardModel = model<Boards & Document>("Board", boardSchema);

export default boardModel;
