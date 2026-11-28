/**
 * The token contract: every custom property a component reads.
 *
 * A theme sets these on `:root`, a colour that changes in the dark as one
 * `light-dark()` value. The README's token table is this list, and a test
 * holds the two together, holds the components to reading nothing else, and
 * holds the default theme to filling every entry.
 *
 * `local` tokens are a component's own knobs: the component gives them a
 * value on its host, so a theme need not set them, and a rule on the element
 * from outside overrides that value.
 *
 * `fallback` marks a token a theme may leave out: every component that reads
 * it falls back to this value, which is the look of a theme that predates the
 * token. The default theme still sets it.
 */
export interface TokenSpec {
  name: `--beam-${string}`;
  /** The CSS value it must hold. */
  type: 'color' | 'image' | 'length' | 'font-family' | 'font-weight' | 'number' | 'shadow' | 'transition' | 'time';
  purpose: string;
  local?: true;
  fallback?: string;
}

export const MONOGRAM_TONES = 7;

const tones: TokenSpec[] = Array.from({ length: MONOGRAM_TONES }, (_, i) => ({
  name: `--beam-tone-${i + 1}` as const,
  type: 'color' as const,
  purpose: `Monogram tile fill ${i + 1} of ${MONOGRAM_TONES}.${i === 0 ? " The monogram's seed picks one." : ''}`,
}));

export const TOKENS: readonly TokenSpec[] = [
  // Colour
  { name: '--beam-color-bg', type: 'color', purpose: 'The window behind everything: the shell, the search keycap.' },
  { name: '--beam-color-surface', type: 'color', purpose: 'A raised surface: the search box, a dialog, an open select or combobox list, the chosen segment of a segmented radio group.' },
  { name: '--beam-color-surface-alt', type: 'color', purpose: 'A recessed strip: the banner under the top bar, a dialog footer, the track of a segmented radio group. Also a combobox badge with no colour of its own, and a soft badge.' },
  { name: '--beam-color-panel', type: 'color', purpose: 'The floating sidebar and status line.' },
  { name: '--beam-color-border', type: 'color', purpose: 'Edges: the panels, the banner, the search box, buttons, fields, dialogs.' },
  { name: '--beam-color-border-soft', type: 'color', purpose: 'Dividers inside a surface: between status segments, above the sidebar footer, above a dialog footer. Also the edge of a neutral soft badge.' },
  { name: '--beam-color-text', type: 'color', purpose: 'Body text, nav items, the current breadcrumb level, text in controls.' },
  { name: '--beam-color-muted', type: 'color', purpose: 'Secondary text: group labels, earlier breadcrumb levels, the status line, icon buttons, placeholders, hints, a neutral badge.' },
  { name: '--beam-color-accent', type: 'color', purpose: 'The accent: a primary button, a switch that is on, a chosen radio, a focused field\'s edge, the search box edge under the pointer.' },
  { name: '--beam-color-on-accent', type: 'color', purpose: 'What sits on the accent: a primary button\'s text, the knob of a switch that is on.' },
  { name: '--beam-color-on-status', type: 'color', purpose: 'What sits on a status colour: the text on a success or danger toast and on a solid badge.', fallback: 'var(--beam-color-on-accent)' },
  { name: '--beam-color-focus', type: 'color', purpose: 'The keyboard focus outline on every control.' },
  { name: '--beam-color-success', type: 'color', purpose: 'A success toast; a status segment with tone `ok`; a badge with tone `success`.' },
  { name: '--beam-color-warning', type: 'color', purpose: 'A nav item count or note; a status segment with tone `warning`; a badge with tone `warning`.' },
  { name: '--beam-color-danger', type: 'color', purpose: 'A danger button, a field in error and its message, a danger toast, a status segment with tone `danger`, a badge with tone `danger`.' },
  { name: '--beam-color-hover', type: 'color', purpose: 'What a button or nav item sits on under the pointer.' },
  { name: '--beam-color-selected', type: 'color', purpose: 'The active nav item; the highlighted option in a select or combobox list.' },
  { name: '--beam-color-overlay', type: 'color', purpose: 'The veil behind an open dialog, and behind the sidebar drawer on a narrow screen.' },
  { name: '--beam-color-inverse-bg', type: 'color', purpose: 'An info toast: a chip that stays dark in both modes.' },
  { name: '--beam-color-inverse-text', type: 'color', purpose: 'Text on an info toast.' },
  { name: '--beam-color-inverse-border', type: 'color', purpose: 'Edge of an info toast.' },
  { name: '--beam-color-inverse-hover', type: 'color', purpose: 'A toast button under the pointer.' },
  { name: '--beam-color-field', type: 'color', purpose: 'The fill of a text field, a textarea, a select and a radio, and the knob of a switch that is off.' },
  { name: '--beam-color-ring', type: 'color', purpose: 'The halo around a focused field, outside its accent edge.' },
  { name: '--beam-color-danger-ring', type: 'color', purpose: 'The halo around a field in error.' },
  { name: '--beam-color-on-tone', type: 'color', purpose: 'Initials on a monogram tile; the letters on a combobox badge.' },
  ...tones,
  {
    name: '--beam-accent-image',
    type: 'image',
    purpose: 'Fill of the product name in the sidebar and the edge of the active nav item. Any `<image>`; one colour is `linear-gradient(c, c)`.',
  },
  {
    name: '--beam-backdrop-image',
    type: 'image',
    purpose: 'Behind the shell\'s content area, over `--beam-color-bg`, such as a faint grid. Any `<image>`, or `none`.',

    fallback: 'none',
  },

  // Type
  { name: '--beam-font-family', type: 'font-family', purpose: 'The family every component sets in, headings aside.' },
  { name: '--beam-font-family-display', type: 'font-family', purpose: 'Headings: the page heading, a dialog heading, the product name in the sidebar.', fallback: 'var(--beam-font-family)' },
  { name: '--beam-font-size-base', type: 'length', purpose: 'The shell and toast text.' },
  { name: '--beam-font-size-display', type: 'length', purpose: 'The page heading.' },
  { name: '--beam-font-size-body', type: 'length', purpose: 'Nav items, text in fields, dialog text.' },
  { name: '--beam-font-size-control', type: 'length', purpose: 'The breadcrumb, buttons, field labels.' },
  { name: '--beam-font-size-caption', type: 'length', purpose: 'The status line, keycaps, the large monogram, hints and error messages, a large badge.' },
  { name: '--beam-font-size-label', type: 'length', purpose: 'Uppercase group labels in the sidebar and in a combobox list; a badge.' },
  { name: '--beam-font-weight-medium', type: 'font-weight', purpose: 'The page heading, the active nav item, the current breadcrumb level, toasts, field labels.' },
  { name: '--beam-font-weight-semibold', type: 'font-weight', purpose: 'The status line monogram, a dialog heading, the matched text in a combobox, the words on a solid badge.' },
  { name: '--beam-font-weight-bold', type: 'font-weight', purpose: 'The product name, monogram initials, a toast action.' },
  { name: '--beam-line-height', type: 'number', purpose: 'The shell line height.' },
  { name: '--beam-letter-spacing-tight', type: 'length', purpose: 'The page heading.' },
  { name: '--beam-letter-spacing-label', type: 'length', purpose: 'Uppercase group labels.' },

  // Space
  { name: '--beam-space-s', type: 'length', purpose: 'Small gaps: inside the breadcrumb, the sidebar, between toasts.' },
  { name: '--beam-space-m', type: 'length', purpose: 'Banner padding, page heading gap.' },
  { name: '--beam-space-l', type: 'length', purpose: 'Inside a toast.' },

  // Controls
  { name: '--beam-control-height', type: 'length', purpose: 'A button, a select, the combobox field, a segmented radio group.' },
  { name: '--beam-control-height-s', type: 'length', purpose: 'A small button (`size="s"`).' },
  { name: '--beam-control-height-touch', type: 'length', purpose: 'A button or radio row sized for a finger (`size="touch"`).' },
  { name: '--beam-opacity-disabled', type: 'number', purpose: 'A disabled control.' },

  // Radius
  { name: '--beam-radius-xs', type: 'length', purpose: 'The status line monogram.' },
  { name: '--beam-radius-sm', type: 'length', purpose: 'The small monogram, toast buttons, a focused status segment, rows in a select or combobox list, a badge.' },
  { name: '--beam-radius-md', type: 'length', purpose: 'Nav items, toggles, breadcrumb buttons, the banner, toasts, the large monogram, fields.' },
  { name: '--beam-radius-lg', type: 'length', purpose: 'The status line, a dialog.' },
  { name: '--beam-radius-xl', type: 'length', purpose: 'The sidebar.' },
  { name: '--beam-radius-pill', type: 'length', purpose: 'Buttons, the search box and its keycap, a switch.' },

  // Shadow
  { name: '--beam-shadow-floating', type: 'shadow', purpose: 'What the sidebar, the status line and the chosen segment of a segmented radio group cast.' },
  { name: '--beam-shadow-raised', type: 'shadow', purpose: 'What a toast, a dialog and an open select or combobox list cast.' },

  // Motion
  { name: '--beam-transition-fast', type: 'transition', purpose: 'Hover fills and edges.' },
  { name: '--beam-transition-base', type: 'transition', purpose: 'The drawer sliding in on a narrow screen.' },
  { name: '--beam-transition-sidebar', type: 'transition', purpose: 'The sidebar folding to its rail.' },
  { name: '--beam-duration-fast', type: 'time', purpose: 'A toast arriving.' },

  // Layout
  { name: '--beam-sidebar-width', type: 'length', purpose: 'The sidebar, open.' },
  { name: '--beam-sidebar-collapsed-width', type: 'length', purpose: 'The sidebar folded to its icon rail.' },
  { name: '--beam-header-height', type: 'length', purpose: 'The top bar and the sidebar header beside it.' },
  { name: '--beam-window-inset', type: 'length', purpose: 'How far the floating panels sit in from the window edge.' },
  { name: '--beam-icon-size', type: 'length', purpose: 'An icon that is not `inline`. Set it on an icon or its container to size it.' },
  { name: '--beam-icon-stroke', type: 'number', purpose: 'The line weight of every icon, in units of its 24×24 grid.', fallback: '2' },

  // A component's own knobs
  { name: '--beam-badge-color', type: 'color', purpose: 'A badge colour that is none of its tones, such as a status of the app\'s own. It replaces the tone\'s colour.', local: true },
  { name: '--beam-badge-radius', type: 'length', purpose: 'A badge\'s corners. Defaults to `--beam-radius-sm`.', local: true },
  { name: '--beam-icon-fill', type: 'color', purpose: 'Fills an icon\'s shape as well as stroking it. It inherits, so it can be set on the control around the icon.', local: true },
  { name: '--beam-monogram-size', type: 'length', purpose: 'The monogram tile edge: 20px, or 32px at `size="l"`.', local: true },
  { name: '--beam-toast-gutter', type: 'length', purpose: 'The distance from the toast column to the window corner. Defaults to `--beam-space-l`.', local: true },
  { name: '--beam-toast-max-width', type: 'length', purpose: 'The widest a toast grows: 360px.', local: true },
];

export const TOKEN_NAMES: ReadonlySet<string> = new Set(TOKENS.map((token) => token.name));
