import { describe, it, expect, afterEach } from 'vitest';
import './beam-badge.js';
import '../icons/icons.js';
import { BeamBadge } from './beam-badge.js';
import { describePreviewA11y } from '../../preview/axe-suite.js';
import { styleText } from '../../preview/style-text.js';
import preview from './beam-badge.preview.js';

async function mount(markup: string): Promise<BeamBadge> {
  document.body.innerHTML = markup;
  const el = document.querySelector('beam-badge') as BeamBadge;
  await el.updateComplete;
  return el;
}

describe('beam-badge', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a neutral soft badge until told otherwise, and says so on its host', async () => {
    const el = await mount('<beam-badge>design</beam-badge>');
    expect(el.getAttribute('tone')).toBe('neutral');
    expect(el.getAttribute('variant')).toBe('soft');
    expect(el.getAttribute('size')).toBe('m');
  });

  it('reads as its words: no role, nothing announced but the text', async () => {
    const el = await mount('<beam-badge tone="danger" dot>Overdue</beam-badge>');
    expect(el.getAttribute('role')).toBeNull();
    expect(el.textContent).toBe('Overdue');
    const dot = el.shadowRoot?.querySelector('.dot');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws the dot only when asked', async () => {
    const el = await mount('<beam-badge>Draft</beam-badge>');
    expect(el.shadowRoot?.querySelector('.dot')).toBeNull();
    el.dot = true;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.dot')).not.toBeNull();
  });

  it('puts a slotted mark before the words, in place of the dot', async () => {
    const el = await mount('<beam-badge dot><beam-icon-flag slot="mark" inline></beam-icon-flag>High</beam-badge>');
    const slots = [...(el.shadowRoot?.querySelectorAll('slot') ?? [])];
    expect(slots.map((s) => s.name)).toEqual(['mark', '']);
    const mark = slots[0].assignedElements();
    expect(mark.map((n) => n.tagName.toLowerCase())).toEqual(['beam-icon-flag']);
  });

  it('takes each tone from the theme, and lets --beam-badge-color replace it', () => {
    const text = styleText(BeamBadge);
    expect(text).toMatch(/:host\s*{[^}]*color:\s*var\(--beam-badge-color,\s*var\(--beam-color-muted\)\)/);
    for (const tone of ['success', 'warning', 'danger']) {
      expect(text).toMatch(
        new RegExp(`:host\\(\\[tone='${tone}'\\]\\)\\s*{[^}]*color:\\s*var\\(--beam-badge-color,\\s*var\\(--beam-color-${tone}\\)\\)`),
      );
    }
  });

  it('sets the words on a solid badge in on-status, not on-accent', () => {
    const text = styleText(BeamBadge);
    expect(text).toMatch(/:host\(\[variant='solid'\]\) \.content\s*{[^}]*color:\s*var\(--beam-color-on-status,\s*var\(--beam-color-on-accent\)\)/);
    expect(text).not.toMatch(/color:\s*var\(--beam-color-on-accent\)/);
  });

  it('draws nothing when it has nothing to say', () => {
    expect(styleText(BeamBadge)).toMatch(/:host\(:empty\)\s*{\s*display:\s*none/);
  });
});

describePreviewA11y(preview);
