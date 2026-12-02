import { getRoom } from '../data/rooms';
import { useApp } from '../state/appState';

export function RoomDetails() {
  const { state } = useApp();

  if (!state.selectedRoomId) {
    return (
      <section className="room-details" aria-labelledby="details-heading">
        <h2 id="details-heading">Room details</h2>
        <p className="hint">Choose a room from the list or the tower to see its details.</p>
      </section>
    );
  }

  const room = getRoom(state.selectedRoomId);
  return (
    <section className="room-details" aria-labelledby="details-heading">
      <h2 id="details-heading">Room {room.id}</h2>
      <dl>
        <div>
          <dt>Floor</dt>
          <dd>{room.floor}</dd>
        </div>
        <div>
          <dt>Room type</dt>
          <dd>{room.type}</dd>
        </div>
        <div>
          <dt>View</dt>
          <dd>{room.view}</dd>
        </div>
      </dl>
      <p className="hint">Booking on this site is a demonstration. No reservation is made.</p>
    </section>
  );
}
