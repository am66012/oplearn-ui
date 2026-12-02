import { Lightbulb, FloppyDisk, FlowArrow, Link as LinkIcon, ShieldCheck, Sliders, Warning } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — Pipeline: chaining steps, why it beats manual steps (CV leakage), named_steps, step__param,
 * saving with joblib, pipelines inside pipelines
 * Source: AMJ/classnotes/sklearn-pipeline.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import pandas as pd\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\nX = df[["tenure_months", "monthly_fee", "support_tickets", "age", "satisfaction"]]   # age and satisfaction have gaps\ny = df["churned"]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\n`;
const IMPORTS = `from sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n`;

const lesson = {
  id: "sklearn-pipeline",
  phaseId: "python-for-ml",
  title: "scikit-learn: Pipeline",
  subtitle: "Chain preprocessing and a model into one estimator",
  minutes: 35,
  source: "AMJ/classnotes/sklearn-pipeline.md",
  why: ["leak-free cross-validation", "one object to save and serve", "hyperparameter search", "“why use a Pipeline?” — a classic question"],
  outcomes: [
    "Explain what `pipe.fit` and `pipe.predict` do step by step",
    "Show why a pipeline prevents leakage inside cross-validation",
    "Inspect steps with `named_steps` and tune with `step__param`",
    "Save and load one fitted object for serving",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why pipelines matter",
      kicker: "From notebook to shippable model",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A **Pipeline** chains preprocessing steps and a model into one object that behaves like a single model. It's the difference between a notebook that happens to work and a model you can cross-validate honestly, tune and ship — the exact same transformations run in training, evaluation and production." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["5 · Classical ML", "every serious model; `GridSearchCV` over pipeline parameters"], ["Project 1", "the tabular-ML deliverable"], ["9 · MLOps", "`joblib.dump` the pipeline and load it in a FastAPI service"], ["Interviews", "leakage and reproducibility questions"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Steps are `(name, object)` pairs: every step but the last transforms; the last predicts.", "`fit` runs `fit_transform` through the steps; `predict` only transforms.", "Tune with `step__param` names.", "Save and serve the **whole** pipeline, never the pieces."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`make_pipeline(...)` names the steps for you.", "Slice a pipeline: `pipe[:-1]` is the preprocessing part, `pipe[-1]` the model.", "`set_config(display=\"diagram\")` draws the pipeline in notebooks.", "Put feature selection and resampling (imbalanced-learn's Pipeline for SMOTE) inside the pipeline so they're CV-safe.", "Version the saved pipeline with the training code and a data snapshot."] },
        { type: "callout", tone: "interview", text: "“How do you make sure production preprocessing matches training?” → Ship one fitted Pipeline (preprocessing + model) as a single artifact; the service only calls `predict`." },
      ],
    },
    {
      id: "estimator",
      title: "A pipeline is an estimator",
      kicker: "Transformers, then a model",
      icon: FlowArrow,
      blocks: [
        { type: "code", code: `${LOAD}${IMPORTS}\npipe = Pipeline(steps=[\n    ("imputer", SimpleImputer(strategy="median")),\n    ("scaler", StandardScaler()),\n    ("clf", LogisticRegression(max_iter=1000)),\n])\npipe.fit(X_train, y_train)\nprint("test accuracy:", round(pipe.score(X_test, y_test), 3))\nprint(pipe)` },
        { type: "table", head: ["`pipe.fit(X_train, y_train)`", "`pipe.predict(X_test)`"], rows: [["`imputer.fit_transform(X_train)`", "`imputer.transform(X_test)`"], ["`scaler.fit_transform(…)`", "`scaler.transform(…)`"], ["`clf.fit(…, y_train)`", "`clf.predict(…)`"]] },
        { type: "p", text: "Every step but the last must implement `fit` + `transform`; the last is the model (`fit` + `predict`). Only the final estimator receives `y` — imputers and scalers ignore it, which is what you want." },
      ],
    },
    {
      id: "why",
      title: "Why it beats manual steps",
      kicker: "Leakage inside cross-validation",
      icon: ShieldCheck,
      blocks: [
        {
          type: "compare",
          title: "Cross-validating with preprocessing",
          bad: { label: "Manual — the scaler saw every fold's validation rows", code: `${LOAD}${IMPORTS}from sklearn.model_selection import cross_val_score\n\nX_f = SimpleImputer(strategy="median").fit_transform(X_train)\nX_s = StandardScaler().fit_transform(X_f)              # fitted on ALL training rows\nscores = cross_val_score(LogisticRegression(max_iter=1000), X_s, y_train, cv=5)\nprint("leaky CV:", scores.mean().round(3))` },
          good: { label: "Pipeline — refit on each fold's training rows", code: `${LOAD}${IMPORTS}from sklearn.model_selection import cross_val_score\n\npipe = Pipeline([("imputer", SimpleImputer(strategy="median")),\n                 ("scaler", StandardScaler()),\n                 ("clf", LogisticRegression(max_iter=1000))])\nscores = cross_val_score(pipe, X_train, y_train, cv=5)\nprint("honest CV:", scores.mean().round(3))` },
          note: "On this small, clean dataset the numbers are close — the point is the guarantee. With target encoding or feature selection the leaky version can look much better than reality.",
        },
        { type: "list", items: ["**Train and serve share one object** — dump the pipeline, not a scaler and a model you might mix up.", "**Hyperparameter search** (`GridSearchCV`) tunes `clf__C` with preprocessing always applied the same way.", "**Step names document the recipe.**"] },
        { type: "callout", tone: "interview", text: "“Why use a Pipeline instead of manual preprocessing?” → It refits preprocessing inside every CV fold (no leakage), guarantees the same transformations at training and serving, works with grid search, and is one artifact to save." },
      ],
    },
    {
      id: "named",
      title: "named_steps and step__param",
      kicker: "Inspect and tune",
      icon: Sliders,
      blocks: [
        { type: "code", code: `${LOAD}${IMPORTS}\npipe = Pipeline([("imputer", SimpleImputer(strategy="median")),\n                 ("scaler", StandardScaler()),\n                 ("clf", LogisticRegression(max_iter=1000))]).fit(X_train, y_train)\nprint("medians learned:", pipe.named_steps["imputer"].statistics_.round(1))\nprint("coefficients:   ", pipe.named_steps["clf"].coef_.round(2))\nprint("clf__C =", pipe.get_params()["clf__C"])\npipe.set_params(clf__C=0.1)                    # step name + __ + parameter\nprint("after set_params:", pipe.get_params()["clf__C"])` },
        { type: "code", code: `${LOAD}${IMPORTS}from sklearn.model_selection import GridSearchCV\n\npipe = Pipeline([("imputer", SimpleImputer()), ("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=1000))])\ngrid = GridSearchCV(pipe, {"imputer__strategy": ["mean", "median"], "clf__C": [0.1, 1, 10]}, cv=5, scoring="f1")\ngrid.fit(X_train, y_train)\nprint("best:", grid.best_params_, " CV F1:", round(grid.best_score_, 3))` },
        {
          type: "predict",
          id: "param-name",
          prompt: "Your pipeline's steps are named `\"prep\"` and `\"model\"`. How do you set the model's `C` to 0.5?",
          options: ["pipe.set_params(C=0.5)", "pipe.set_params(model__C=0.5)", "pipe.set_params(model_C=0.5)", "pipe.model.C = 0.5"],
          answer: 1,
          explain: "**step name + double underscore + parameter**: `model__C`. A typo in the step name fails when you set params, not when you predict.",
        },
      ],
    },
    {
      id: "save",
      title: "Saving the fitted pipeline",
      kicker: "One artifact for serving",
      icon: FloppyDisk,
      blocks: [
        { type: "code", code: `${LOAD}${IMPORTS}import io, joblib\n\npipe = Pipeline([("imputer", SimpleImputer(strategy="median")),\n                 ("scaler", StandardScaler()),\n                 ("clf", LogisticRegression(max_iter=1000))]).fit(X_train, y_train)\n\nbuf = io.BytesIO()                       # in a project: "models/churn_pipeline.joblib"\njoblib.dump(pipe, buf); buf.seek(0)\nloaded = joblib.load(buf)\nnew_row = pd.DataFrame([{"tenure_months": 2, "monthly_fee": 1999, "support_tickets": 6, "age": None, "satisfaction": None}])\nprint("churn probability:", loaded.predict_proba(new_row)[0, 1].round(3))   # imputed + scaled with TRAINING stats` },
        { type: "callout", tone: "warn", text: "Never call `fit` on a production request: it would replace the stored medians and means with those of one row." },
      ],
    },
    {
      id: "nesting",
      title: "Pipelines in pipelines",
      kicker: "The tabular-project shape",
      icon: LinkIcon,
      blocks: [
        { type: "p", text: "A plain imputer → scaler → model pipeline expects all-numeric columns. Real tables have strings, so the first step becomes a `ColumnTransformer` (next lesson) — itself built from small pipelines:" },
        { type: "code", code: `pipe = Pipeline([\n    ("preprocessor", column_transformer),       # numeric branch + categorical branch\n    ("classifier", LogisticRegression(max_iter=1000)),\n])\n# the preprocessed matrix, if you need it:\nXt = pipe.named_steps["preprocessor"].transform(X_train)` },
        { type: "callout", tone: "warn", title: "Also watch out for", items: ["Putting the model in the middle — `predict` would call `predict` on a scaler.", "Fitting on all labeled data and quoting accuracy on the same rows.", "Pre-fitting a preprocessor outside the pipeline and transforming with it — you bypass the protection.", "Different column order at predict time when passing NumPy arrays."] },
      ],
    },
  ],

  exercises: [
    {
      id: "make_pipe",
      title: "make_pipe",
      level: "Easy",
      prompt: "Write `make_pipe()` returning an **unfitted** `Pipeline` with steps named `\"imputer\"` (median `SimpleImputer`), `\"scaler\"` (`StandardScaler`) and `\"clf\"` (`LogisticRegression(max_iter=1000)`).",
      hint: "`Pipeline([(\"imputer\", ...), (\"scaler\", ...), (\"clf\", ...)])`",
      starter: `${IMPORTS}\ndef make_pipe():\n    pass`,
      solution: `${IMPORTS}\ndef make_pipe():\n    return Pipeline([\n        ("imputer", SimpleImputer(strategy="median")),\n        ("scaler", StandardScaler()),\n        ("clf", LogisticRegression(max_iter=1000)),\n    ])`,
      tests: [
        { call: "[name for name, _ in make_pipe().steps]", expected: "['imputer', 'scaler', 'clf']" },
        { call: "make_pipe().named_steps['imputer'].strategy", expected: "'median'" },
        { call: "make_pipe().fit([[1.0], [None], [3.0], [4.0]], [0, 0, 1, 1]).predict([[10.0]]).tolist()", expected: "[1]", label: "handles NaN end to end" },
      ],
    },
    {
      id: "learned_median",
      title: "learned_median",
      level: "Easy",
      prompt: "Write `learned_median(pipe)` returning the fitted imputer's fill values (`statistics_`) as a list of floats. The imputer step is named `\"imputer\"`.",
      hint: "`pipe.named_steps[\"imputer\"].statistics_.tolist()`",
      starter: `${IMPORTS}\ndef learned_median(pipe):\n    pass`,
      solution: `${IMPORTS}\ndef learned_median(pipe):\n    return [float(v) for v in pipe.named_steps["imputer"].statistics_]`,
      tests: [
        { call: "learned_median(Pipeline([('imputer', SimpleImputer(strategy='median')), ('clf', LogisticRegression())]).fit([[1.0, 5.0], [3.0, None], [100.0, 7.0]], [0, 1, 1]))", expected: "[3.0, 6.0]" },
      ],
    },
    {
      id: "set_c",
      title: "with_c",
      level: "Medium",
      prompt: "Write `with_c(pipe, c)` that sets the `C` of the step named `\"clf\"` using `set_params` and returns the pipeline.",
      hint: "`return pipe.set_params(clf__C=c)`",
      starter: `${IMPORTS}\ndef with_c(pipe, c):\n    pass`,
      solution: `${IMPORTS}\ndef with_c(pipe, c):\n    return pipe.set_params(clf__C=c)`,
      tests: [
        { call: "with_c(Pipeline([('scaler', StandardScaler()), ('clf', LogisticRegression())]), 0.25).get_params()['clf__C']", expected: "0.25" },
      ],
    },
    {
      id: "honest_cv",
      title: "honest_cv",
      level: "Medium",
      prompt: "Write `honest_cv(X, y)` returning the mean 3-fold CV accuracy (rounded to 3 decimals) of a pipeline of median imputer → scaler → `LogisticRegression(max_iter=1000)`, so preprocessing is refit inside each fold. Use `StratifiedKFold(3, shuffle=True, random_state=0)`.",
      hint: "Build the pipeline, then `cross_val_score(pipe, X, y, cv=cv).mean()`.",
      starter: `${IMPORTS}from sklearn.model_selection import StratifiedKFold, cross_val_score\n\ndef honest_cv(X, y):\n    pass`,
      solution: `${IMPORTS}from sklearn.model_selection import StratifiedKFold, cross_val_score\n\ndef honest_cv(X, y):\n    pipe = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=1000))])\n    cv = StratifiedKFold(3, shuffle=True, random_state=0)\n    return round(float(cross_val_score(pipe, X, y, cv=cv).mean()), 3)`,
      tests: [
        { call: "honest_cv([[i] for i in range(15)] + [[i] for i in range(30, 45)], [0] * 15 + [1] * 15)", expected: "1.0" },
        { call: "honest_cv([[float(i)] if i % 7 else [None] for i in range(1, 31)], [int(i >= 16) for i in range(1, 31)]) > 0.8", expected: "True", label: "works with missing values" },
      ],
    },
    {
      id: "serve",
      title: "serve",
      level: "Interview",
      prompt: "Write `serve(blob, rows)`: `blob` is a fitted pipeline saved with `joblib.dump` into bytes. Load it and return `predict` for `rows` as a list. Don't refit.",
      hint: "`model = joblib.load(io.BytesIO(blob))`; `model.predict(rows).tolist()`.",
      starter: `import io, joblib\n${IMPORTS}\ndef serve(blob, rows):\n    pass`,
      solution: `import io, joblib\n${IMPORTS}\ndef serve(blob, rows):\n    model = joblib.load(io.BytesIO(blob))\n    return model.predict(rows).tolist()`,
      tests: [
        { call: "(lambda p: (lambda b: (joblib.dump(p, b), serve(b.getvalue(), [[-5.0], [5.0]]))[1])(io.BytesIO()))(Pipeline([('scaler', StandardScaler()), ('clf', LogisticRegression())]).fit([[-2.0], [-1.0], [1.0], [2.0]], [0, 0, 1, 1]))", expected: "[0, 1]" },
      ],
    },
  ],

  flashcards: [
    { q: "Why use a Pipeline instead of manual preprocessing steps?", a: "Preprocessing is refit inside each CV fold (no leakage), training and serving use identical transformations, grid search can tune any step, and you save one artifact." },
    { q: "What does pipe.fit do?", a: "fit_transform on each transformer in order, then fit on the final estimator with y." },
    { q: "What does pipe.predict do?", a: "transform through every transformer with their learned state, then predict on the final estimator — no refitting." },
    { q: "How do you set a parameter of a step?", a: "step name + double underscore + parameter, e.g. pipe.set_params(clf__C=0.1)." },
    { q: "During predict, a test NaN appears. What fills it?", a: "The median the imputer learned from the training data during fit." },
    { q: "What did a teammate lose by scaling outside the pipeline?", a: "The guarantee that serving applies the same fitted scaler — and leak-free cross-validation." },
  ],

  cheatsheet: `import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
X, y = df[["tenure_months", "monthly_fee", "support_tickets", "age", "satisfaction"]], df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
pipe = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler()),
                 ("clf", LogisticRegression(max_iter=1000))])
print("CV:", cross_val_score(pipe, X_train, y_train, cv=5).mean().round(3))
print("test:", round(pipe.fit(X_train, y_train).score(X_test, y_test), 3), pipe.get_params()["clf__C"])`,

  resources: [
    { group: "Official docs", label: "Pipelines and composite estimators", href: "https://scikit-learn.org/stable/modules/compose.html" },
    { group: "Official docs", label: "sklearn.pipeline.Pipeline", href: "https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html" },
    { group: "Official docs", label: "Model persistence", href: "https://scikit-learn.org/stable/model_persistence.html" },
  ],
};

export default lesson;
