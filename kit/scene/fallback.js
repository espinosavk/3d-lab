// The fallback: what a visitor sees when their browser cannot run the 3D.
//
// 3D on the web needs the graphics card. The browser reaches it through
// WebGPU (new) or WebGL 2 (older, almost everywhere). A few browsers have
// neither: very old ones, or ones where graphics are switched off or the
// graphics driver is blocked. There we show a still image of the study and
// one line of text, so the page is never blank.

const MESSAGE = 'This study needs a newer browser to run.';

/**
 * Can this browser draw 3D at all? Checks WebGL 2 first, then WebGPU.
 * @returns {Promise<boolean>}
 */
export async function canRender3D() {
  try {
    // Ask for a WebGL 2 context on a canvas that is never shown.
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      // Browsers allow only a handful of contexts at once. Give this one back.
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    }
    // No WebGL 2. WebGPU alone is enough, if the browser hands us an adapter
    // (its word for a usable graphics card).
    const adapter = await navigator.gpu?.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

/**
 * Replace the container's contents with a still image and a short message.
 * @param {object} options
 * @param {HTMLElement} options.container Element the 3D canvas would have filled.
 * @param {string} options.image          Address of the still image.
 * @param {string} options.alt            What the image shows, for screen readers.
 * @param {string} [options.message]      The line of text under the image.
 */
export function showFallback({ container, image, alt, message = MESSAGE }) {
  const figure = document.createElement('figure');
  Object.assign(figure.style, {
    margin: '0',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    padding: '1.5rem',
    boxSizing: 'border-box',
  });

  const picture = document.createElement('img');
  picture.src = image;
  picture.alt = alt;
  Object.assign(picture.style, {
    maxWidth: '100%',
    maxHeight: '70%',
    objectFit: 'contain',
  });

  const caption = document.createElement('figcaption');
  caption.textContent = message;
  Object.assign(caption.style, {
    font: '0.875rem/1.4 system-ui, sans-serif',
    textAlign: 'center',
    color: '#33353b',
  });

  figure.append(picture, caption);
  container.replaceChildren(figure);
}
