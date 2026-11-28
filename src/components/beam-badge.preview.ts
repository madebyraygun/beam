import { html } from 'lit';
import './beam-badge.js';
import '../icons/icons.js';
import type { Preview } from '../../preview/types.js';
import type { BadgeVariant } from './beam-badge.js';

const row = (variant: BadgeVariant) => html`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
  <beam-badge variant=${variant}>design</beam-badge>
  <beam-badge variant=${variant} tone="success">Paid</beam-badge>
  <beam-badge variant=${variant} tone="warning">Partial</beam-badge>
  <beam-badge variant=${variant} tone="danger">Overdue</beam-badge>
</div>`;

const preview: Preview = {
  id: 'beam-badge',
  title: 'Badge',
  group: 'Feedback',
  description:
    'A small tag: a word about a row, a card or a record. Tones neutral, success, warning and danger, or any colour through --beam-badge-color; soft, outline or solid; an optional dot or mark before the words. The words carry the meaning, so colour is never the only channel.',
  layout: 'grid',
  states: [
    { name: 'soft', render: () => row('soft') },
    { name: 'outline', render: () => row('outline') },
    { name: 'solid', render: () => row('solid') },
    {
      name: 'with a mark',
      render: () => html`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <beam-badge variant="outline" tone="success" dot>Paid</beam-badge>
        <beam-badge variant="outline" dot>Draft</beam-badge>
        <beam-badge tone="danger"><beam-icon-flag slot="mark" inline></beam-icon-flag>High</beam-badge>
        <beam-badge variant="solid" tone="danger"><span slot="mark" aria-hidden="true">▲</span>Blocked</beam-badge>
      </div>`,
    },
    {
      name: 'custom colour',
      render: () => html`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <beam-badge style="--beam-badge-color: var(--beam-color-accent)" variant="outline" dot>Sent</beam-badge>
        <beam-badge style="--beam-badge-color: var(--beam-color-accent)" variant="solid">Doing</beam-badge>
      </div>`,
    },
    {
      name: 'large, round',
      render: () => html`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <beam-badge size="l" variant="outline" tone="success" dot style="--beam-badge-radius: var(--beam-radius-pill)">Paid</beam-badge>
        <beam-badge size="l" variant="outline" style="--beam-badge-radius: var(--beam-radius-pill)">Archived</beam-badge>
      </div>`,
    },
  ],
};

export default preview;
