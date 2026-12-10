import { useCallback, useEffect, useState } from "react";
import WorkflowDialog from "../dashboard/WorkflowDialog";
import { apiErrorMessage, apiSuccessMessage } from "../../services/http/client";
import { Toast, useToast } from "../../components/layout/ToastProvider";

const dateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});
const loadingResource = { loading: true, data: null, error: null };
export function formatDate(value) {
  const date = value && new Date(value);
  return date && !Number.isNaN(date.getTime()) ? dateTime.format(date) : "—";
}

export function labelStatus(value) {
  return value == null || value === ""
    ? "Unknown"
    : String(value)
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}

export function Status({ value }) {
  const label = labelStatus(value);
  const tone =
    /^(Active|Bound|Enabled|Verified|Configured|Synced|Approved|Exact Match|Ready)$/i.test(
      label,
    )
      ? "positive"
      : /Inactive|Suspended|Blocked|Failed/i.test(label)
        ? "negative"
        : "neutral";
  return (
    <span className="admin-status" data-tone={tone}>
      {label}
    </span>
  );
}

export function useResource(load) {
  const notify = useToast();
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState(loadingResource);
  useEffect(() => {
    let active = true;
    setState({ ...loadingResource, load });
    Promise.resolve()
      .then(() => active && load())
      .then(
        (data) => {
          if (active) setState({ loading: false, data, error: null, load });
        },
        (error) => {
          if (!active) return;
          setState({ loading: false, data: null, error, load });
          if (error.status !== 401 && error.code !== 'PASSWORD_CHANGE_REQUIRED') notify(apiErrorMessage(error), 'error');
        },
      );
    return () => {
      active = false;
    };
  }, [load, revision, notify]);
  const reload = useCallback(() => setRevision((current) => current + 1), []);
  return { ...(state.load === load ? state : loadingResource), reload };
}

export function Heading({ title, description, children }) {
  return (
    <header className="workspace-heading">
      <div>
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-sub">{description}</p>}
      </div>
      <div className="workspace-actions">{children}</div>
    </header>
  );
}

export function ErrorNote({ error }) {
  if (!error) return null;
  return (
    <div className="admin-error" role="alert">
      <p>{apiErrorMessage(error)}</p>
    </div>
  );
}

export function Resource({ resource, errorMessage, children }) {
  if (resource.loading)
    return (
      <p className="admin-empty" role="status">
        Loading…
      </p>
    );
  if (resource.error)
    return (
      <div className="workspace-panel admin-panel">
        {errorMessage ? <p className="page-sub">{errorMessage}</p> : <ErrorNote error={resource.error} />}
        <button type="button" className="btn-outline" onClick={resource.reload}>
          Retry
        </button>
      </div>
    );
  return children(resource.data);
}

export function itemsOf(data) {
  return Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : [];
}

export function DataTable({
  label,
  columns,
  rows,
  children,
  empty = "No records to display.",
}) {
  if (!rows.length) return <p className="admin-empty">{empty}</p>;
  return (
    <div
      className="admin-table-scroll"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table className="admin-table">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map((heading) => (
              <th key={heading} scope="col">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.map(children)}</tbody>
      </table>
    </div>
  );
}

export function Pager({ data, page, setPage }) {
  if (!data || !Number.isFinite(data.total)) return null;
  const totalPages = Math.max(1, data.totalPages || 1);
  return (
    <div className="admin-pager">
      <small>
        {data.total} {data.total === 1 ? "record" : "records"} · Page {page} of{" "}
        {totalPages}
      </small>
      <button
        className="btn-outline"
        type="button"
        onClick={() => setPage(page - 1)}
        disabled={page <= 1}
      >
        Previous
      </button>
      <button
        className="btn-outline"
        type="button"
        onClick={() => setPage(page + 1)}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </div>
  );
}

export function ActionDialog({
  title,
  description,
  confirm = "Save changes",
  disabled = false,
  onClose,
  onSubmit,
  onSuccess,
  children,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const notify = useToast();

  async function run(event) {
    event.preventDefault();
    if (busy || disabled) return;
    setBusy(true);
    setError(null);
    try {
      const result = await onSubmit(
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      onSuccess?.(result);
      notify(apiSuccessMessage(result, typeof result === 'string' ? result : result?.changed === false ? 'The requested state was already in place.' : 'Request completed successfully.'));
      onClose();
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <WorkflowDialog
      title={title}
      onClose={onClose}
      className="modal-card dashboard-dialog"
    >
      {(closeButton, close) => (
        <form onSubmit={run}>
          <header className="modal-head">
            <h2>{title}</h2>
            {closeButton}
          </header>
          <div className="modal-body">
            {description && <p className="page-sub">{description}</p>}
            {children}
            {error && <Toast item={{ id: 'action', type: 'error', message: apiErrorMessage(error) }} dismiss={() => setError(null)} />}
          </div>
          <footer className="modal-acts">
            <button className="btn-outline" type="button" onClick={close}>
              Cancel
            </button>
            <button className="btn-primary" type="submit" disabled={busy || disabled}>
              {busy ? "Working…" : confirm}
            </button>
          </footer>
        </form>
      )}
    </WorkflowDialog>
  );
}

export function Field({ label, name, type = "text", children, as, ...props }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {as === "select" ? (
        <select name={name} {...props}>
          {children}
        </select>
      ) : as === "textarea" ? (
        <textarea name={name} rows={3} {...props} />
      ) : (
        <input name={name} type={type} {...props} />
      )}
    </label>
  );
}

