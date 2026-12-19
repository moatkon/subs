import { status, today } from './ledger';

const grid = document.querySelector<HTMLElement>('#records')!;
const cards = Array.from(grid.querySelectorAll('article'));
const input = document.querySelector<HTMLInputElement>('input[type=search]')!;
const order = document.querySelector<HTMLSelectElement>('.order select')!;
const selection = document.querySelector<HTMLElement>('.selection')!;
let category = '';
let period = 'all';

function press(attribute: string, active: string) {
  document
    .querySelectorAll(`[${attribute}]`)
    .forEach((button) =>
      button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === active)),
    );
}

function filter() {
  const query = input.value.trim().toLowerCase();
  let count = 0;
  for (const card of cards) {
    const { key, category: group, search } = card.dataset;
    card.hidden =
      (period !== 'all' && key !== period) ||
      (!!category && category !== group) ||
      !search!.includes(query);
    if (!card.hidden) count++;
  }
  press('data-group', category);
  for (const button of document.querySelectorAll<HTMLButtonElement>('.soon, .expired')) {
    button.setAttribute('aria-pressed', String(button.dataset.status === period));
  }
  document.getElementById('empty')!.hidden = count !== 0;
  const label = period === 'soon' ? '7 天内到期' : period === 'expired' ? '已过期' : '';
  selection.hidden = !label && !category && !query;
  selection.querySelector('span')!.textContent = [label, category, `共 ${count} 项`]
    .filter(Boolean)
    .join(' · ');
}

function updateDates() {
  const now = today();
  for (const card of cards) {
    const state = status(card.dataset.date!, now);
    card.dataset.key = state.key;
    card.querySelector('.badge')!.textContent = state.text;
  }
  for (const key of ['soon', 'expired']) {
    document.querySelector(`.${key} strong span`)!.textContent = String(
      cards.filter((c) => c.dataset.key === key).length,
    );
  }
  filter();
}
updateDates();
setInterval(updateDates, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateDates();
});

function reset() {
  input.value = category = '';
  period = 'all';
  filter();
}
document
  .querySelectorAll('[data-clear], .summary .all')
  .forEach((btn) => btn.addEventListener('click', reset));
document.querySelectorAll<HTMLButtonElement>('.soon, .expired').forEach((btn) =>
  btn.addEventListener('click', () => {
    period = period === btn.dataset.status ? 'all' : btn.dataset.status!;
    input.value = category = '';
    filter();
  }),
);
document.querySelectorAll<HTMLButtonElement>('[data-group]').forEach((btn) =>
  btn.addEventListener('click', () => {
    category = btn.dataset.group!;
    if (!category) reset();
    else filter();
  }),
);
input.addEventListener('input', filter);
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.metaKey &&
    !e.ctrlKey &&
    !document.querySelector('dialog[open]') &&
    document.activeElement !== input
  ) {
    e.preventDefault();
    input.focus();
  }
});
order.addEventListener('change', () => {
  order.parentElement!.querySelector('span')!.textContent = order.selectedOptions[0].text;
  cards.sort(({ dataset: a }, { dataset: b }) => {
    if (order.value === 'title') return a.title!.localeCompare(b.title!, 'zh-CN');
    if (order.value !== 'date') {
      if (!a.cost || !b.cost) return Number(!a.cost) - Number(!b.cost);
      const diff = (Number(a.cost) - Number(b.cost)) * (order.value === 'asc' ? 1 : -1);
      if (diff) return diff;
    }
    return a.date!.localeCompare(b.date!);
  });
  grid.append(...cards);
});
function view(mode: string) {
  grid.classList.toggle('rows', mode === 'rows');
  press('data-view', mode);
}
try {
  if (localStorage.getItem('ledger-view') === 'rows') view('rows');
} catch {}
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) =>
  btn.addEventListener('click', () => {
    view(btn.dataset.view!);
    try {
      localStorage.setItem('ledger-view', btn.dataset.view!);
    } catch {}
  }),
);

document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelector<HTMLDialogElement>('#' + btn.dataset.open)!.showModal();
  }),
);
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('.close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      dialog.close();
  });
});
const link = document.querySelector<HTMLInputElement>('#share input')!;
const result = document.querySelector('#share [role=status]')!;
document.querySelector('#share')!.addEventListener('close', () => (result.textContent = ''));
document.querySelector('#copy')!.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(link.value);
    result.textContent = '链接已复制';
  } catch {
    link.select();
    result.textContent = '已选中链接，请手动复制';
  }
});
if ('share' in navigator) {
  const native = document.getElementById('native')!;
  native.hidden = false;
  native.addEventListener('click', async () => {
    try {
      await navigator.share({ title: document.title, url: link.value });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') result.textContent = '暂时无法分享，请复制链接';
    }
  });
}
