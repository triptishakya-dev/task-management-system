import { STATUS_META, type UiStatus } from "./task-status";

/** Status is always shown as text plus a colour dot, never colour alone. */
export function StatusPill({ status }: { status: UiStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className="ws-status-pill" style={{ background: meta.soft, color: meta.ink }}>
      <span className="ws-status-dot" style={{ background: meta.dot }} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
