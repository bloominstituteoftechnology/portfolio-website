type Cleanup = void | (() => void);
type Body = Node | ((root: HTMLElement) => Cleanup);

let cleanup: Cleanup;
let opener: HTMLElement | null = null;
let wired = false;

function el(): HTMLDialogElement | null {
  return document.getElementById('tf-dialog') as HTMLDialogElement | null;
}

function wire(dlg: HTMLDialogElement): void {
  if (wired) return;
  wired = true;
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || (e.target as Element).closest('[data-m-close]')) dlg.close();
  });
  dlg.addEventListener('close', () => {
    const fn = cleanup;
    cleanup = undefined;
    if (typeof fn === 'function') fn();
    dlg.querySelector('[data-m-body]')?.replaceChildren();
    opener?.focus();
    opener = null;
  });
}

/** Open the single shared dialog. A function body may return a cleanup that runs on close. */
export function openDialog(title: string, body: Body): void {
  const dlg = el();
  if (!dlg) return;
  wire(dlg);
  if (dlg.open) dlg.close();
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  dlg.querySelector('[data-m-title]')!.textContent = title;
  const root = dlg.querySelector<HTMLElement>('[data-m-body]')!;
  root.replaceChildren();
  dlg.showModal();
  if (typeof body === 'function') cleanup = body(root);
  else root.append(body);
}

const MOUNTERS = { hex: 'mountHex', uno: 'mountUno', hangman: 'mountHangman' } as const;
export type Play = keyof typeof MOUNTERS;

// Each game is its own module in src/games/<play>.ts exporting mountHex / mountUno / mountHangman.
const GAMES = import.meta.glob<Record<string, unknown>>('../games/*.ts');

export function openGame(play: Play, title: string): void {
  openDialog(title, (root) => {
    const note = document.createElement('p');
    note.className = 'modal__note';
    note.textContent = 'Loading…';
    root.append(note);
    let closed = false;
    let stop: Cleanup;
    const load = GAMES[`../games/${play}.ts`];
    (load ? load() : Promise.reject(new Error('missing')))
      .then((mod) => {
        const mount = mod[MOUNTERS[play]];
        if (closed || typeof mount !== 'function') throw new Error('missing');
        root.replaceChildren();
        stop = (mount as (r: HTMLElement) => Cleanup)(root);
      })
      .catch(() => {
        if (!closed) note.textContent = 'This game is not available right now.';
      });
    return () => {
      closed = true;
      if (typeof stop === 'function') stop();
    };
  });
}

export function openDetail(card: HTMLElement): void {
  openDialog('Coursework', (root) => {
    const vis = card.querySelector('.pcard__vis')?.cloneNode(true) as HTMLElement | undefined;
    if (vis) {
      vis.className = 'modal__vis';
      root.append(vis);
    }
    const h = document.createElement('h3');
    h.textContent = card.dataset.title ?? '';
    const course = document.createElement('p');
    course.className = 'label';
    course.textContent = card.dataset.course ?? '';
    const p = document.createElement('p');
    p.textContent = `${card.dataset.desc ?? ''} Coursework without a public repository.`;
    root.append(h, course, p);
  });
}

/** Route clicks on play / detail cards into the dialog; plain repo links stay normal links. */
export function wireCards(scope: ParentNode): void {
  scope.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-play],[data-detail]');
    if (!a || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
    e.preventDefault();
    if (a.dataset.play) openGame(a.dataset.play as Play, a.dataset.title ?? '');
    else openDetail(a);
  });
}
