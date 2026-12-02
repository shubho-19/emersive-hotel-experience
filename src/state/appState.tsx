import { createContext, useContext, useReducer, useRef, type ReactNode, type RefObject } from 'react';
import { ROOMS, describeRoom, getRoom, type RoomId } from '../data/rooms';

export type WebglStatus = 'pending' | 'ready' | 'unsupported' | 'lost';
export type ViewMode = '3d' | 'static';

export interface AppState {
  /** Only the exterior exists in Phase 1; later stages extend this union. */
  stage: 'exterior';
  selectedRoomId: RoomId | null;
  webgl: WebglStatus;
  viewMode: ViewMode;
  announcement: string;
}

export type Action =
  | { type: 'selectRoom'; id: RoomId }
  | { type: 'setWebgl'; status: WebglStatus }
  | { type: 'setViewMode'; mode: ViewMode };

const VACANT_IDS = new Set<string>(ROOMS.map((r) => r.id));

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'selectRoom': {
      if (!VACANT_IDS.has(action.id) || state.selectedRoomId === action.id) return state;
      return {
        ...state,
        selectedRoomId: action.id,
        announcement: `${describeRoom(getRoom(action.id))} selected.`,
      };
    }
    case 'setWebgl': {
      if (state.webgl === action.status) return state;
      const announcement =
        action.status === 'lost'
          ? 'The 3D view stopped. Showing the simplified view.'
          : state.announcement;
      return { ...state, webgl: action.status, announcement };
    }
    case 'setViewMode':
      return {
        ...state,
        viewMode: action.mode,
        announcement: action.mode === 'static' ? 'Simplified view on.' : '3D view on.',
      };
  }
}

/** Imperative camera API registered by the 3D scene, used by the HTML view controls. */
export interface CameraApi {
  rotate(azimuthRad: number, polarRad: number): void;
  zoom(factor: number): void;
  reset(): void;
  focusSelected(): void;
}

interface AppContextValue {
  state: AppState;
  dispatch: (action: Action) => void;
  cameraApi: RefObject<CameraApi | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ initialWebgl, children }: { initialWebgl: WebglStatus; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    stage: 'exterior',
    selectedRoomId: null,
    webgl: initialWebgl,
    viewMode: '3d',
    announcement: '',
  });
  const cameraApi = useRef<CameraApi | null>(null);
  return <AppContext value={{ state, dispatch, cameraApi }}>{children}</AppContext>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}

/** The 3D view is shown only when WebGL works and the visitor has not chosen the simplified view. */
export function shows3d(state: AppState): boolean {
  return state.viewMode === '3d' && (state.webgl === 'pending' || state.webgl === 'ready');
}
