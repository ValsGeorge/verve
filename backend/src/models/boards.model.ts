import { model, Schema, Document } from 'mongoose';
import { Boards } from '@/interfaces/boards.interface';
import userModel from './users.model';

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
      ref: 'User',
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    code: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
);

boardSchema.virtual('id').get(function (this: Document) {
  return this._id.toHexString();
});

boardSchema.virtual('ownerDetails', {
  ref: 'User',
  localField: 'owner',
  foreignField: '_id',
  justOne: true,
});

boardSchema.virtual('membersDetails', {
  ref: 'User',
  localField: 'members',
  foreignField: '_id',
});

boardSchema.virtual('timer', {
  ref: 'Timer',
  localField: '_id',
  foreignField: 'board',
  justOne: true,
});

// Ensure virtual fields are serialised.
boardSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc: any, ret: any) {
    delete ret._id;
  },
});

// Deleting a board and its contents is done in BoardService.deleteBoard, in
// one transaction. A pre('remove') hook here would not run: the service uses
// findByIdAndDelete, which doesn't trigger document hooks.

const boardModel = model<Boards & Document>('Board', boardSchema);

export default boardModel;
