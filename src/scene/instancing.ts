import { Matrix4, Quaternion, Vector3, Euler, type InstancedMesh } from 'three';

export interface InstanceTransform {
  position: readonly [number, number, number];
  rotationY?: number;
  scale?: readonly [number, number, number];
}

const matrix = new Matrix4();
const quaternion = new Quaternion();
const euler = new Euler();
const position = new Vector3();
const scale = new Vector3();

/** Writes instance matrices once; the mesh is static afterwards. */
export function writeInstances(mesh: InstancedMesh, transforms: readonly InstanceTransform[]): void {
  transforms.forEach((t, i) => {
    position.set(...t.position);
    quaternion.setFromEuler(euler.set(0, t.rotationY ?? 0, 0));
    scale.set(...(t.scale ?? [1, 1, 1]));
    mesh.setMatrixAt(i, matrix.compose(position, quaternion, scale));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}
