import { model, Schema, Document } from 'mongoose';
import { Task } from '@interfaces/tasks.interface';
import { PUBLIC_USER_FIELDS } from '@models/users.model';

const taskSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: false,
  },
  createdAt: {
    type: Date,
    required: true,
  },
  updatedAt: {
    type: Date,
    required: true,
  },
  completedAt: {
    type: Date,
    required: false,
  },
  dueDate: {
    type: Date,
    required: false,
  },
  order: {
    type: Number,
    required: true,
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  completed: {
    type: Boolean,
    required: false,
  },
  members: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  attachments: [
    {
      url: { type: String, required: false },
      public_id: { type: String, required: false },
      filename: { type: String, required: false },
    },
  ],
  labels: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Label',
      required: false,
      default: [],
    },
  ],
  // No checklist field here: each checklist points to its task (checklist.task),
  // and the task dialog loads them with GET /checklists/task/:taskId.
});

// Add populate to labels
taskSchema.pre(/^find/, function () {
  this.populate('labels');
});

taskSchema.virtual('id').get(function (this: Document) {
  return this._id.toHexString();
});

taskSchema.pre(/^find/, function () {
  this.populate('members', PUBLIC_USER_FIELDS);
});

// Ensure virtual fields are serialised.
taskSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc: any, ret: any) {
    delete ret._id;
  },
});

taskSchema.pre<Task & Document>('remove', async function (next) {
  try {
    next();
  } catch (error) {
    next(error);
  }
});

const taskModel = model<Task & Document>('Task', taskSchema);

export default taskModel;
