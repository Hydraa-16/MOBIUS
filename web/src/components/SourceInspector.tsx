// Owner: Track 5. Drawer shell; wired to GET /api/v1/sources/{id} in Phase 3.
export interface SourceInspectorProps {
  sourceId: string | null;
  onClose: () => void;
}

export function SourceInspector({ sourceId, onClose }: SourceInspectorProps) {
  if (!sourceId) return null;
  return (
    <aside className="drawer" aria-label="Source Inspector">
      <header>
        <h2>Source Inspector</h2>
        <button onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      <dl>
        <dt>Source</dt>
        <dd>{sourceId}</dd>
        <dt>Locator</dt>
        <dd>—</dd>
        <dt>Licence</dt>
        <dd>—</dd>
        <dt>Document SHA-256</dt>
        <dd>—</dd>
      </dl>
    </aside>
  );
}
