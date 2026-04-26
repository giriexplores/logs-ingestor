import { useCallback, useEffect, useState } from "react";
import LogsTable from "../components/LogsTable";
import PaginationControls from "../components/PaginationControls";
import SearchForm, { SearchFormValues } from "../components/SearchForm";
import { LogItem, searchLogs } from "../services/logService";

const POLL_INTERVAL_MS = 5000;

const initialFilters: SearchFormValues = {
  level: "",
  message: "",
  resourceId: "",
  traceId: "",
  spanId: "",
  commit: "",
  parentResourceId: "",
  startTime: "",
  endTime: ""
};

const toIsoIfPresent = (value: string): string | undefined => {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

const LogsPage = (): JSX.Element => {
  const [formValues, setFormValues] = useState<SearchFormValues>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<SearchFormValues>(initialFilters);

  const [logs, setLogs] = useState<LogItem[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("-");
  const [pollingEnabled, setPollingEnabled] = useState(true);

  const fetchData = useCallback(
    async (options?: { silent?: boolean }): Promise<void> => {
      const silent = options?.silent ?? false;

      if (!silent) {
        setLoading(true);
      }

      try {
        setError(null);

        const response = await searchLogs({
          level: appliedFilters.level,
          message: appliedFilters.message,
          resourceId: appliedFilters.resourceId,
          traceId: appliedFilters.traceId,
          spanId: appliedFilters.spanId,
          commit: appliedFilters.commit,
          parentResourceId: appliedFilters.parentResourceId,
          startTime: toIsoIfPresent(appliedFilters.startTime),
          endTime: toIsoIfPresent(appliedFilters.endTime),
          page,
          limit
        });

        setLogs(response.data);
        setTotal(response.pagination.total);
        setTotalPages(response.pagination.totalPages);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (requestError) {
        const message = requestError instanceof Error ? requestError.message : "Unexpected error";
        setError(message);
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [appliedFilters, limit, page]
  );

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!pollingEnabled) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void fetchData({ silent: true });
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [fetchData, pollingEnabled]);

  const handleSearch = (): void => {
    setPage(1);
    setAppliedFilters({ ...formValues });
  };

  const handleLimitChange = (nextLimit: number): void => {
    setLimit(nextLimit);
    setPage(1);
  };

  return (
    <main className="page-container">
      <section className="panel">
        <h1>Log Query Dashboard</h1>
        <p className="subtitle">Filter logs and watch updates every few seconds.</p>

        <SearchForm values={formValues} loading={loading} onChange={setFormValues} onSubmit={handleSearch} />

        <div className="toolbar-row">
          <button type="button" className="secondary" onClick={() => setPollingEnabled((state) => !state)}>
            {pollingEnabled ? "Disable" : "Enable"} auto-refresh
          </button>
          <span>Last updated: {lastUpdated}</span>
        </div>

        {error && <p className="error-text">{error}</p>}

        <LogsTable logs={logs} />

        <PaginationControls
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
        />
      </section>
    </main>
  );
};

export default LogsPage;
