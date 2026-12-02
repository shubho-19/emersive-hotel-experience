import { useEffect, useRef } from 'react';
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { roomSlot, TOWER_HEIGHT } from '../data/building';
import { getRoom, roomIndexOf } from '../data/rooms';
import { useApp } from '../state/appState';
import { useReducedMotion } from '../lib/useReducedMotion';

const { ACTION } = CameraControlsImpl;

/** Opening overview: three-quarter view of the front and east façades. */
const HOME = { position: [150, 70, 215], target: [0, TOWER_HEIGHT * 0.48, 0] } as const;
const ROOM_DISTANCE = 95;

/**
 * Phase 1's only camera controller. Later phases (scroll intro, walkthrough)
 * must disable these controls before taking the camera, and hand it back explicitly.
 */
export function CameraRig() {
  const controlsRef = useRef<CameraControlsImpl>(null);
  const { state, cameraApi } = useApp();
  const reducedMotion = useReducedMotion();
  const smooth = !reducedMotion;
  const selectedRef = useRef(state.selectedRoomId);
  selectedRef.current = state.selectedRoomId;

  const focusSelected = (transition: boolean) => {
    const controls = controlsRef.current;
    const id = selectedRef.current;
    if (!controls || !id) return;
    const room = getRoom(id);
    const { position: [px, py, pz], normal: [nx, , nz] } = roomSlot(room.floor, roomIndexOf(id));
    // Starting a new transition cancels any move already in progress.
    void controls.setLookAt(px + nx * ROOM_DISTANCE, py + 10, pz + nz * ROOM_DISTANCE, px, py, pz, transition);
  };

  // Initial framing, saved as the reset state.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    void controls.setLookAt(...HOME.position, ...HOME.target, false);
    controls.saveState();
    if (selectedRef.current) focusSelected(false);
  }, []);

  useEffect(() => {
    focusSelected(smooth);
    // Only re-run when the selection changes.
  }, [state.selectedRoomId]);

  useEffect(() => {
    cameraApi.current = {
      rotate: (azimuth, polar) => void controlsRef.current?.rotate(azimuth, polar, smooth),
      zoom: (factor) => {
        const controls = controlsRef.current;
        if (controls) void controls.dollyTo(controls.distance * factor, smooth);
      },
      reset: () => void controlsRef.current?.reset(smooth),
      focusSelected: () => focusSelected(smooth),
    };
    return () => {
      cameraApi.current = null;
    };
  }, [cameraApi, smooth]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      minDistance={20}
      maxDistance={420}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2 - 0.04}
      smoothTime={0.6}
      // Keep the tower centred: no panning; one-finger touch rotates, two fingers zoom.
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  );
}
