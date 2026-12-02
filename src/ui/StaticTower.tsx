import { ROOMS } from '../data/rooms';
import { FLOORS } from '../data/building';
import { useApp } from '../state/appState';

const FLOOR_PX = 12;
const TOP = 24;
const BASE = TOP + FLOORS * FLOOR_PX;
const LEFT = 70;
const RIGHT = 150;

/** Static elevation drawn from the same building and room data as the 3D scene. */
export function StaticTower({ message }: { message?: string }) {
  const { state } = useApp();
  const floorY = (floor: number) => BASE - floor * FLOOR_PX;

  return (
    <figure className="static-tower">
      <svg
        viewBox={`0 0 260 ${BASE + 24}`}
        role="img"
        aria-label={`Simplified elevation of the ${FLOORS}-floor tower. Available rooms are on floors ${ROOMS.map((r) => r.floor).join(', ')}.`}
      >
        <rect x={LEFT} y={TOP - 6} width={RIGHT - LEFT} height={FLOORS * FLOOR_PX + 6} className="st-body" />
        {Array.from({ length: FLOORS - 1 }, (_, i) => (
          <line key={i} x1={LEFT} x2={RIGHT} y1={floorY(i + 1)} y2={floorY(i + 1)} className="st-floor" />
        ))}
        {ROOMS.map((room) => {
          const selected = state.selectedRoomId === room.id;
          const y = floorY(room.floor);
          return (
            <g key={room.id} className={selected ? 'st-room is-selected' : 'st-room'}>
              <rect x={LEFT} y={y} width={RIGHT - LEFT} height={FLOOR_PX} />
              <line x1={RIGHT} x2={RIGHT + 14} y1={y + FLOOR_PX / 2} y2={y + FLOOR_PX / 2} />
              <text x={RIGHT + 18} y={y + FLOOR_PX / 2 + 4}>
                {room.id}
                {selected ? ' selected' : ''}
              </text>
            </g>
          );
        })}
        <line x1={20} x2={240} y1={BASE} y2={BASE} className="st-ground" />
      </svg>
      {message && <figcaption>{message}</figcaption>}
    </figure>
  );
}
