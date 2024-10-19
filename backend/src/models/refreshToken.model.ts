import { model, Schema, Document } from "mongoose";
import { RefreshToken } from "@/interfaces/refreshToken.interface";

const refreshTokenSchema: Schema = new Schema(
    {
        token: {
            type: String,
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        isValid: {
            type: Boolean,
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
    },
    { timestamps: true }
);

refreshTokenSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
refreshTokenSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

const refreshTokenModel = model<RefreshToken & Document>(
    "RefreshToken",
    refreshTokenSchema
);

export default refreshTokenModel;
