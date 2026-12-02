import { useApp } from '../state/appState';

export function LiveRegion() {
  const { state } = useApp();
  return (
    <p className="visually-hidden" role="status" aria-live="polite">
      {state.announcement}
    </p>
  );
}
