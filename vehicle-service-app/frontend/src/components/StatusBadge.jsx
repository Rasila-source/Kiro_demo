export default function StatusBadge({ status }) {
  const cls = `badge badge-${status?.replace(' ', '-') ?? 'pending'}`;
  return <span className={cls}>{status}</span>;
}
