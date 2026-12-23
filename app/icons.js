const paths = {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  ballot: '<path d="M7 11 3 14v6h18v-6l-4-3M3 14h18M10 14 4 8l7-7 9 9-4 4"/><path d="m9 8 2 2 4-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v1M16 5a3.5 3.5 0 0 1 0 6.5m2 3a5 5 0 0 1 4 5.5"/>',
  home: '<path d="m3 10 9-8 9 8v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z"/>',
  question: '<circle cx="12" cy="12" r="9.25"/><path d="M9.3 9a2.8 2.8 0 0 1 5.4 1c0 2-2.7 2-2.7 4m0 3h.01"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zm0 0v14"/>',
  moon: '<path d="M20.7 14.3A9 9 0 0 1 9.7 3.2a9 9 0 1 0 11 11.1Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  shield: '<path d="m12 2 8 3v6q0 7.5-8 11Q4 18.5 4 11V5zM8.5 12l2.4 2.5 4.8-5.3"/>',
  clock: '<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5V12l3.5 2"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 10h6m-6 4h6m-6 3.5h3"/><rect x="9" y="2" width="6" height="4" rx="1" fill="var(--surface)"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  edit: '<path d="m15 5 4 4M4 20l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L5 15z"/>',
  fold: '<path d="m6 9 6 6 6-6"/>',
  refresh: '<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  info: '<circle cx="12" cy="12" r="9.4"/><path d="M12 11v5m0-9h.01"/>',
}

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}
