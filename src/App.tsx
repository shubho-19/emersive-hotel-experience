import { lazy, Suspense } from 'react';
import { HOTEL_NAME, FLOORS } from './data/building';
import { ROOMS } from './data/rooms';
import { shows3d, useApp } from './state/appState';
import { RoomList } from './ui/RoomList';
import { RoomDetails } from './ui/RoomDetails';
import { ViewControls } from './ui/ViewControls';
import { LiveRegion } from './ui/LiveRegion';
import { StaticTower } from './ui/StaticTower';

const ExteriorCanvas = lazy(() => import('./scene/ExteriorCanvas'));

function fallbackMessage(webgl: string): string | undefined {
  if (webgl === 'unsupported') return 'Your browser can’t show the 3D view, so here is a simplified drawing of the tower.';
  if (webgl === 'lost') return 'The 3D view stopped. You can keep choosing rooms here.';
  return undefined;
}

export function App() {
  const { state } = useApp();
  const use3d = shows3d(state);

  return (
    <>
      <a className="skip-link" href="#rooms">
        Skip to room list
      </a>
      <header className="site-header">
        <p className="brand">{HOTEL_NAME}</p>
        <p className="demo-note">Demonstration only. No reservation is made.</p>
      </header>

      <main className="layout">
        <section className="stage" aria-labelledby="stage-heading">
          <h2 id="stage-heading" className="visually-hidden">
            Tower view
          </h2>
          <p className="visually-hidden">
            A {FLOORS}-floor tower. The {ROOMS.length} available rooms are marked with a framed, lit window and
            their room number. Use the room list to choose a room.
          </p>
          <div className="stage-view">
            {use3d ? (
              <Suspense fallback={<StaticTower message="Loading the 3D view…" />}>
                {/* Unmounted on context loss, so "Try again" always gets a fresh renderer. */}
                <ExteriorCanvas />
              </Suspense>
            ) : (
              <StaticTower message={fallbackMessage(state.webgl)} />
            )}
          </div>
          <ViewControls />
        </section>

        <aside className="panel">
          <h1>Choose your room</h1>
          <p className="lede">
            Three rooms are open across {FLOORS} floors. Pick one from the list or on the tower.
          </p>
          <RoomList />
          <RoomDetails />
        </aside>
      </main>

      <LiveRegion />
    </>
  );
}
