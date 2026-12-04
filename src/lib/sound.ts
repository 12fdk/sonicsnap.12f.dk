// Shared WebAudio pool: plays /audio/*.mp3 on tap. A small pool of AudioElements
// lets rapid taps overlap instead of restarting mid-sound. No autoplay (user gesture),
// no network on load (src set lazily on first tap of a tile).
type Src = string;

const POOL = 4;
let pool: HTMLAudioElement[] = [];

function audio(): HTMLAudioElement {
  if (!pool.length) pool = Array.from({ length: POOL }, () => new Audio());
  return pool.find((a) => !a.paused && a.currentTime < a.duration - 0.1) ?? pool[0];
}

/** Play a sound URL. Safe to call from a tap/keydown handler. */
export function play(src: Src): void {
  if (!src) return;
  const a = audio();
  a.src = a.src === src ? a.src : src; // keep the element reused for the same sound
  a.load();
  a.currentTime = 0;
  a.play().catch(() => { /* blocked until first gesture — ignore */ });
}

/** Wire up every [data-sound] tile: play on click, plus keyboard (it's a <button>). */
export function bindTiles(root: Document = document): void {
  root.querySelectorAll<HTMLElement>('[data-sound]').forEach((el) => {
    el.addEventListener('click', () => play(el.dataset.sound as Src));
  });
}
