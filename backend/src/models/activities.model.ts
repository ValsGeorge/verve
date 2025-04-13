import { model, Schema, Document } from "mongoose";
import { Activities, ActivityType } from "@/interfaces/activities.interface";

const activitySchema: Schema = new Schema(
    {
        task: {
            type: Schema.Types.ObjectId,
            ref: "Task",
            required: true,
        },
        type: {
            type: String,
            enum: Object.values(ActivityType),
            required: true,
        },
        performedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        changes: [
            {
                field: {
                    type: String,
                    required: true,
                },
                oldValue: {
                    type: Schema.Types.Mixed,
                    required: false,
                    refPath: "changes.field",
                },
                newValue: {
                    type: Schema.Types.Mixed,
                    required: false,
                    refPath: "changes.field",
                },
                displayValue: {
                    type: String,
                    required: false,
                },
            },
        ],
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            versionKey: false,
            transform: function (doc: any, ret: any) {
                ret.id = ret._id;
                delete ret._id;
            },
        },
        toObject: {
            virtuals: true,
            versionKey: false,
            transform: function (doc: any, ret: any) {
                ret.id = ret._id;
                delete ret._id;
            },
        },
    }
);

activitySchema.virtual("id").get(function (this: Document) {
    return this._id.toHexString();
});

activitySchema.virtual("performedByDetails", {
    ref: "User",
    localField: "performedBy",
    foreignField: "_id",
    justOne: true,
});

activitySchema.virtual("taskDetails", {
    ref: "Task",
    localField: "task",
    foreignField: "_id",
    justOne: true,
});

// Create a non-unique index for better query performance
activitySchema.index({ task: 1, type: 1, performedBy: 1 });

const activityModel = model<Activities & Document>("Activity", activitySchema);

export default activityModel;
