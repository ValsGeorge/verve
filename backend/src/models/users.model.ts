import { model, Schema, Document } from 'mongoose';
import { User } from '@interfaces/users.interface';
import categoryModel from './categories.model';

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
    select: false,
  },
  profilePicture: {
    type: String,
    default: 'https://res.cloudinary.com/db8wjrkpd/image/upload/v1/profile-pictures/default-profile-picture.jpg',
  },
  // This user's own order of their boards (owned and shared), top to bottom.
  // Hidden by default (select: false) so it isn't sent out whenever a user is
  // loaded, e.g. as a board member. Read it with .select('+boardOrder').
  boardOrder: {
    type: [Schema.Types.ObjectId],
    select: false,
  },
});

userSchema.virtual('id').get(function (this: Document) {
  return this._id.toHexString();
});

// Ensure virtual fields are serialised.
userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc: any, ret: any) {
    delete ret._id;
  },
});

userSchema.pre<User & Document>('remove', async function (next) {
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

export const PUBLIC_USER_FIELDS = 'username profilePicture';

const userModel = model<User & Document>('User', userSchema);

export default userModel;
