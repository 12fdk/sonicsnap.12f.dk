// Shared audio pool: plays /audio/**/*.mp3 on tap. No autoplay, and nothing is downloaded
// before the first tap (an element gets its src when it is first used).
//
// Two ways to play:
// - default: quick taps on different tiles overlap; each sound gets a free element.
// - solo: a new sound stops the one before it. Used for the soundboard (tiles inside
//   [data-sound-solo]) and the guessing game, where clips are up to 4.5 s long and a second
//   animal on top of the first would make both hard to recognise.
const POOL = 4;
/** Oldest use first, so the first element is the one to take over when all are busy. */
const pool: HTMLAudioElement[] = [];
/** The tile an element plays for, and what to undo when the element stops or is reused. */
const tileOf = new WeakMap<HTMLAudioElement, Element>();
const cleanup = new WeakMap<HTMLAudioElement, () => void>();

function finish(a: HTMLAudioElement): void {
  cleanup.get(a)?.();
  cleanup.delete(a);
}

function create(): HTMLAudioElement {
  const a = new Audio();
  // `pause` arrives late: ignore it when the element is already playing the next sound
  for (const type of ['ended', 'pause', 'error']) {
    a.addEventListener(type, () => { if (a.paused || a.ended || a.error) finish(a); });
  }
  return a;
}

function pick(url: string): HTMLAudioElement {
  const free = pool.filter((a) => a.paused || a.ended);
  let a = free.find((f) => f.src === url) ?? free[0];
  if (!a && pool.length < POOL) pool.push((a = create()));
  return a ?? pool[0];
}

export interface PlayOptions {
  solo?: boolean;
  /** gets the class is-playing while the sound plays */
  tile?: Element | null;
}

/** Play a sound URL. Call it from a tap or key handler. */
export function play(src: string, { solo = false, tile }: PlayOptions = {}): void {
  if (!src) return;
  if (solo) stop();
  const url = new URL(src, location.href).href;
  const a = pick(url);
  finish(a);
  pool.push(...pool.splice(pool.indexOf(a), 1));
  if (a.src !== url || a.error) a.src = url;
  else a.currentTime = 0;
  if (tile) {
    // a second tap on a tile that still plays: the class belongs to the newest sound
    for (const other of pool) if (tileOf.get(other) === tile) finish(other);
    tile.classList.add('is-playing');
    tileOf.set(a, tile);
    cleanup.set(a, () => { tile.classList.remove('is-playing'); tileOf.delete(a); });
  }
  a.play().catch(() => { if (a.paused) finish(a); });
}

/** Stop every sound. */
export function stop(): void {
  for (const a of pool) {
    a.pause();
    finish(a);
  }
}

/** Wire up every [data-sound] tile (a <button>, so keyboard works too). */
export function bindTiles(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-sound]').forEach((el) => {
    const solo = el.closest('[data-sound-solo]') !== null;
    el.addEventListener('click', () => play(el.dataset.sound!, { solo, tile: el }));
  });
}
