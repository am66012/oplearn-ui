import { Lightbulb, FloppyDisk, GridFour, ListBullets, Ruler, SquaresFour, Warning } from "@phosphor-icons/react";

/**
 * Lesson: Matplotlib — subplots, shared axes, labels/titles/limits, legends, tight_layout, savefig
 * Source: AMJ/classnotes/matplotlib-subplots.md · checklist AMJ/docs/01-python-for-ml.md → "Matplotlib / Seaborn — P1"
 */
const LOAD = `import matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\n`;

const lesson = {
  id: "mpl-subplots",
  phaseId: "python-for-ml",
  title: "Matplotlib: Subplots, Labels, Legends, Saving",
  subtitle: "Several charts on one page — and a file you can put in a report",
  minutes: 35,
  source: "AMJ/classnotes/matplotlib-subplots.md",
  why: ["EDA pages with several panels", "figures for READMEs and reports", "readable, labelled charts", "scripts that export many charts"],
  outcomes: [
    "Build grids with `plt.subplots` and loop over `axes.ravel()`",
    "Decide when to share axes",
    "Label, title (panel vs figure) and place legends so nothing is clipped",
    "Save figures with the right format, dpi and `bbox_inches`",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Figures that communicate",
      kicker: "Several charts, one story",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Real analyses need related charts side by side: distributions of every feature, training vs validation curves, before vs after. **Subplots** arrange them on one figure with a shared size, labels and legend, and **`savefig`** turns that figure into a file for a report, README or slide." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "a grid of histograms for every numeric feature"], ["5 · Classical ML", "model-comparison panels; confusion matrix next to a ROC curve"], ["6 · Deep learning", "grids of sample images with predictions"], ["Portfolio", "saved figures embedded in READMEs and reports"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["`fig, axes = plt.subplots(rows, cols, figsize=...)`, then loop over `axes.ravel()`.", "One panel = one claim (`ax.set_title`); the page = the story (`fig.suptitle`).", "`fig.tight_layout()` before `fig.savefig(..., dpi=150, bbox_inches=\"tight\")`."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`sharex` / `sharey` when panels compare the same quantity.", "PNG for documents; SVG/PDF for slides that may be zoomed.", "`plt.close(fig)` in loops and scripts to free memory.", "Prefer `fig.savefig` over `plt.savefig` when several figures are open.", "Hide empty panels in a grid with `ax.set_visible(False)`."] },
        { type: "callout", tone: "interview", text: "“How would you present model results to a stakeholder?” → A small grid: the headline metric against a baseline, a confusion matrix or error breakdown, and one chart of what drives predictions — each with a one-sentence title." },
      ],
    },
    {
      id: "grid",
      title: "plt.subplots",
      kicker: "A grid of axes",
      icon: GridFour,
      blocks: [
        { type: "p", text: "`plt.subplots(nrows, ncols)` returns the figure and a **NumPy array** of axes. Flatten it with `.ravel()` to loop. `figsize` is the whole figure — a 2×2 grid needs a bigger figure than one panel." },
        { type: "code", code: `${LOAD}\nfig, axes = plt.subplots(2, 2, figsize=(10, 7))\nfor ax, col in zip(axes.ravel(), ["tenure_months", "monthly_fee", "age", "support_tickets"]):\n    ax.hist(df[col].dropna(), bins=20, edgecolor="white")\n    ax.set_title(col)\nfig.tight_layout()\nprint(type(axes), axes.shape)` },
        {
          type: "table",
          head: ["Call", "Returns"],
          rows: [["`plt.subplots()`", "`fig, ax` — a single axes, **not** an array"], ["`plt.subplots(1, 3)`", "`fig, axes` with `axes.shape == (3,)`"], ["`plt.subplots(2, 2)`", "`fig, axes` with `axes.shape == (2, 2)`"]],
        },
        {
          type: "predict",
          id: "single-axes",
          code: `import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nprint(type(ax).__name__)`,
          options: ["ndarray", "Axes", "list", "Figure"],
          answer: 1,
          explain: "A 1×1 subplot returns the **axes object itself**, not an array — so `ax[0]` fails. Only grids return arrays.",
        },
      ],
    },
    {
      id: "share",
      title: "Shared axes",
      kicker: "Same scale when comparing",
      icon: SquaresFour,
      blocks: [
        { type: "p", text: "`sharey=True` forces the same y-scale — use it when the question is “which group is higher?”. Keep scales independent when panels have different units (age vs rupees)." },
        { type: "code", code: `${LOAD}\nfig, axes = plt.subplots(1, 2, figsize=(10, 3.5), sharey=True)\nfor ax, (label, group) in zip(axes, df.groupby("churned")):\n    ax.hist(group["tenure_months"], bins=20, density=True)\n    ax.set_title("churned" if label else "stayed")\n    ax.set_xlabel("Tenure (months)")\naxes[0].set_ylabel("density")\nfig.suptitle("Same y-scale: churners pile up at short tenure")\nfig.tight_layout()` },
      ],
    },
    {
      id: "labels",
      title: "Labels, titles, limits",
      kicker: "Units on axes, findings in titles",
      icon: Ruler,
      blocks: [
        { type: "code", code: `ax.set_xlabel("Tenure (months)")      # unit in the label\nax.set_ylabel("Customers")\nax.set_title("Churners have shorter tenure")   # the claim for this panel\nax.set_xlim(0, 72)\nax.set_ylim(0, None)                   # None = leave the top automatic\nfig.suptitle("Churn EDA")             # the title for the whole page` },
        { type: "p", text: "`ax.set_title` titles one panel; `fig.suptitle` titles the whole figure. With several panels use both: one name for the page, one claim per panel." },
      ],
    },
    {
      id: "legend",
      title: "Legends",
      kicker: "label= when drawing, legend() once",
      icon: ListBullets,
      blocks: [
        { type: "code", code: `import matplotlib.pyplot as plt\nimport numpy as np\n\nepochs = np.arange(1, 11)\ntrain_loss = 1 / epochs + 0.3\nval_loss = 1 / epochs + 0.3 + 0.02 * epochs\n\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.plot(epochs, train_loss, "-o", label="train")\nax.plot(epochs, val_loss, "--s", label="validation")      # different marker + style: readable in grayscale\nax.legend(loc="center left", bbox_to_anchor=(1.02, 0.5))  # outside the axes\nax.set_xlabel("Epoch"); ax.set_ylabel("Loss")\nfig.tight_layout()` },
        { type: "list", items: ["Pass `label=` on every series, then call `ax.legend()` once.", "`loc`: `\"best\"` (default), `\"upper right\"`, `\"upper left\"`, `\"lower left\"`.", "A legend with one series is noise — skip it.", "Don't rely on colour alone: vary markers (`\"o\"`, `\"s\"`) or line styles (`\"-\"`, `\"--\"`)."] },
      ],
    },
    {
      id: "save",
      title: "tight_layout and savefig",
      kicker: "A file, not just notebook output",
      icon: FloppyDisk,
      blocks: [
        { type: "code", code: `${LOAD}\nimport io\n\nfig, axes = plt.subplots(1, 2, figsize=(10, 4))\ncounts = df["churned"].value_counts().sort_index()\naxes[0].bar(["stayed", "churned"], counts.values)\naxes[0].set(title="Class counts", ylabel="customers")\nfor label, group in df.groupby("churned"):\n    axes[1].hist(group["tenure_months"], bins=20, alpha=0.5, density=True, label=str(label))\naxes[1].set(title="Tenure by class", xlabel="tenure (months)")\naxes[1].legend(title="churned")\nfig.suptitle("Churn is the minority class and has shorter tenure")\nfig.tight_layout()\n\nbuf = io.BytesIO()                                   # in a project: "reports/churn_overview.png"\nfig.savefig(buf, format="png", dpi=150, bbox_inches="tight")\nprint(f"saved {buf.tell() / 1024:.0f} KB")` },
        {
          type: "table",
          head: ["Argument", "Why"],
          rows: [["`.png` path", "raster image for a doc or README"], ["`.pdf` / `.svg`", "stays sharp when zoomed on a slide"], ["`dpi=150`", "readable in a report (72 looks soft, 300 is print)"], ["`bbox_inches=\"tight\"`", "includes labels and legends that sit outside the axes"]],
        },
        { type: "callout", tone: "tip", text: "In scripts that write many charts, call `plt.close(fig)` after saving so memory doesn't grow. And prefer `fig.savefig` over `plt.savefig` — pyplot saves the *current* figure, which may not be the one you just built." },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Things that bite",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Indexing a single axes as `axes[0]`.", "A tiny `figsize` for a 2×2 grid, saved without `tight_layout` → overlapping titles.", "`plt.legend()` before any series has a `label` → empty legend.", "Saving into a folder that doesn't exist — create it first (`Path(\"reports\").mkdir(exist_ok=True)`).", "Forgetting `bbox_inches=\"tight\"` and clipping an outside legend."] },
        { type: "callout", tone: "interview", text: "“Your PNG is missing the right-hand label. What do you add?” → `fig.tight_layout()` before saving and `bbox_inches=\"tight\"` in `savefig`." },
      ],
    },
  ],

  exercises: [
    {
      id: "side_by_side",
      title: "side_by_side",
      level: "Easy",
      prompt: "Write `side_by_side(df, x, y)` creating a 1×2 figure: a scatter of `x` vs `y` on the left, a histogram of `x` on the right. Label the left axes (`x` and `y` column names) and set the right panel's x label to `x`. Return the `fig`.",
      hint: "`fig, axes = plt.subplots(1, 2)`; `axes[0].scatter(...)`; `axes[1].hist(...)`.",
      starter: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef side_by_side(df, x, y):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport pandas as pd\n\ndef side_by_side(df, x, y):\n    fig, axes = plt.subplots(1, 2, figsize=(10, 4))\n    axes[0].scatter(df[x], df[y], alpha=0.4)\n    axes[0].set_xlabel(x)\n    axes[0].set_ylabel(y)\n    axes[1].hist(df[x].dropna(), bins=20)\n    axes[1].set_xlabel(x)\n    return fig`,
      tests: [
        { call: "len(side_by_side(pd.DataFrame({'a': [1, 2, 3], 'b': [3, 1, 2]}), 'a', 'b').axes)", expected: "2" },
        { call: "(lambda f: (f.axes[0].get_xlabel(), f.axes[0].get_ylabel(), f.axes[1].get_xlabel()))(side_by_side(pd.DataFrame({'a': [1, 2], 'b': [3, 4]}), 'a', 'b'))", expected: "('a', 'b', 'a')" },
      ],
    },
    {
      id: "hist_grid",
      title: "hist_grid",
      level: "Medium",
      prompt: "Write `hist_grid(df, cols, ncols=2)` drawing one histogram per column in a grid with `ncols` columns and as many rows as needed, each titled with its column name. **Hide** unused panels (`ax.set_visible(False)`). Return the `fig`.",
      hint: "`nrows = math.ceil(len(cols) / ncols)`; `axes = np.atleast_1d(axes).ravel()`; loop, then hide `axes[len(cols):]`.",
      starter: `import math\nimport matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndef hist_grid(df, cols, ncols=2):\n    pass`,
      solution: `import math\nimport matplotlib.pyplot as plt\nimport numpy as np\nimport pandas as pd\n\ndef hist_grid(df, cols, ncols=2):\n    nrows = math.ceil(len(cols) / ncols)\n    fig, axes = plt.subplots(nrows, ncols, figsize=(5 * ncols, 3.5 * nrows))\n    axes = np.atleast_1d(axes).ravel()\n    for ax, col in zip(axes, cols):\n        ax.hist(df[col].dropna(), bins=20)\n        ax.set_title(col)\n    for ax in axes[len(cols):]:\n        ax.set_visible(False)\n    fig.tight_layout()\n    return fig`,
      tests: [
        { call: "[a.get_title() for a in hist_grid(pd.DataFrame({'a': [1, 2], 'b': [2, 3], 'c': [3, 4]}), ['a', 'b', 'c']).axes if a.get_visible()]", expected: "['a', 'b', 'c']" },
        { call: "len(hist_grid(pd.DataFrame({'a': [1, 2], 'b': [2, 3], 'c': [3, 4]}), ['a', 'b', 'c']).axes)", expected: "4", label: "2×2 grid for 3 columns" },
        { call: "len(hist_grid(pd.DataFrame({'a': [1, None, 3]}), ['a'], ncols=1).axes)", expected: "1", label: "a single panel works too" },
      ],
    },
    {
      id: "titled_figure",
      title: "titled_figure",
      level: "Medium",
      prompt: "Write `titled_figure(page_title, panel_titles)` creating a 1×N figure (N = number of panel titles), setting each panel's title and the figure's `suptitle`. Return the `fig`.",
      hint: "`fig.suptitle(page_title)`; read it back later with `fig._suptitle.get_text()`.",
      starter: `import matplotlib.pyplot as plt\nimport numpy as np\n\ndef titled_figure(page_title, panel_titles):\n    pass`,
      solution: `import matplotlib.pyplot as plt\nimport numpy as np\n\ndef titled_figure(page_title, panel_titles):\n    fig, axes = plt.subplots(1, len(panel_titles), figsize=(4 * len(panel_titles), 3))\n    for ax, title in zip(np.atleast_1d(axes), panel_titles):\n        ax.set_title(title)\n    fig.suptitle(page_title)\n    fig.tight_layout()\n    return fig`,
      tests: [
        { call: "titled_figure('Churn EDA', ['counts', 'tenure'])._suptitle.get_text()", expected: "'Churn EDA'" },
        { call: "[a.get_title() for a in titled_figure('P', ['x', 'y', 'z']).axes]", expected: "['x', 'y', 'z']" },
      ],
    },
    {
      id: "save_png",
      title: "save_png",
      level: "Interview",
      prompt: "Write `save_png(fig, dpi=150)` that saves the figure **as PNG bytes in memory** with `bbox_inches=\"tight\"` and returns the bytes. (In a project you'd pass a file path instead of a buffer.)",
      hint: "`buf = io.BytesIO()`; `fig.savefig(buf, format=\"png\", dpi=dpi, bbox_inches=\"tight\")`; `return buf.getvalue()`.",
      starter: `import io\nimport matplotlib.pyplot as plt\n\ndef save_png(fig, dpi=150):\n    pass`,
      solution: `import io\nimport matplotlib.pyplot as plt\n\ndef save_png(fig, dpi=150):\n    buf = io.BytesIO()\n    fig.savefig(buf, format="png", dpi=dpi, bbox_inches="tight")\n    return buf.getvalue()`,
      tests: [
        { call: "save_png(plt.subplots()[0])[:8]", expected: "b'\\x89PNG\\r\\n\\x1a\\n'", label: "returns PNG bytes" },
        { call: "len(save_png(plt.subplots()[0], dpi=200)) > len(save_png(plt.subplots()[0], dpi=50))", expected: "True", label: "higher dpi → bigger file" },
      ],
    },
  ],

  flashcards: [
    { q: "What does `plt.subplots(2, 2)` return?", a: "A Figure and a 2×2 NumPy array of Axes. `axes.ravel()` flattens it for looping." },
    { q: "Why set `figsize` on the figure, not each axes?", a: "It's the size of the whole canvas; all panels share it, so grids need bigger figures." },
    { q: "When is `sharey=True` a mistake?", a: "When the panels have different units or ranges (age vs rupees) — one panel gets squashed." },
    { q: "What does `bbox_inches=\"tight\"` change?", a: "The saved image's bounding box expands to include labels and legends outside the axes, so they aren't clipped." },
    { q: "Why `plt.close(fig)` in a script that writes 30 charts?", a: "Open figures stay in memory; closing them stops the process from growing." },
    { q: "`ax.set_title` vs `fig.suptitle`?", a: "`set_title` titles one panel; `suptitle` titles the whole figure." },
  ],

  cheatsheet: `import matplotlib.pyplot as plt, pandas as pd, io

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
cols = ["tenure_months", "monthly_fee", "age", "support_tickets"]
fig, axes = plt.subplots(2, 2, figsize=(10, 7))
for ax, col in zip(axes.ravel(), cols):
    ax.hist(df[col].dropna(), bins=20)
    ax.set(title=col, xlabel=col)
fig.suptitle("Numeric distributions")
fig.tight_layout()
buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=150, bbox_inches="tight")
print(len(buf.getvalue()), "bytes"); plt.close(fig)`,

  resources: [
    { group: "Official docs", label: "Arranging multiple axes", href: "https://matplotlib.org/stable/users/explain/axes/arranging_axes.html" },
    { group: "Official docs", label: "matplotlib.pyplot.savefig", href: "https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.savefig.html" },
    { group: "Official docs", label: "Legend guide", href: "https://matplotlib.org/stable/users/explain/axes/legend_guide.html" },
  ],
};

export default lesson;
