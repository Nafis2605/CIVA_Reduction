import React, { useRef, useEffect, useState } from 'react';
import { RendererManager, SceneManager } from '@/core/renderer';
import { loadVti } from '@/data';
import { appConfig } from '@/config';

type VolumeStatus = 'idle' | 'loading' | 'loaded' | 'error';

function getDefaultVtiUrl(): string {
  const base = appConfig.dataset.basePath.replace(/\/$/, '');
  const id = appConfig.dataset.defaultDatasetId;
  return `${base}/${id}.vti`;
}

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererManagerRef = useRef<RendererManager | null>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const [volumeStatus, setVolumeStatus] = useState<VolumeStatus>('idle');

  useEffect(() => {
    const container = containerRef.current;
    if (container == null) return;

    const rendererManager = new RendererManager({
      container,
      background: [0.1, 0.1, 0.15],
      listenWindowResize: true,
    });
    const sceneManager = new SceneManager();

    rendererManagerRef.current = rendererManager;
    sceneManagerRef.current = sceneManager;

    rendererManager.init(() => {
      sceneManager.setRenderer(rendererManager.getRenderer());
      rendererManager.startRenderLoop();

      // Try to load default VTI so a volume is shown when the file exists
      const defaultUrl = getDefaultVtiUrl();
      setVolumeStatus('loading');
      loadVti(defaultUrl)
        .then((vtkData) => {
          sceneManager.setVolumeData(vtkData, 'bone');
          sceneManager.resetCamera();
          setVolumeStatus('loaded');
        })
        .catch(() => {
          setVolumeStatus('error');
        });
    });

    return () => {
      rendererManager.stopRenderLoop();
      sceneManager.dispose();
      rendererManager.dispose();
      rendererManagerRef.current = null;
      sceneManagerRef.current = null;
    };
  }, []);

  const statusMessage =
    volumeStatus === 'loading'
      ? 'Loading volume…'
      : volumeStatus === 'loaded'
        ? 'Volume loaded — drag to rotate'
        : volumeStatus === 'error'
          ? `No volume at ${getDefaultVtiUrl()}. Add a .vti file there or set VITE_DATA_PATH / VITE_DEFAULT_DATASET.`
          : 'CIVA Reduction';

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, position: 'relative' }}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%' }}
        data-testid="vtk-container"
      />
      <div
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          color: '#fff',
          fontFamily: 'system-ui',
          fontSize: 14,
          pointerEvents: 'none',
          maxWidth: '60%',
          textShadow: '0 1px 2px rgba(0,0,0,0.8)',
        }}
      >
        {statusMessage}
      </div>
    </div>
  );
};
