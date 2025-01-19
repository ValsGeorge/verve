import { model, Schema, Document } from "mongoose";
import { Labels } from "@interfaces/labels.interface";

const labelSchema: Schema = new Schema({
    color: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: false,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    board: {
        type: Schema.Types.ObjectId,
        ref: "Board",
        required: true,
    },
});

labelSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
labelSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

const labelModel = model<Labels & Document>("Label", labelSchema);

export default labelModel;
