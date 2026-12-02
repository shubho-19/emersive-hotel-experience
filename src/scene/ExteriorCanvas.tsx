import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useApp } from '../state/appState';
import { maxPixelRatio } from '../lib/webgl';
import { Tower } from './Tower';
import { FacadeWindows } from './FacadeWindows';
import { VacantRooms } from './VacantRooms';
import { CameraRig } from './CameraRig';

const SKY = '#1d2432';

/** Loaded lazily so three.js stays out of the initial bundle. */
export default function ExteriorCanvas() {
  const { dispatch } = useApp();
  // Aborted on unmount, so the deliberate context release when leaving 3D isn't reported as a loss.
  const listeners = useRef(new AbortController());
  useEffect(() => {
    const controller = new AbortController();
    listeners.current = controller;
    return () => controller.abort();
  }, []);

  return (
    <Canvas
      className="tower-canvas"
      aria-hidden="true"
      frameloop="demand"
      dpr={[1, maxPixelRatio()]}
      camera={{ fov: 35, near: 1, far: 2000, position: [150, 70, 215] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            dispatch({ type: 'setWebgl', status: 'lost' });
          },
          { signal: listeners.current.signal },
        );
        if (import.meta.env.DEV) {
          // Development-only measurement hook: draw calls and triangles of the last frame.
          (window as unknown as { __renderInfo: () => unknown }).__renderInfo = () => ({ ...gl.info.render });
        }
        dispatch({ type: 'setWebgl', status: 'ready' });
      }}
    >
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 320, 900]} />
      <hemisphereLight args={['#aebfd4', '#2a2825', 1.2]} />
      <directionalLight position={[-120, 90, 80]} intensity={1.8} color="#ffd6ad" />
      <Tower />
      <FacadeWindows />
      <VacantRooms />
      <CameraRig />
    </Canvas>
  );
}
