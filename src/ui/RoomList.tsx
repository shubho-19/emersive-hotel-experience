import { ROOMS } from '../data/rooms';
import { FLOORS } from '../data/building';
import { useApp } from '../state/appState';

export function RoomList() {
  const { state, dispatch } = useApp();

  return (
    <fieldset className="room-list" id="rooms">
      <legend>Available rooms</legend>
      <p className="hint">
        Every other room across the {FLOORS} floors is occupied and can’t be selected.
      </p>
      <ul>
        {ROOMS.map((room) => (
          <li key={room.id}>
            <label className="room-option">
              <input
                type="radio"
                name="room"
                value={room.id}
                checked={state.selectedRoomId === room.id}
                onChange={() => dispatch({ type: 'selectRoom', id: room.id })}
              />
              <span className="room-option-body">
                <span className="room-option-title">Room {room.id}</span>
                <span className="room-option-meta">
                  {room.type}, {room.view.toLowerCase()} view
                </span>
                <span className="room-option-meta">Floor {room.floor}</span>
              </span>
              <span className="room-option-state" aria-hidden="true">
                {state.selectedRoomId === room.id ? 'Selected' : 'Available'}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
