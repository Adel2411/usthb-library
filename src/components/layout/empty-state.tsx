export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-line-strong p-6">
      <h2 className="text-base text-fg">{title}</h2>
      <p className="text-sm text-fg-muted">{body}</p>
      {action}
    </div>
  );
}
