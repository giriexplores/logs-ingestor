import { Document, Schema, model } from "mongoose";

export interface LogMetadata {
  parentResourceId?: string;
  [key: string]: unknown;
}

export interface ILog {
  level: string;
  message: string;
  resourceId: string;
  timestamp: Date;
  traceId: string;
  spanId: string;
  commit: string;
  metadata: LogMetadata;
}

export interface ILogDocument extends ILog, Document {}

const MetadataSchema = new Schema<LogMetadata>(
  {
    parentResourceId: {
      type: String,
      trim: true
    }
  },
  {
    _id: false,
    strict: false
  }
);

const LogSchema = new Schema<ILogDocument>(
  {
    level: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    resourceId: { type: String, required: true, trim: true },
    timestamp: { type: Date, required: true },
    traceId: { type: String, required: true, trim: true },
    spanId: { type: String, required: true, trim: true },
    commit: { type: String, required: true, trim: true },
    metadata: { type: MetadataSchema, default: {} }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Index strategy for assignment filters and text search.
LogSchema.index({ level: 1 });
LogSchema.index({ resourceId: 1 });
LogSchema.index({ timestamp: -1 });
LogSchema.index({ traceId: 1 });
LogSchema.index({ spanId: 1 });
LogSchema.index({ commit: 1 });
LogSchema.index({ "metadata.parentResourceId": 1 });
LogSchema.index({ message: "text" });

export const LogModel = model<ILogDocument>("Log", LogSchema, "logs");
