import { useEffect, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Vector3 } from 'three';
import { ROOMS, roomIndexOf, type VacantRoom } from '../data/rooms';
import { roomSlot } from '../data/building';
import { useApp } from '../state/appState';
import { BAY_WIDTH, FLOOR_HEIGHT } from '../data/building';
import { WINDOW_OFFSET } from './FacadeWindows';

/** The frame fills the bay opening between fins and slabs; the lit pane sits inset within it. */
const FRAME_SIZE = [BAY_WIDTH - 0.5, FLOOR_HEIGHT - 0.4] as const;
const PANE_SIZE = [FRAME_SIZE[0] - 1.4, FRAME_SIZE[1] - 1.2] as const;
const toCamera = new Vector3();

function VacantRoomMarker({ room }: { room: VacantRoom }) {
  const { state, dispatch } = useApp();
  const [hovered, setHovered] = useState(false);
  const labelRef = useRef<HTMLSpanElement>(null);
  const selected = state.selectedRoomId === room.id;
  const slot = roomSlot(room.floor, roomIndexOf(room.id));
  const [nx, , nz] = slot.normal;
  const position: [number, number, number] = [
    slot.position[0] + nx * WINDOW_OFFSET,
    slot.position[1],
    slot.position[2] + nz * WINDOW_OFFSET,
  ];

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  // Hide the label when its façade faces away from the camera, so it never shows through the tower.
  useFrame(({ camera }) => {
    const label = labelRef.current;
    if (!label) return;
    toCamera.set(camera.position.x - position[0], 0, camera.position.z - position[2]);
    label.style.visibility = toCamera.x * nx + toCamera.z * nz > 0 ? 'visible' : 'hidden';
  });

  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    dispatch({ type: 'selectRoom', id: room.id });
  };

  return (
    <group
      position={position}
      rotation-y={slot.rotationY}
      onClick={select}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Frame: a shape cue so vacant rooms differ from occupied ones by more than colour. */}
      <mesh position-z={0.02}>
        <planeGeometry args={FRAME_SIZE} />
        <meshBasicMaterial color={selected ? '#f4efe6' : hovered ? '#e2c48f' : '#c9a46a'} toneMapped={false} />
      </mesh>
      <mesh position-z={0.05}>
        <planeGeometry args={PANE_SIZE} />
        <meshBasicMaterial color="#ffd9a3" toneMapped={false} />
      </mesh>
      <Html position={[0, FRAME_SIZE[1] / 2 + 1.4, 0.3]} center zIndexRange={[10, 0]} aria-hidden="true">
        <span ref={labelRef} className={selected ? 'tower-label is-selected' : 'tower-label'}>
          {room.id}
        </span>
      </Html>
    </group>
  );
}

export function VacantRooms() {
  return (
    <>
      {ROOMS.map((room) => (
        <VacantRoomMarker key={room.id} room={room} />
      ))}
    </>
  );
}
