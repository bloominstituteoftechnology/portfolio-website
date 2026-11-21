type Cleanup = void | (() => void);
type Body = Node | ((root: HTMLElement) => Cleanup);

let cleanup: Cleanup;
let opener: HTMLElement | null = null;
let wired = false;

function el(): HTMLDialogElement | null {
  return document.getElementById('tf-dialog') as HTMLDialogElement | null;
}

/** Run the current cleanup (once) and empty the body. Safe to call repeatedly. */
function teardown(dlg: HTMLDialogElement): void {
  const fn = cleanup;
  cleanup = undefined;
  if (typeof fn === 'function') fn();
  dlg.querySelector('[data-m-body]')?.replaceChildren();
}

function wire(dlg: HTMLDialogElement): void {
  if (wired) return;
  wired = true;
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || (e.target as Element).closest('[data-m-close]')) dlg.close();
  });
  dlg.addEventListener('close', () => {
    teardown(dlg);
    const o = opener;
    opener = null;
    o?.focus();
  });
}

/** Open the single shared dialog. A function body may return a cleanup that runs on close. */
export function openDialog(title: string, body: Body, from: HTMLElement | null = null): void {
  const dlg = el();
  if (!dlg) return;
  wire(dlg);
  // Re-opening while already open swaps the content in place: no close() (so no queued close event to
  // swallow) and no second showModal(). The original opener keeps the focus-return slot.
  teardown(dlg);
  opener = from ?? (dlg.open ? opener : null);
  dlg.querySelector('[data-m-title]')!.textContent = title;
  const root = dlg.querySelector<HTMLElement>('[data-m-body]')!;
  if (!dlg.open) dlg.showModal();
  if (typeof body === 'function') cleanup = body(root);
  else root.append(body);
}

const MOUNTERS = { hex: 'mountHex', uno: 'mountUno', hangman: 'mountHangman' } as const;
export type Play = keyof typeof MOUNTERS;

// Each game's UI is its own module, src/games/<play>-ui.ts, exporting mountHex / mountUno / mountHangman.
const GAMES = import.meta.glob<Record<string, unknown>>('../games/*-ui.ts');

export function openGame(play: Play, title: string, from: HTMLElement | null = null): void {
  openDialog(
    title,
    (root) => {
      const note = document.createElement('p');
      note.className = 'modal__note';
      note.textContent = 'Loading…';
      root.append(note);
      let closed = false;
      let stop: Cleanup;
      const load = GAMES[`../games/${play}-ui.ts`];
      (load ? load() : Promise.reject(new Error('missing')))
        .then((mod) => {
          const mount = mod[MOUNTERS[play]];
          if (closed || typeof mount !== 'function') throw new Error('missing');
          root.replaceChildren();
          stop = (mount as (r: HTMLElement) => Cleanup)(root);
        })
        .catch(() => {
          if (closed) return;
          const msg = document.createElement('p');
          msg.className = 'modal__note';
          msg.textContent = 'This game is not available right now.';
          root.replaceChildren(msg);
        });
      return () => {
        closed = true;
        if (typeof stop === 'function') stop();
      };
    },
    from,
  );
}

export function openDetail(card: HTMLElement, from: HTMLElement | null = card): void {
  openDialog(
    card.dataset.title ?? '',
    (root) => {
      const vis = card.querySelector('.pcard__vis')?.cloneNode(true) as HTMLElement | undefined;
      if (vis) {
        vis.className = 'modal__vis';
        root.append(vis);
      }
      const course = document.createElement('p');
      course.className = 'label';
      course.textContent = card.dataset.course ?? '';
      const p = document.createElement('p');
      p.textContent = `${card.dataset.desc ?? ''} Coursework without a public repository.`;
      root.append(course, p);
    },
    from,
  );
}

/** Route clicks on play / detail cards into the dialog; plain repo links stay normal links. */
export function wireCards(scope: ParentNode): void {
  scope.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-play],[data-detail]');
    if (!a || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
    e.preventDefault();
    if (a.dataset.play) openGame(a.dataset.play as Play, a.dataset.title ?? '', a);
    else openDetail(a, a);
  });
}
