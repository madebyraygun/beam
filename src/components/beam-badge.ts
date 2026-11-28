import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger';

export type BadgeVariant = 'soft' | 'outline' | 'solid';

/**
 * A small tag: a word or two about a row, a card or a record, such as a tag
 * name, "Archived" or an invoice's status.
 *
 * The words carry the meaning. Colour never does it alone (WCAG 1.4.1), so a
 * tone is a second channel and a badge with nothing to say draws nothing.
 *
 * The tone sets the colour, and `--beam-badge-color` replaces it for one the
 * tones do not name. `soft` sets the words in that colour on a recessed fill,
 * `outline` draws its edge in that colour too with no fill, and `solid` fills
 * the badge with it and sets the words in `--beam-color-on-status`.
 *
 * The leading mark is decoration. `dot` draws a dot; the `mark` slot takes
 * anything else, such as an icon, which is hidden from assistive technology
 * unless it has a label. A text glyph in the slot needs `aria-hidden` of its
 * own.
 */
@customElement('beam-badge')
export class BeamBadge extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      box-sizing: border-box;
      height: 20px;
      padding: 0 7px;
      vertical-align: middle;
      border: 1px solid var(--beam-color-border-soft);
      border-radius: var(--beam-badge-radius, var(--beam-radius-sm));
      background: var(--beam-color-surface-alt);
      color: var(--beam-badge-color, var(--beam-color-muted));
      font-family: var(--beam-font-family);
      font-size: var(--beam-font-size-label);
      line-height: 1;
      white-space: nowrap;
      --beam-icon-size: 12px;
    }

    :host(:empty) {
      display: none;
    }

    :host([size='l']) {
      height: 24px;
      padding: 0 10px;
      gap: 6px;
      font-size: var(--beam-font-size-caption);
      --beam-icon-size: 14px;
    }

    :host([tone='success']) {
      color: var(--beam-badge-color, var(--beam-color-success));
    }

    :host([tone='warning']) {
      color: var(--beam-badge-color, var(--beam-color-warning));
    }

    :host([tone='danger']) {
      color: var(--beam-badge-color, var(--beam-color-danger));
    }

    /* A tone's edge is its colour, faded so the words stay the loudest part. */
    :host([tone]:not([tone='neutral'])),
    :host([variant='outline']) {
      border-color: color-mix(in srgb, currentColor 40%, transparent);
    }

    :host([variant='outline']) {
      background: transparent;
    }

    :host([variant='solid']) {
      border-color: currentColor;
      background: currentColor;
    }

    .content {
      display: contents;
    }

    :host([variant='solid']) .content {
      display: inline-flex;
      align-items: center;
      gap: inherit;
      color: var(--beam-color-on-status, var(--beam-color-on-accent));
      font-weight: var(--beam-font-weight-semibold);
    }

    .dot {
      flex: none;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    ::slotted([slot='mark']) {
      flex: none;
    }

    @media (forced-colors: active) {
      :host {
        border-color: CanvasText;
      }
    }
  `;

  /** What colour says alongside the words. */
  @property({ type: String, reflect: true })
  tone: BadgeTone = 'neutral';

  /** How the colour is drawn. */
  @property({ type: String, reflect: true })
  variant: BadgeVariant = 'soft';

  /** `l` is 24px tall, for a badge beside a page heading; the default is 20px. */
  @property({ type: String, reflect: true })
  size: 'm' | 'l' = 'm';

  /** A dot before the words, when the `mark` slot is empty. */
  @property({ type: Boolean, reflect: true })
  dot = false;

  render() {
    return html`<span class="content" part="content"
      ><slot name="mark">${this.dot ? html`<span class="dot" part="dot" aria-hidden="true"></span>` : nothing}</slot
      ><slot></slot
    ></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'beam-badge': BeamBadge;
  }
}
