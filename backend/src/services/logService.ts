import { LogModel } from "../models/Log";
import { parsePagination } from "../utils/pagination";
import { SearchFilters, buildSearchQuery } from "../utils/queryBuilder";

export interface LogInput {
  level: string;
  message: string;
  resourceId: string;
  timestamp: Date;
  traceId: string;
  spanId: string;
  commit: string;
  metadata: Record<string, unknown>;
}

interface BatchQueueItem {
  log: LogInput;
  resolve: () => void;
  reject: (error: unknown) => void;
}

class LogBatchWriter {
  private readonly queue: BatchQueueItem[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private isFlushing = false;

  constructor(
    private readonly batchSize: number,
    private readonly flushIntervalMs: number
  ) {}

  enqueue(log: LogInput): Promise<void> {
    return new Promise((resolve, reject) => {
      this.queue.push({ log, resolve, reject });

      if (this.queue.length >= this.batchSize) {
        void this.flush();
        return;
      }

      if (!this.flushTimer) {
        this.flushTimer = setTimeout(() => {
          void this.flush();
        }, this.flushIntervalMs);
      }
    });
  }

  async enqueueMany(logs: LogInput[]): Promise<void> {
    await Promise.all(logs.map((log) => this.enqueue(log)));
  }

  private async flush(): Promise<void> {
    if (this.isFlushing || this.queue.length === 0) {
      return;
    }

    this.isFlushing = true;

    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    try {
      while (this.queue.length > 0) {
        const batch = this.queue.splice(0, this.batchSize);

        try {
          // insertMany improves throughput for ingestion-heavy workloads.
          await LogModel.insertMany(
            batch.map((item) => item.log),
            { ordered: false }
          );

          batch.forEach((item) => item.resolve());
        } catch (error) {
          batch.forEach((item) => item.reject(error));
        }
      }
    } finally {
      this.isFlushing = false;
    }
  }
}

const batchSize = Number(process.env.BATCH_SIZE ?? 200);
const flushIntervalMs = Number(process.env.BATCH_FLUSH_MS ?? 250);
const maxPageSize = Number(process.env.MAX_PAGE_SIZE ?? 100);
const defaultPageSize = Number(process.env.DEFAULT_PAGE_SIZE ?? 50);

const batchWriter = new LogBatchWriter(batchSize, flushIntervalMs);

export const ingestLogs = async (logs: LogInput[]): Promise<{ insertedCount: number }> => {
  await batchWriter.enqueueMany(logs);

  return {
    insertedCount: logs.length
  };
};

export interface SearchResult {
  data: Record<string, unknown>[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const searchLogs = async (
  filters: SearchFilters,
  page?: number,
  limit?: number
): Promise<SearchResult> => {
  const query = buildSearchQuery(filters);
  const pagination = parsePagination({
    page,
    limit,
    maxLimit: maxPageSize,
    defaultLimit: defaultPageSize
  });

  const [data, total] = await Promise.all([
    LogModel.find(query)
      .sort({ timestamp: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    LogModel.countDocuments(query)
  ]);

  return {
    data: data as Record<string, unknown>[],
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / pagination.limit))
    }
  };
};
