# Agentic Glass

Drop-in liquid glass for any web page. One script, one class.

```html
<script src="https://cdn.jsdelivr.net/gh/kotiiii/Agentic-glass--@main/agentic-glass.js"></script>
<div class="agentic-glass">Hello</div>
```

Real refraction in Chrome, Edge and Android Chrome. Other browsers get a frosted-glass fallback.
Put glass over a colourful or patterned background, or there is nothing to bend.

## Classes

| Class | What it does |
|---|---|
| `agentic-glass` | Makes any element glass (add it first) |
| `ag-pill` | Fully rounded shape |
| `ag-btn` | Button with spring press |
| `ag-chip` | Small tag |
| `ag-input` | Glass text input (use on `<input>`) |
| `ag-nav` | Floating nav bar (children are the items, `.on` marks active) |
| `ag-switch` | Toggle, glass thumb swells when pressed (`on` = checked) |
| `ag-slider` | Slider with `data-min`, `data-max`, `data-value`, fires `input` with `detail.value` |
| `ag-menu` | Dropdown, put it next to its button inside `.ag-menu-wrap`, button gets `data-ag-toggle="#id"` |
| `ag-dark`, `ag-tint` | Tint variants |

Tuning per element: `data-ag-strength` (0-2), `data-ag-dispersion` (0-1), `data-ag-blur`, `data-ag-magnify`, `data-ag-bezel`.
Global: `AgenticGlass.set({ strength: 1, dispersion: 0.15 })`.

## Prompt for AI bots

```
Add <script src="https://cdn.jsdelivr.net/gh/kotiiii/Agentic-glass--@main/agentic-glass.js"></script> before </body>.
Give every card, panel, chat bubble, navbar, modal and button the class "agentic-glass".
Use ag-pill, ag-btn, ag-chip, ag-input, ag-nav, ag-switch, ag-slider, ag-menu (inside .ag-menu-wrap with data-ag-toggle) where they fit. Tints: ag-dark, ag-tint.
Never write your own backdrop-filter. Put glass over a colourful or patterned background. Don't nest glass inside glass.
```

`index.html` is a live demo.
