import { model, Schema, Document } from "mongoose";
import { User } from "@interfaces/users.interface";
import categoryModel from "./categories.model";

const userSchema: Schema = new Schema({
    username: {
        type: String,
        unique: true,
        required: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    profilePicture: {
        type: String,
        default: "/default-profile-picture.jpg",
    },
});

userSchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

const PROFILE_PICTURE_URL =
    process.env.NODE_ENV === "production"
        ? "https://verve-iie4.onrender.com/user/uploads/"
        : "http://localhost:8000/user/uploads/";

userSchema.virtual("profilePictureURL").get(function () {
    return `${PROFILE_PICTURE_URL}${this.id}`;
});

// Ensure virtual fields are serialised.
userSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
        ret.profilePicture = ret.profilePictureURL; // Change the field value
        delete ret.profilePictureURL; // Remove the virtual from the output
    },
});

userSchema.pre<User & Document>("remove", async function (next) {
    try {
        // Delete the entries in categoryModel, taskModel

        const categories = await categoryModel.find({ user: this._id });

        categories.forEach(async (category) => {
            await category.remove();
        });

        next();
    } catch (error) {
        next(error);
    }
});

const userModel = model<User & Document>("User", userSchema);

export default userModel;
