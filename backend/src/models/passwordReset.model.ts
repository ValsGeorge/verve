import { model, Schema } from "mongoose";

const passwordResetSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User",
    },
    token: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
});

const passwordResetModel = model("PasswordReset", passwordResetSchema);
export default passwordResetModel;
