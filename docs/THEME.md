# Theme

The storefront uses a clean, retail-style palette inspired by Myntra: white pages, a deep slate text colour and a
hot-pink accent. Everything is a design token, so changing a colour is a one-line edit in `tailwind.config.ts`
(and the matching `--cat-*` values in `src/index.css` and `src/lib/categoryTheme.ts`).

| Token | Value | Used for |
| --- | --- | --- |
| `ivory` | `#FFFFFF` | page background, text on dark |
| `sand` | `#F5F5F6` | cards, panels, skeletons |
| `linen` / `dune` | `#EAEAEC` / `#D4D5D9` | borders, dividers |
| `gold` | `#FF3F6C` (deep `#C41A4C` for text, soft `#FFB3C6`; do not use plain `gold` for small text on white) | accent, buttons, eyebrow text |
| `espresso` | `#282C3F` (deep `#1B1E2E`, soft `#3E4259`) | dark sections, primary buttons |
| `ink` | `#282C3F` (muted `#535766`, faint `#666977`) | text |

Headings use the sans-serif body font (Jost). Photo-free areas use `components/ui/Backdrop`.

Categories are all white. To make one dark, set its theme to "Dark" in Admin → Categories.
