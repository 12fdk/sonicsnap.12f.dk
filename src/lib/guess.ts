// "Guess the animal" on the animal sounds page. It plays a sound and shows four pictures, all
// taken from the soundboard's own tiles, so there is no second copy of the data.
import { play } from './sound';

interface Animal { name: string; says: string; img: string; sound: string; kin: string }

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function initGuess(): void {
  const root = document.querySelector<HTMLElement>('#guess');
  if (!root) return;
  const text = JSON.parse(root.dataset.text!) as Record<string, string>;
  const main = root.querySelector<HTMLButtonElement>('.guess-play')!;
  const status = root.querySelector<HTMLElement>('.guess-status')!;
  const choices = [...root.querySelectorAll<HTMLButtonElement>('.guess-choice')];
  const animals: Animal[] = [...document.querySelectorAll<HTMLElement>('[data-animal][data-guess]')].map((li) => ({
    name: li.querySelector('.toptile-word')!.textContent!,
    says: li.querySelector('.toptile-note')!.textContent!,
    img: li.querySelector('img')!.getAttribute('src')!,
    sound: li.querySelector<HTMLElement>('[data-sound]')!.dataset.sound!,
    kin: li.dataset.kin!,
  }));
  let queue: Animal[] = [];
  let answer: Animal | undefined;
  let solved = true;

  const listen = () => play(answer!.sound, { solo: true, tile: main });

  function round(): void {
    if (!queue.length) queue = shuffle(animals);
    if (queue.at(-1) === answer) queue.reverse(); // no repeat when a new shuffle starts
    answer = queue.pop()!;
    solved = false;
    const others: Animal[] = [];
    for (const a of shuffle(animals)) {
      if (others.length < 3 && a.kin !== answer.kin && !others.some((o) => o.kin === a.kin)) others.push(a);
    }
    shuffle([answer, ...others]).forEach((a, i) => {
      const img = new Image(400, 400);
      img.src = a.img;
      img.alt = a.name;
      const b = choices[i];
      b.replaceChildren(img);
      b.className = 'guess-choice';
      b.disabled = false;
      b.onclick = () => choose(a, b);
    });
    main.textContent = text.again;
    status.textContent = text.ask;
    listen();
  }

  function choose(a: Animal, b: HTMLButtonElement): void {
    if (solved) return listen();
    if (a === answer) {
      solved = true;
      b.classList.add('is-right');
      status.textContent = text.right.replace('{says}', a.says);
      main.textContent = text.next;
    } else {
      b.classList.add('is-wrong');
      status.textContent = text.wrong.replace('{name}', a.name);
    }
  }

  main.addEventListener('click', () => (solved ? round() : listen()));
}
