import { FilterQuery } from "mongoose";
import { ILogDocument } from "../models/Log";

export interface SearchFilters {
  level?: string;
  message?: string;
  resourceId?: string;
  traceId?: string;
  spanId?: string;
  commit?: string;
  parentResourceId?: string;
  startTime?: Date;
  endTime?: Date;
}

export const buildSearchQuery = (filters: SearchFilters): FilterQuery<ILogDocument> => {
  const query: FilterQuery<ILogDocument> = {};

  if (filters.level) query.level = filters.level;
  if (filters.resourceId) query.resourceId = filters.resourceId;
  if (filters.traceId) query.traceId = filters.traceId;
  if (filters.spanId) query.spanId = filters.spanId;
  if (filters.commit) query.commit = filters.commit;
  if (filters.parentResourceId) query["metadata.parentResourceId"] = filters.parentResourceId;

  if (filters.startTime || filters.endTime) {
    query.timestamp = {};

    if (filters.startTime) {
      query.timestamp.$gte = filters.startTime;
    }

    if (filters.endTime) {
      query.timestamp.$lte = filters.endTime;
    }
  }

  if (filters.message) {
    query.$text = { $search: filters.message };
  }

  return query;
};
