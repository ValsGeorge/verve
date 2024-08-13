import { model, Schema, Document } from "mongoose";
import { Rooms } from "@/interfaces/rooms.interface";
import userModel from "./users.model";

const roomSchema: Schema = new Schema(
    {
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
        code: {
            type: String,
            required: true,
            unique: true,
        },
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        members: [
            {
                type: Schema.Types.ObjectId,
                ref: "User",
            },
        ],
    },
    { timestamps: true }
);

roomSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
roomSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

const roomModel = model<Rooms & Document>("Room", roomSchema);

export default roomModel;
