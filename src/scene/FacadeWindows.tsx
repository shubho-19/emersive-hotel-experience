import { useLayoutEffect, useRef } from 'react';
import { Color, type InstancedMesh } from 'three';
import { BAY_WIDTH, FLOORS, FLOOR_HEIGHT, ROOMS_PER_FLOOR, roomSlot } from '../data/building';
import { ROOMS } from '../data/rooms';
import { writeInstances, type InstanceTransform } from './instancing';

export const WINDOW_SIZE = [BAY_WIDTH - 1.1, FLOOR_HEIGHT - 1.1] as const;
export const WINDOW_OFFSET = 0.06;

const vacant = new Set<string>(ROOMS.map((r) => r.id));

/** Deterministic 0..1 value per room so the façade looks lived-in but never changes between loads. */
function hash(floor: number, index: number): number {
  const x = Math.sin(floor * 127.1 + index * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const transforms: InstanceTransform[] = [];
const colors: Color[] = [];
const glassDark = new Color('#26303d');
const glassSky = new Color('#4a5a70');
const occupiedLit = new Color('#4f4334');

for (let floor = 1; floor <= FLOORS; floor++) {
  for (let index = 1; index <= ROOMS_PER_FLOOR; index++) {
    if (vacant.has(`${floor}${String(index).padStart(2, '0')}`)) continue;
    const { position, normal, rotationY } = roomSlot(floor, index);
    transforms.push({
      position: [position[0] + normal[0] * WINDOW_OFFSET, position[1], position[2] + normal[2] * WINDOW_OFFSET],
      rotationY,
    });
    const h = hash(floor, index);
    // Occupied rooms: most read as reflective glass at dusk, some have lights on.
    colors.push(h < 0.12 ? occupiedLit.clone().multiplyScalar(0.9 + h) : glassDark.clone().lerp(glassSky, h));
  }
}

/** All occupied windows in one draw call. They are not interactive. */
export function FacadeWindows() {
  const ref = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    writeInstances(mesh, transforms);
    colors.forEach((c, i) => mesh.setColorAt(i, c));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, transforms.length]} raycast={() => null}>
      <planeGeometry args={WINDOW_SIZE} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
