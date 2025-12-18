
import React, { Suspense, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Stage, 
  useGLTF, 
  PerspectiveCamera, 
  Environment,
  ContactShadows,
  Center
} from '@react-three/drei';
import * as THREE from 'three';

interface ModelProps {
  url: string;
}

const Model: React.FC<ModelProps> = ({ url }) => {
  const { scene } = useGLTF(url);
  
  // Clean up and optimize geometry if needed
  React.useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [scene]);

  // Use React.createElement to fix: Property 'primitive' does not exist on type 'JSX.IntrinsicElements'
  return React.createElement('primitive', { object: scene });
};

interface Viewer3DProps {
  modelUrl: string | null;
  onCapture: (dataUrl: string) => void;
}

const CaptureHelper: React.FC<{ onCapture: (dataUrl: string) => void }> = ({ onCapture }) => {
  const { gl, scene, camera } = useThree();
  
  // Expose capture functionality to window for easy access
  React.useEffect(() => {
    (window as any).captureCanvas = () => {
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL('image/png');
      onCapture(dataUrl);
    };
  }, [gl, scene, camera, onCapture]);

  return null;
};

const Viewer3D: React.FC<Viewer3DProps> = ({ modelUrl, onCapture }) => {
  return (
    <div className="w-full h-full relative bg-gradient-to-b from-slate-900 to-slate-800">
      <Canvas
        shadows
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ position: [0, 0, 5], fov: 45 }}
      >
        <Suspense fallback={null}>
          <Stage 
            intensity={0.5} 
            environment="city" 
            adjustCamera={1.2} 
            shadows={{ type: 'contact', opacity: 0.4, blur: 2 }}
          >
            {modelUrl && (
              <Center top>
                <Model url={modelUrl} />
              </Center>
            )}
          </Stage>
          <CaptureHelper onCapture={onCapture} />
        </Suspense>
        
        <OrbitControls 
          makeDefault 
          autoRotate 
          autoRotateSpeed={0.5}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 1.75}
        />
        <Environment preset="city" background blur={0.8} />
      </Canvas>

      {!modelUrl && (
        <div className="absolute inset-0 flex items-center justify-center text-slate-400 pointer-events-none">
          <div className="text-center">
            <p className="text-xl font-light">No Model Loaded</p>
            <p className="text-sm opacity-60 mt-2">Upload a scene.glb to begin</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Viewer3D;
