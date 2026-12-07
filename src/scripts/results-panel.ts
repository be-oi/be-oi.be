import type { ResultsDetail, ResultCategory } from '../data/results/model';
import type { ResultsStrings } from '../data/ui-i18n';

/**
 * "Results & stats" panel: lazy-loads the anonymous detail payload, draws the
 * sorted-score chart (plain SVG), the score finder and the task averages.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const W = 640;
const H = 320;
const M = { l: 48, r: 14, t: 34, b: 44 };
const PW = W - M.l - M.r;
const PH = H - M.t - M.b;
const SAMPLES = 240;
const MORPH_MS = 500;
const categories: ResultCategory[] = ['primary', 'cadet', 'junior', 'senior'];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => String(values[key] ?? ''));
}

function ordinal(n: number, lang: string, fmt: Intl.NumberFormat): string {
  const text = fmt.format(n);
  if (lang === 'en') {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${text}th`;
    return text + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th');
  }
  if (lang === 'fr') return n === 1 ? `${text}er` : `${text}e`;
  if (lang === 'nl') return `${text}e`;
  return `${text}.`;
}

/** Score of the participant at 0-based position `idx` (sorted high to low). */
function scoreAt(pairs: [number, number][], idx: number): number {
  let seen = 0;
  for (const [score, count] of pairs) {
    seen += count;
    if (idx < seen) return score;
  }
  return 0;
}

function sampleCurve(pairs: [number, number][], total: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    out.push(total === 0 ? 0 : scoreAt(pairs, Math.min(total - 1, Math.floor(((i + 0.5) / SAMPLES) * total))));
  }
  return out;
}

class ResultsPanel {
  private detail?: ResultsDetail;
  private loading = false;
  private category?: ResultCategory;
  private requestedCategory?: ResultCategory;
  private curve: number[] = new Array(SAMPLES).fill(0);
  private raf = 0;
  private fmt: Intl.NumberFormat;

  private tabs = new Map<ResultCategory, HTMLButtonElement>();
  private statusEl!: HTMLElement;
  private interactiveEl!: HTMLElement;
  private pathEl!: SVGPathElement;
  private axisGroup!: SVGGElement;
  private arrowGroup!: SVGGElement;
  private chartSvg!: SVGSVGElement;
  private input!: HTMLInputElement;
  private message!: HTMLElement;
  private rankEl!: HTMLElement;
  private taskFills = new Map<string, { bar: HTMLElement; pct: HTMLElement }>();

  constructor(
    private root: HTMLDetailsElement,
    private lang: string,
    private t: ResultsStrings,
    private detailUrl: string,
    private labBase: string,
    private stepId: string,
  ) {
    this.fmt = new Intl.NumberFormat(lang);
    this.statusEl = root.querySelector<HTMLElement>('[data-results-status]')!;
    this.interactiveEl = root.querySelector<HTMLElement>('[data-results-interactive]')!;

    root.addEventListener('toggle', () => {
      if (root.open) void this.load();
    });
    window.addEventListener('hashchange', () => this.applyHash(true));
    this.applyHash(true);
    if (root.open) void this.load();
  }

  private parseHash(): { match: boolean; category?: ResultCategory } {
    const m = new RegExp(`^#${this.stepId}-results(?:-(${categories.join('|')}))?$`).exec(location.hash);
    return m ? { match: true, category: m[1] as ResultCategory | undefined } : { match: false };
  }

  private applyHash(scroll: boolean): void {
    const { match, category } = this.parseHash();
    if (!match) return;
    this.requestedCategory = category;
    if (this.detail && category) this.selectCategory(category, false);
    this.root.open = true;
    if (scroll) {
      this.scrollToPanel();
      // Images above the panel may still be loading and shift it: scroll once more when done.
      if (document.readyState !== 'complete') {
        window.addEventListener('load', () => this.parseHash().match && this.scrollToPanel(), { once: true });
      }
    }
  }

  /** The open panel is `display: contents` (no box of its own), so scroll to its toggle button. */
  private scrollToPanel(): void {
    (this.root.querySelector('summary') ?? this.root).scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  private async load(): Promise<void> {
    if (this.detail || this.loading) return;
    this.loading = true;
    this.statusEl.hidden = false;
    this.statusEl.setAttribute('role', 'status');
    this.statusEl.textContent = this.t.loading;
    try {
      const res = await fetch(this.detailUrl);
      if (!res.ok) throw new Error(String(res.status));
      this.detail = (await res.json()) as ResultsDetail;
      this.build();
      this.statusEl.hidden = true;
      this.interactiveEl.hidden = false;
    } catch {
      this.statusEl.hidden = false;
      this.statusEl.setAttribute('role', 'alert');
      this.statusEl.textContent = this.t.error;
    } finally {
      this.loading = false;
    }
  }

  private total(cat: ResultCategory): number {
    return this.detail!.categories[cat].scoreCounts.reduce((s, [, c]) => s + c, 0);
  }

  private build(): void {
    const d = this.detail!;
    const host = this.interactiveEl;
    host.textContent = '';

    // Tabs
    const tablist = el('div', { role: 'tablist', 'aria-label': this.t.tabsAria, class: 'results-tabs' });
    for (const cat of categories) {
      const tab = el('button', {
        type: 'button',
        role: 'tab',
        id: `${this.stepId}-results-tab-${cat}`,
        'aria-controls': `${this.stepId}-results-view`,
        'aria-selected': 'false',
        tabindex: '-1',
        class: 'results-tab',
      }, `${this.t.categoryNames[cat]} (${this.fmt.format(this.total(cat))})`);
      tab.addEventListener('click', () => this.selectCategory(cat, true));
      tab.addEventListener('keydown', (e) => this.onTabKey(e, cat));
      this.tabs.set(cat, tab);
      tablist.append(tab);
    }
    host.append(tablist);

    const view = el('div', {
      role: 'tabpanel',
      id: `${this.stepId}-results-view`,
      class: 'results-view',
    });

    view.append(el('h4', { class: 'results-subheading' }, this.t.chartHeading));
    view.append(el('p', { class: 'results-explanation' }, this.t.explanation));

    // Score field
    const field = el('div', { class: 'results-field' });
    const inputId = `${this.stepId}-results-score`;
    field.append(el('label', { for: inputId, class: 'results-field-label' }, this.t.scoreLabel));
    this.input = el('input', {
      id: inputId,
      type: 'text',
      inputmode: 'decimal',
      autocomplete: 'off',
      class: 'results-input',
      'aria-describedby': `${inputId}-msg`,
    });
    this.input.addEventListener('input', () => this.updateScore());
    field.append(this.input);
    this.message = el('p', { id: `${inputId}-msg`, class: 'results-message' });
    this.rankEl = el('p', { class: 'results-rank', 'aria-live': 'polite', 'aria-atomic': 'true' });
    view.append(field, this.message, this.rankEl);

    // Chart
    this.chartSvg = svg('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'results-chart',
      role: 'img',
      preserveAspectRatio: 'xMidYMid meet',
    });
    this.axisGroup = svg('g');
    this.pathEl = svg('path', { class: 'results-area' });
    this.arrowGroup = svg('g', { class: 'results-arrow' });
    this.chartSvg.append(this.axisGroup, this.pathEl, this.arrowGroup);
    view.append(this.chartSvg);

    // Tasks
    view.append(el('h4', { class: 'results-subheading' }, this.t.tasksHeading));
    view.append(el('p', { class: 'results-explanation' }, this.t.tasksNote));
    const list = el('ul', { class: 'results-tasks' });
    for (const task of d.tasks) {
      const li = el('li', { class: 'results-task' });
      const label = this.lang in task.name ? (task.name as Record<string, string>)[this.lang] : task.id;
      if (task.labSlug) {
        const a = el('a', {
          href: this.labBase + task.labSlug,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'results-task-name',
        }, label);
        a.append(el('span', { class: 'sr-only' }, ` ${this.t.labLinkSuffix}`));
        li.append(a);
      } else {
        li.append(el('span', { class: 'results-task-name' }, label));
      }
      const track = el('div', { class: 'results-bar-track', 'aria-hidden': 'true' });
      const bar = el('div', { class: 'results-bar' });
      track.append(bar);
      const pct = el('span', { class: 'results-task-pct' });
      li.append(track, pct);
      list.append(li);
      this.taskFills.set(task.id, { bar, pct });
    }
    view.append(list);
    host.append(view);

    this.drawAxes(0);
    let initial = this.requestedCategory;
    if (!initial) {
      initial = categories.reduce((best, cat) => (this.total(cat) > this.total(best) ? cat : best), categories[0]);
    }
    this.selectCategory(initial, false, true);
  }

  private onTabKey(e: KeyboardEvent, cat: ResultCategory): void {
    const i = categories.indexOf(cat);
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % categories.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + categories.length) % categories.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = categories.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = categories[next];
    this.selectCategory(target, true);
    this.tabs.get(target)!.focus();
  }

  private reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private selectCategory(cat: ResultCategory, updateHash: boolean, instant = false): void {
    if (!this.detail) return;
    const changed = this.category !== cat;
    this.category = cat;
    for (const [c, tab] of this.tabs) {
      const selected = c === cat;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    this.interactiveEl
      .querySelector('[role="tabpanel"]')
      ?.setAttribute('aria-labelledby', this.tabs.get(cat)!.id);
    if (updateHash) {
      history.replaceState(null, '', `#${this.stepId}-results-${cat}`);
    }
    if (!changed && !instant) return;

    const data = this.detail.categories[cat];
    const total = this.total(cat);
    this.chartSvg.setAttribute(
      'aria-label',
      fill(this.t.chartAria, { count: this.fmt.format(total), category: this.t.categoryNames[cat] }),
    );
    const target = sampleCurve(data.scoreCounts, total);
    this.drawAxes(total);
    this.updateTasks(cat);
    this.arrowGroup.replaceChildren();

    cancelAnimationFrame(this.raf);
    const done = () => {
      this.curve = target;
      this.drawCurve(target);
      this.updateScore();
    };
    if (instant || this.reducedMotion()) {
      done();
      return;
    }
    const from = [...this.curve];
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / MORPH_MS);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const frame = from.map((v, i) => v + (target[i] - v) * eased);
      this.curve = frame;
      this.drawCurve(frame);
      if (p < 1) this.raf = requestAnimationFrame(step);
      else done();
    };
    this.raf = requestAnimationFrame(step);
  }

  private y(score: number): number {
    return M.t + PH * (1 - score / this.detail!.maxScore);
  }

  private drawCurve(values: number[]): void {
    const base = M.t + PH;
    let d = `M${M.l},${base}`;
    for (let i = 0; i < SAMPLES; i++) {
      const y = this.y(values[i]).toFixed(1);
      const x0 = (M.l + (i / SAMPLES) * PW).toFixed(1);
      const x1 = (M.l + ((i + 1) / SAMPLES) * PW).toFixed(1);
      d += `L${x0},${y}L${x1},${y}`;
    }
    d += `L${M.l + PW},${base}Z`;
    this.pathEl.setAttribute('d', d);
  }

  private drawAxes(total: number): void {
    const g = this.axisGroup;
    g.replaceChildren();
    const max = this.detail!.maxScore;
    for (let i = 0; i <= 4; i++) {
      const score = (max * i) / 4;
      const y = this.y(score);
      g.append(svg('line', { x1: M.l, x2: M.l + PW, y1: y, y2: y, class: 'results-grid' }));
      g.append(svg('text', { x: M.l - 6, y: y + 4, 'text-anchor': 'end', class: 'results-tick' }, this.fmt.format(Math.round(score * 10) / 10)));
    }
    if (total > 0) {
      const positions = [...new Set([1, Math.round(total / 4), Math.round(total / 2), Math.round((3 * total) / 4), total])]
        .filter((p) => p >= 1);
      for (const pos of positions) {
        const x = M.l + ((pos - 0.5) / total) * PW;
        g.append(svg('text', { x, y: M.t + PH + 16, 'text-anchor': pos === 1 ? 'start' : pos === total ? 'end' : 'middle', class: 'results-tick' }, this.fmt.format(pos)));
      }
    }
    g.append(svg('text', { x: M.l + PW / 2, y: H - 6, 'text-anchor': 'middle', class: 'results-axis-title' }, this.t.xAxis));
    g.append(svg('text', { x: 12, y: M.t + PH / 2, 'text-anchor': 'middle', transform: `rotate(-90 12 ${M.t + PH / 2})`, class: 'results-axis-title' }, this.t.yAxis));
  }

  private updateTasks(cat: ResultCategory): void {
    const d = this.detail!;
    for (const task of d.tasks) {
      const entry = this.taskFills.get(task.id);
      if (!entry) continue;
      const pct = Math.round((d.categories[cat].taskAverages[task.id] / task.maxScore) * 100);
      entry.bar.style.width = `${pct}%`;
      entry.pct.textContent = `${this.fmt.format(pct)}%`;
    }
  }

  private updateScore(): void {
    this.arrowGroup.replaceChildren();
    this.message.textContent = '';
    this.rankEl.textContent = '';
    const raw = this.input.value.trim();
    if (!raw || !this.detail || !this.category) return;
    const max = this.detail.maxScore;
    if (!/^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw)) {
      this.message.textContent = this.t.scoreInvalid;
      return;
    }
    const score = Number(raw.replace(',', '.'));
    if (score < 0 || score > max) {
      this.message.textContent = fill(this.t.scoreOutOfRange, { max: this.fmt.format(max) });
      return;
    }
    const total = this.total(this.category);
    if (total === 0) return;
    let higher = 0;
    let equal = 0;
    for (const [s, c] of this.detail.categories[this.category].scoreCounts) {
      if (s > score) higher += c;
      else if (s === score) equal += c;
    }
    const rank = higher + 1;
    const percent = Math.max(1, Math.ceil((rank / total) * 100));
    const values = {
      rank: ordinal(rank, this.lang, this.fmt),
      total: this.fmt.format(total),
      category: this.t.categoryNames[this.category],
      percent: this.fmt.format(percent),
    };
    this.rankEl.textContent = equal > 1
      ? fill(this.t.tieSentence, { ...values, from: ordinal(rank, this.lang, this.fmt), to: ordinal(rank + equal - 1, this.lang, this.fmt) })
      : fill(this.t.rankSentence, values);

    const frac = (higher + equal / 2) / total;
    const x = M.l + frac * PW;
    const y = this.y(score);
    this.arrowGroup.append(
      svg('line', { x1: x, x2: x, y1: y - 30, y2: y - 8 }),
      svg('path', { d: `M${x - 6},${y - 10}L${x + 6},${y - 10}L${x},${y}Z` }),
    );
  }
}

export function initResultsPanels(): void {
  for (const root of document.querySelectorAll<HTMLDetailsElement>('details[data-results-panel]')) {
    const { lang = 'fr', strings = '{}', detailUrl = '', labBase = '', stepId = '' } = root.dataset;
    new ResultsPanel(root, lang, JSON.parse(strings) as ResultsStrings, detailUrl, labBase, stepId);
  }
}
