import { useLayoutEffect, useRef } from 'react';
import type { InstancedMesh } from 'three';
import { BAY_WIDTH, CROWN_HEIGHT, DEPTH, FACADES, FLOORS, FLOOR_HEIGHT, TOWER_HEIGHT, WIDTH } from '../data/building';
import { writeInstances, type InstanceTransform } from './instancing';

const SLAB_THICKNESS = 0.35;
const SLAB_OVERHANG = 0.3;
const FIN = { thickness: 0.35, depth: 0.7 };

/** Floor-edge slabs, one per floor line plus the roof edge. */
const slabs: InstanceTransform[] = Array.from({ length: FLOORS }, (_, i) => ({
  position: [0, (i + 1) * FLOOR_HEIGHT, 0],
}));

/** Vertical fins at every bay boundary, including the four corners. */
const fins: InstanceTransform[] = [];
for (const sx of [-1, 1]) for (const sz of [-1, 1]) fins.push({ position: [(sx * WIDTH) / 2, TOWER_HEIGHT / 2, (sz * DEPTH) / 2] });
for (const facade of FACADES) {
  const [nx, , nz] = facade.normal;
  const half = nz !== 0 ? DEPTH / 2 : WIDTH / 2;
  const span = facade.bays * BAY_WIDTH;
  for (let k = 1; k < facade.bays; k++) {
    const along = -span / 2 + k * BAY_WIDTH;
    fins.push({
      position: [nx * half + nz * along, TOWER_HEIGHT / 2, nz * half + nx * along],
      rotationY: Math.atan2(nx, nz),
    });
  }
}

export function Tower() {
  const slabRef = useRef<InstancedMesh>(null);
  const finRef = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (slabRef.current) writeInstances(slabRef.current, slabs);
    if (finRef.current) writeInstances(finRef.current, fins);
  }, []);

  return (
    <group>
      {/* Core massing; its surface reads as spandrel panels between the windows. */}
      <mesh position={[0, TOWER_HEIGHT / 2, 0]}>
        <boxGeometry args={[WIDTH - 0.1, TOWER_HEIGHT, DEPTH - 0.1]} />
        <meshStandardMaterial color="#8f8a82" roughness={0.85} />
      </mesh>

      <instancedMesh ref={slabRef} args={[undefined, undefined, slabs.length]}>
        <boxGeometry args={[WIDTH + SLAB_OVERHANG * 2, SLAB_THICKNESS, DEPTH + SLAB_OVERHANG * 2]} />
        <meshStandardMaterial color="#c9c3b8" roughness={0.7} />
      </instancedMesh>

      <instancedMesh ref={finRef} args={[undefined, undefined, fins.length]}>
        <boxGeometry args={[FIN.thickness, TOWER_HEIGHT, FIN.depth]} />
        <meshStandardMaterial color="#5b5852" roughness={0.6} metalness={0.3} />
      </instancedMesh>

      {/* Plant-room crown */}
      <mesh position={[0, TOWER_HEIGHT + CROWN_HEIGHT / 2, 0]}>
        <boxGeometry args={[WIDTH - 3, CROWN_HEIGHT, DEPTH - 3]} />
        <meshStandardMaterial color="#7a766e" roughness={0.8} />
      </mesh>

      {/* Plaza and ground */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[WIDTH + 16, 0.6, DEPTH + 16]} />
        <meshStandardMaterial color="#6d6a64" roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[900, 48]} />
        <meshStandardMaterial color="#2b2d31" roughness={1} />
      </mesh>
    </group>
  );
}
