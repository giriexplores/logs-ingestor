import { LogItem } from "../services/logService";

interface LogsTableProps {
  logs: LogItem[];
}

const LogsTable = ({ logs }: LogsTableProps): JSX.Element => {
  if (logs.length === 0) {
    return <p className="empty-state">No logs found for current filters.</p>;
  }

  function renderLevel(level: string): JSX.Element {
    let className = "level-label ";

    switch (level) {
      case "error":
        className += "error";
        break;
      case "warn":
        className += "warn";
        break;
      case "info":
        className += "info";
        break;
      case "debug":
        className += "debug";
        break;
      default:
        className += "default";
    }

    return <span className={className}>{level}</span>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Level</th>
            <th>Message</th>
            <th>Resource ID</th>
            <th>Trace ID</th>
            <th>Span ID</th>
            <th>Commit</th>
            <th>Parent Resource ID</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={`${log.traceId}-${log.spanId}-${log.timestamp}-${log._id ?? "row"}`}>
              <td>{new Date(log.timestamp).toLocaleString()}</td>
              <td>{renderLevel(log.level)}</td>
              <td className="message-column">{log.message}</td>
              <td>{log.resourceId}</td>
              <td>{log.traceId}</td>
              <td>{log.spanId}</td>
              <td>{log.commit}</td>
              <td>{log.metadata?.parentResourceId ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LogsTable;
