import type { KeyboardEvent } from 'react';
import { shows3d, useApp } from '../state/appState';

const STEP = Math.PI / 8;

export function ViewControls() {
  const { state, dispatch, cameraApi } = useApp();
  const live3d = shows3d(state) && state.webgl === 'ready';

  const camera = (fn: (api: NonNullable<typeof cameraApi.current>) => void) => () => {
    if (cameraApi.current) fn(cameraApi.current);
  };

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const api = cameraApi.current;
    if (!api) return;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => api.rotate(-STEP, 0),
      ArrowRight: () => api.rotate(STEP, 0),
      ArrowUp: () => api.rotate(0, -STEP / 2),
      ArrowDown: () => api.rotate(0, STEP / 2),
      '+': () => api.zoom(0.8),
      '=': () => api.zoom(0.8),
      '-': () => api.zoom(1.25),
    };
    const action = keys[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  return (
    <div className="view-controls">
      {live3d && (
        <div role="group" aria-label="3D view controls" aria-describedby="view-keys" onKeyDown={onKeyDown}>
          <button type="button" onClick={camera((api) => api.rotate(-STEP, 0))}>Rotate left</button>
          <button type="button" onClick={camera((api) => api.rotate(STEP, 0))}>Rotate right</button>
          <button type="button" onClick={camera((api) => api.zoom(0.8))}>Zoom in</button>
          <button type="button" onClick={camera((api) => api.zoom(1.25))}>Zoom out</button>
          <button type="button" onClick={camera((api) => api.focusSelected())} disabled={!state.selectedRoomId}>
            Show selected room
          </button>
          <button type="button" onClick={camera((api) => api.reset())}>Reset view</button>
          <p id="view-keys" className="visually-hidden">
            When a control has focus, arrow keys rotate and tilt, plus and minus zoom.
          </p>
        </div>
      )}

      {state.webgl === 'lost' ? (
        <button type="button" onClick={() => dispatch({ type: 'setWebgl', status: 'pending' })}>
          Try the 3D view again
        </button>
      ) : state.webgl !== 'unsupported' ? (
        <button
          type="button"
          aria-pressed={state.viewMode === 'static'}
          onClick={() => dispatch({ type: 'setViewMode', mode: state.viewMode === 'static' ? '3d' : 'static' })}
        >
          Simplified view
        </button>
      ) : null}
    </div>
  );
}
