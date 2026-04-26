import { FormEvent } from "react";

export interface SearchFormValues {
  level: string;
  message: string;
  resourceId: string;
  traceId: string;
  spanId: string;
  commit: string;
  parentResourceId: string;
  startTime: string;
  endTime: string;
}

interface SearchFormProps {
  values: SearchFormValues;
  loading: boolean;
  onChange: (next: SearchFormValues) => void;
  onSubmit: () => void;
}

const SearchForm = ({ values, loading, onChange, onSubmit }: SearchFormProps): JSX.Element => {
  const updateField = (key: keyof SearchFormValues, value: string | boolean): void => {
    onChange({
      ...values,
      [key]: value
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="grid-fields">
        <label>
          Level
          <select value={values.level} onChange={(event) => updateField("level", event.target.value)}>
            <option value="">Any</option>
            <option value="error">error</option>
            <option value="warn">warn</option>
            <option value="info">info</option>
            <option value="debug">debug</option>
          </select>
        </label>

        <label>
          Message
          <input
            type="text"
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            placeholder="Search message"
          />
        </label>

        <label>
          Resource ID
          <input
            type="text"
            value={values.resourceId}
            onChange={(event) => updateField("resourceId", event.target.value)}
          />
        </label>

        <label>
          Trace ID
          <input type="text" value={values.traceId} onChange={(event) => updateField("traceId", event.target.value)} />
        </label>

        <label>
          Span ID
          <input type="text" value={values.spanId} onChange={(event) => updateField("spanId", event.target.value)} />
        </label>

        <label>
          Commit
          <input type="text" value={values.commit} onChange={(event) => updateField("commit", event.target.value)} />
        </label>

        <label>
          Parent Resource ID
          <input
            type="text"
            value={values.parentResourceId}
            onChange={(event) => updateField("parentResourceId", event.target.value)}
          />
        </label>

        <label>
          Start Time
          <input
            type="datetime-local"
            value={values.startTime}
            onChange={(event) => updateField("startTime", event.target.value)}
          />
        </label>

        <label>
          End Time
          <input
            type="datetime-local"
            value={values.endTime}
            onChange={(event) => updateField("endTime", event.target.value)}
          />
        </label>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Searching..." : "Search"}
      </button>
    </form>
  );
};

export default SearchForm;
