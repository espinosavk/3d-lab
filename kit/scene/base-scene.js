// The base scene: everything an experiment needs before it draws anything.
//
// A 3D picture on the web always has the same four parts:
//   renderer  draws pixels into a <canvas>, using the graphics card
//   scene     the list of things that exist (meshes, lights)
//   camera    the point of view: where we look from, and how wide
//   loop      redraws the picture about 60 times a second
//
// Every experiment starts here, then adds its own objects to `scene`.

import { Color, PerspectiveCamera, Scene, Timer, WebGPURenderer } from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * @param {object} options
 * @param {HTMLElement} options.container     Element the canvas fills.
 * @param {string|number} [options.background] Scene background colour.
 * @param {number} [options.fov]              Camera field of view, in degrees.
 * @param {number} [options.distance]         How far the camera sits from the centre.
 * @param {number} [options.maxPixelRatio]    Cap on device pixel ratio. See resize().
 * @param {object} [options.orbit]            Limits for the orbit controls, below.
 * @param {boolean} [options.forceWebGL]      Skip WebGPU and use the WebGL 2 fallback.
 */
export async function createBaseScene({
  container,
  background = '#ffffff',
  fov = 45,
  distance = 3,
  maxPixelRatio = 2,
  orbit = {},
  forceWebGL = false,
}) {
  // --- Renderer -----------------------------------------------------------
  // WebGPURenderer uses WebGPU where the browser has it. Where it does not
  // (many phones still), it falls back to WebGL 2 by itself. Shaders written
  // in TSL run on both, which is why the lab uses TSL.
  const renderer = new WebGPURenderer({ antialias: true, forceWebGL });

  // Starting up the graphics card is asynchronous, so we wait for it.
  // If the browser cannot do it, this throws, and the experiment shows the
  // fallback from kit/scene/fallback.js instead.
  await renderer.init();
  container.appendChild(renderer.domElement);

  // --- Scene and camera ---------------------------------------------------
  const scene = new Scene();
  scene.background = new Color(background);

  // A perspective camera sees like an eye: far things look smaller.
  // near and far are the closest and farthest distances it draws.
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, 0, distance);

  // --- Orbit controls, with limits ----------------------------------------
  // Orbit controls let a drag (mouse or finger) swing the camera around a
  // target point. Left free, people get lost: upside down, or far away.
  // The limits keep the subject in view at all times.
  const {
    minDistance = distance * 0.6,
    maxDistance = distance * 1.6,
    maxTilt = Math.PI / 6, // how far up or down from straight on, in radians
    maxTurn = Math.PI / 6, // how far left or right from straight on
    enabled = true,
  } = orbit;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = enabled;
  controls.enableDamping = true; // the camera glides to a stop
  controls.dampingFactor = 0.06;
  controls.enablePan = false; // no sliding sideways, only orbit and zoom
  controls.minDistance = minDistance;
  controls.maxDistance = maxDistance;
  // The polar angle is measured from straight above. Pi / 2 is eye level.
  controls.minPolarAngle = Math.PI / 2 - maxTilt;
  controls.maxPolarAngle = Math.PI / 2 + maxTilt;
  // The azimuth angle is the turn around the vertical axis. 0 is the front.
  controls.minAzimuthAngle = -maxTurn;
  controls.maxAzimuthAngle = maxTurn;

  // --- Resize -------------------------------------------------------------
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    // Device pixel ratio: a phone may pack 3 real pixels into each CSS pixel
    // in both directions. Drawing at 3 costs 9 times the work of drawing at
    // 1, and past 2 the eye barely sees the gain. So we cap it.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
    renderer.setSize(width, height);

    // The camera must know the shape of the picture, or it comes out stretched.
    camera.aspect = width / height;

    // Field of view is measured top to bottom. On a tall phone screen that
    // leaves very little room side to side, and the subject gets cropped.
    // So in portrait we widen the angle until the camera sees as much
    // sideways as it would on a square screen.
    if (camera.aspect < 1) {
      const halfFov = (fov * Math.PI) / 360; // half the angle, in radians
      camera.fov = (Math.atan(Math.tan(halfFov) / camera.aspect) * 360) / Math.PI;
    } else {
      camera.fov = fov;
    }
    camera.updateProjectionMatrix();
  }

  // ResizeObserver fires when the container changes size: a window resize,
  // a phone rotating, or the address bar sliding away.
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // --- Loop ---------------------------------------------------------------
  const timer = new Timer();
  // When the tab is hidden and shown again, do not count the time away as
  // one giant frame.
  timer.connect(document);

  /**
   * Start drawing. `onFrame` runs before each frame with the seconds since
   * the last frame (delta) and since the start (elapsed).
   * @param {(time: { delta: number, elapsed: number }) => void} [onFrame]
   */
  function start(onFrame) {
    // setAnimationLoop calls us once per screen refresh, and pauses by
    // itself when the tab is hidden.
    // The clock starts now, at the first frame, not when the page began
    // loading. So `elapsed` is 0 at the moment something first appears.
    timer.reset();
    renderer.setAnimationLoop((timestamp) => {
      timer.update(timestamp);
      controls.update();
      onFrame?.({ delta: timer.getDelta(), elapsed: timer.getElapsed() });
      renderer.render(scene, camera);
    });
  }

  function dispose() {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    timer.dispose();
    controls.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { renderer, scene, camera, controls, start, dispose };
}
