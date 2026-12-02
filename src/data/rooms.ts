/**
 * The single source of truth for the three vacant rooms (from CLAUDE.md).
 * Every other room in the tower is occupied and cannot be selected.
 */
export interface Room {
  readonly id: string;
  readonly floor: number;
  readonly type: string;
  readonly view: string;
}

export const ROOMS = [
  { id: '1208', floor: 12, type: 'Deluxe King', view: 'City' },
  { id: '2106', floor: 21, type: 'Premium King', view: 'Skyline' },
  { id: '3203', floor: 32, type: 'Executive Suite', view: 'Panoramic' },
] as const satisfies readonly Room[];

export type RoomId = (typeof ROOMS)[number]['id'];
export type VacantRoom = (typeof ROOMS)[number];

export function getRoom(id: RoomId): VacantRoom {
  // ROOMS contains every RoomId by construction.
  return ROOMS.find((room) => room.id === id)!;
}

/** Room number within its floor, e.g. "1208" -> 8. */
export function roomIndexOf(id: RoomId): number {
  return Number(id.slice(-2));
}

export function describeRoom(room: VacantRoom): string {
  return `Room ${room.id}, floor ${room.floor}, ${room.type}, ${room.view} view`;
}
