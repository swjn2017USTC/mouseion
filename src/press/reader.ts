const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));
el('theme').onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('mouseion-theme', root.dataset.theme);
};
el('menu').onclick = () =>
  el('menu').setAttribute('aria-expanded', String(el('nav').classList.toggle('open')));
const dialog = el<HTMLDialogElement>('search');
const field = dialog.querySelector('input')!;
if (el('find'))
  el('find').onclick = () => {
    dialog.showModal();
    field.focus();
  };
field.oninput = () => {
  let count = 0;
  for (const a of all('[data-query]')) {
    a.hidden = !a.dataset.query?.includes(field.value.toLowerCase().trim());
    if (!a.hidden) count++;
  }
  dialog.querySelector('p')!.hidden = count > 0;
};
const filter = (t: string) => {
  for (const a of all('[data-tag]')) a.setAttribute('aria-pressed', String(a.dataset.tag === t));
  for (const a of all('[data-tags]')) a.hidden = !!t && !JSON.parse(a.dataset.tags!).includes(t);
};
for (const a of all('[data-tag]')) a.onclick = () => filter(a.dataset.tag!);
const tag = new URLSearchParams(location.search).get('tag');
if (tag && all('[data-tag]').some((a) => a.dataset.tag === tag)) filter(tag);
const links = all('.contents a');
const progress = () => {
  if (el('progress'))
    el('progress').style.width =
      Math.min(100, (100 * scrollY) / (document.documentElement.scrollHeight - innerHeight || 1)) +
      '%';
  let index = 0;
  links.forEach((a, i) => {
    if (el((a as HTMLAnchorElement).hash.slice(1))?.getBoundingClientRect().top < 160) index = i;
  });
  links.forEach((a, i) => a.classList.toggle('active', i === index));
};
addEventListener('scroll', progress, { passive: true });
progress();
const margin = document.querySelector<HTMLElement>('.margin');
if (margin && document.querySelector('[data-notes=true]')) {
  const popup = el<HTMLDialogElement>('annotation');
  const pairs = new Map<string, { a: HTMLElement; note: HTMLElement }>();
  for (const a of all('.footnote-ref a')) {
    const id = (a as HTMLAnchorElement).hash.slice(1);
    const ref = el(id);
    if (!ref) continue;
    const note = document.createElement('div');
    note.className = 'aside-note';
    const copy = ref.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.footnote-backref,[id]').forEach((t) => {
      if (t.classList.contains('footnote-backref')) t.remove();
      else t.removeAttribute('id');
    });
    const sup = document.createElement('b');
    sup.textContent = a.textContent;
    note.append(sup, ...copy.childNodes);
    if (!pairs.has(id)) {
      pairs.set(id, { a, note });
      margin.append(note);
    }
    a.onclick = (e) => {
      if (margin.offsetWidth) return;
      e.preventDefault();
      popup
        .querySelector('div')!
        .replaceChildren(...Array.from(note.childNodes, (n) => n.cloneNode(true)));
      popup.showModal();
    };
  }
  const align = () => {
    let end = 0;
    for (const { a, note } of pairs.values()) {
      const y = Math.max(end, a.getBoundingClientRect().top - margin.getBoundingClientRect().top);
      note.style.top = y + 'px';
      end = y + note.offsetHeight + 18;
    }
    margin.style.minHeight = margin.offsetWidth ? end + 'px' : '';
  };
  new ResizeObserver(align).observe(document.querySelector('article')!);
  document.fonts.ready.then(align);
}
const mermaid = (window as any).mermaid;
if (mermaid) {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default',
  });
  mermaid.run();
}
