import { Lightbulb, ArrowsOutLineVertical, Drop, ListNumbers, Tag, Warning, Path } from "@phosphor-icons/react";

/**
 * Lesson: scikit-learn — SimpleImputer, StandardScaler, OneHotEncoder, ordering, get_dummies pitfall
 * Source: AMJ/classnotes/sklearn-preprocessing.md · checklist AMJ/docs/01-python-for-ml.md → "Scikit-learn API Pattern — P0"
 */
const LOAD = `import numpy as np\nimport pandas as pd\nfrom sklearn.model_selection import train_test_split\n\ndf = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")\ndf["city"] = df["city"].str.strip().str.title()\nX_train, X_test = train_test_split(df, test_size=0.2, random_state=42, stratify=df["churned"])\n`;

const lesson = {
  id: "sklearn-preprocessing",
  phaseId: "python-for-ml",
  title: "scikit-learn: Imputer, Scaler, One-Hot Encoder",
  subtitle: "Fill gaps, put numbers on one scale, turn categories into columns",
  minutes: 40,
  source: "AMJ/classnotes/sklearn-preprocessing.md",
  why: ["any real tabular dataset", "linear and distance-based models", "serving models that meet new categories", "preprocessing interview questions"],
  outcomes: [
    "Impute with the right strategy — and keep “missing” as a signal when it is one",
    "Scale numeric features and know which models need it",
    "One-hot encode with a fixed vocabulary and `handle_unknown=\"ignore\"`",
    "Order the steps correctly and avoid the `get_dummies` trap",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Why preprocessing exists",
      kicker: "Raw columns → clean numbers",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "Models need **numbers, without gaps, on sensible scales**. Real data has missing values, text categories, and features ranging from 0–1 to 0–1,000,000. Preprocessing turns raw columns into a clean numeric matrix — and how you do it often matters more than which model you pick." },
        { type: "table", head: ["Phase", "How you'll use it"], rows: [["1 · EDA project", "imputing and encoding before the first model"], ["5 · Classical ML", "every tabular model"], ["6 · Deep learning", "normalizing inputs; embeddings instead of one-hot for huge categoricals"], ["9 · MLOps", "the same fitted preprocessing must run in production"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Numbers: **impute** (median) → **scale** (standardize).", "Categories: **impute** (most frequent / constant) → **one-hot** (`handle_unknown=\"ignore\"`).", "Learn every statistic from **training data only**.", "Trees don't need scaling; linear, distance-based and neural models do."] },
        { type: "callout", tone: "info", title: "Tips & tricks", items: ["`SimpleImputer(add_indicator=True)` keeps “was missing” as a signal.", "High-cardinality categories: group rare levels (`OneHotEncoder(min_frequency=...)`), target-encode inside CV, or use embeddings.", "Log-transform skewed positive features (`np.log1p`) before scaling for linear models.", "`RobustScaler` when outliers dominate.", "For regression targets, transform `y` with `TransformedTargetRegressor`, not by hand."] },
        { type: "callout", tone: "interview", text: "“Do you need to scale features for a random forest?” → No — trees split on thresholds, which monotonic scaling doesn't change. Linear models, SVMs, k-NN and neural nets do need it." },
      ],
    },
    {
      id: "imputer",
      title: "SimpleImputer",
      kicker: "Fill missing values from train",
      icon: Drop,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.impute import SimpleImputer\n\ncols = ["age", "satisfaction"]\nprint("missing in train:", X_train[cols].isna().sum().to_dict())\nimp = SimpleImputer(strategy="median")\nX_train_f = imp.fit_transform(X_train[cols])\nX_test_f = imp.transform(X_test[cols])\nprint("learned fill values (statistics_):", imp.statistics_)\nprint("missing after:", int(np.isnan(X_test_f).sum()))` },
        { type: "table", head: ["strategy", "Fills with", "Typical use"], rows: [["`\"mean\"`", "column mean", "roughly symmetric numbers"], ["`\"median\"`", "column median", "numbers with outliers (safer default)"], ["`\"most_frequent\"`", "the mode", "categorical columns"], ["`\"constant\"`", "`fill_value`", "a deliberate token like `\"missing\"`"]] },
        { type: "callout", tone: "tip", text: "If missingness itself predicts the target (people who skip a field churn more), keep that signal: `SimpleImputer(strategy=\"median\", add_indicator=True)` appends a 0/1 “was missing” column." },
        { type: "callout", tone: "warn", text: "`df.fillna(df.median())` on the full frame before splitting is leakage — that median saw the test rows." },
      ],
    },
    {
      id: "scaler",
      title: "StandardScaler",
      kicker: "z = (x − mean_) / scale_",
      icon: ArrowsOutLineVertical,
      blocks: [
        { type: "code", code: `${LOAD}from sklearn.preprocessing import StandardScaler\n\ncols = ["tenure_months", "monthly_fee"]\nscaler = StandardScaler()\nZ_train = scaler.fit_transform(X_train[cols])\nZ_test = scaler.transform(X_test[cols])\nprint("mean_:", scaler.mean_.round(1), " scale_:", scaler.scale_.round(1))\nprint("train mean/std after:", Z_train.mean(0).round(2), Z_train.std(0).round(2))\nprint("test mean after:     ", Z_test.mean(0).round(2), "← close to, not exactly, 0")` },
        { type: "list", items: ["**Needs scaling:** logistic regression, SVM, k-NN, k-means, neural nets — large-range columns dominate the math.", "**Doesn't:** decision trees, random forests, gradient boosting — threshold splits ignore monotonic scaling.", "Impute first: `StandardScaler` rejects NaN.", "Cousins: `MinMaxScaler` (0–1, outliers pin the ends), `RobustScaler` (median and IQR)."] },
      ],
    },
    {
      id: "onehot",
      title: "OneHotEncoder",
      kicker: "One 0/1 column per category",
      icon: Tag,
      blocks: [
        { type: "code", code: `from sklearn.preprocessing import OneHotEncoder\nimport pandas as pd\n\ntrain = pd.DataFrame({"city": ["Pune", "Delhi", "Pune", "Mumbai"]})\nnew = pd.DataFrame({"city": ["Delhi", "Zurich"]})           # Zurich never seen in training\n\nenc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)\nenc.fit(train)\nprint(enc.get_feature_names_out())\nprint(enc.transform(new))` },
        { type: "table", head: ["Argument", "Why"], rows: [["`handle_unknown=\"ignore\"`", "an unseen category becomes all zeros instead of raising"], ["`sparse_output=False`", "dense array — easy to inspect for small problems"], ["`drop=\"if_binary\"`", "keep one column for two-level features"]] },
        {
          type: "predict",
          id: "unseen",
          prompt: "Encoder fitted on cities Delhi, Mumbai, Pune with `handle_unknown=\"ignore\"`. What row does `\"Zurich\"` get?",
          options: ["[1, 0, 0]", "[0, 0, 0]", "An error", "[0.33, 0.33, 0.33]"],
          answer: 1,
          explain: "**All zeros** — “none of the known cities”. A linear model then adds no city coefficient for that row. It doesn't crash, and it doesn't mean the model understands Zurich.",
        },
        { type: "callout", tone: "info", text: "Never one-hot an **id** (`customer_id`) — a column per customer that appears once. `OrdinalEncoder` (0, 1, 2…) only when order is real (low < medium < high); on cities it invents a fake order." },
      ],
    },
    {
      id: "dummies",
      title: "The get_dummies trap",
      kicker: "Train and test get different columns",
      icon: Warning,
      blocks: [
        {
          type: "compare",
          title: "Encoding train and test separately",
          bad: { label: "pd.get_dummies — columns depend on the rows passed", code: `import pandas as pd\n\ntrain = pd.DataFrame({"city": ["a", "b"]})\ntest = pd.DataFrame({"city": ["b", "c"]})\nprint(pd.get_dummies(train).columns.tolist())\nprint(pd.get_dummies(test).columns.tolist())   # different layout!` },
          good: { label: "OneHotEncoder fitted on train — fixed vocabulary", code: `import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\n\ntrain = pd.DataFrame({"city": ["a", "b"]})\ntest = pd.DataFrame({"city": ["b", "c"]})\nenc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(train)\nprint(enc.get_feature_names_out().tolist())\nprint(enc.transform(test))                     # same 2 columns; c → [0, 0]` },
        },
        { type: "callout", tone: "warn", text: "Fitting the encoder on train + test “so every column exists” puts test-only levels into the training design matrix — leakage." },
      ],
    },
    {
      id: "order",
      title: "Order of steps",
      kicker: "Impute → scale / encode → model",
      icon: ListNumbers,
      blocks: [
        { type: "list", items: ["**Numeric:** impute → scale → model.", "**Categorical:** impute (`most_frequent` or a constant) → one-hot → model.", "Don't scale one-hot columns as a habit — they're already 0/1.", "Doing both branches at once is `ColumnTransformer` (two lessons ahead)."] },
        { type: "p", text: "Single-column walk-through — train ages `[20, 30, NaN, 40]`, median strategy:" },
        { type: "code", code: `import numpy as np\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\n\ntrain = np.array([[20.0], [30.0], [np.nan], [40.0]])\ntest = np.array([[np.nan], [50.0]])\nimp = SimpleImputer(strategy="median").fit(train)\nscaler = StandardScaler().fit(imp.transform(train))\nprint("median learned:", imp.statistics_)\nprint("filled train:  ", imp.transform(train).ravel())\nprint("test scaled:   ", scaler.transform(imp.transform(test)).ravel().round(2), "← 50 may sit far from 0")` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Interview favourites",
      icon: Path,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Scaling before imputing (NaN error).", "`fit_transform` on the test frame.", "One-hot of an id column.", "No `handle_unknown` → a crash on the first new category in production.", "Filling categoricals with the mode when “missing” was the signal.", "Fitting the encoder on train + test."] },
        { type: "callout", tone: "interview", text: "“Which of these does a random forest need?” → An imputer (sklearn trees historically reject NaN) and an encoder for strings; **not** a scaler. Logistic regression needs all three." },
      ],
    },
  ],

  exercises: [
    {
      id: "median_fill",
      title: "median_fill",
      level: "Easy",
      prompt: "Write `median_fill(train, test)` (2-D arrays/lists) that fits a median `SimpleImputer` on `train` and returns the **imputed test** as a nested list.",
      hint: "`SimpleImputer(strategy=\"median\").fit(train).transform(test).tolist()`",
      starter: `import numpy as np\nfrom sklearn.impute import SimpleImputer\n\ndef median_fill(train, test):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.impute import SimpleImputer\n\ndef median_fill(train, test):\n    return SimpleImputer(strategy="median").fit(train).transform(test).tolist()`,
      tests: [
        { call: "median_fill([[20.0], [30.0], [np.nan], [40.0]], [[np.nan], [50.0]])", expected: "[[30.0], [50.0]]" },
        { call: "median_fill([[1.0, 10.0], [3.0, np.nan], [100.0, 30.0]], [[np.nan, np.nan]])", expected: "[[3.0, 20.0]]", label: "median per column, robust to the 100" },
      ],
    },
    {
      id: "with_indicator",
      title: "with_indicator",
      level: "Easy",
      prompt: "Write `with_indicator(col)` for a 1-D list with NaNs: median-impute it **with a missing indicator** and return the result as a nested list `[[value, flag], …]`.",
      hint: "`SimpleImputer(strategy=\"median\", add_indicator=True).fit_transform(np.array(col).reshape(-1, 1))`",
      starter: `import numpy as np\nfrom sklearn.impute import SimpleImputer\n\ndef with_indicator(col):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.impute import SimpleImputer\n\ndef with_indicator(col):\n    X = np.array(col, dtype=float).reshape(-1, 1)\n    return SimpleImputer(strategy="median", add_indicator=True).fit_transform(X).tolist()`,
      tests: [
        { call: "with_indicator([1.0, np.nan, 3.0])", expected: "[[1.0, 0.0], [2.0, 1.0], [3.0, 0.0]]" },
      ],
    },
    {
      id: "encode_fixed",
      title: "encode_fixed",
      level: "Medium",
      prompt: "Write `encode_fixed(train_values, new_values)` that fits a `OneHotEncoder(handle_unknown=\"ignore\", sparse_output=False)` on the training categories and returns `(feature_names, encoded_new)` as two lists (names as strings, rows as lists of floats).",
      hint: "Reshape to a column: `pd.DataFrame({\"cat\": values})`; names via `get_feature_names_out()`.",
      starter: `import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\n\ndef encode_fixed(train_values, new_values):\n    pass`,
      solution: `import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\n\ndef encode_fixed(train_values, new_values):\n    enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)\n    enc.fit(pd.DataFrame({"cat": train_values}))\n    names = [str(n) for n in enc.get_feature_names_out()]\n    return names, enc.transform(pd.DataFrame({"cat": new_values})).tolist()`,
      tests: [
        { call: "encode_fixed(['a', 'b', 'a'], ['b', 'c'])", expected: "(['cat_a', 'cat_b'], [[0.0, 1.0], [0.0, 0.0]])", label: "unseen 'c' → all zeros" },
      ],
    },
    {
      id: "scale_numeric",
      title: "scale_numeric",
      level: "Medium",
      prompt: "Write `scale_numeric(train, test)` (2-D arrays with NaNs): median-impute, then standard-scale — **both fitted on train** — and return the transformed test rounded to 2 decimals as a nested list.",
      hint: "Fit the imputer on train, transform train, fit the scaler on the imputed train; apply both to test.",
      starter: `import numpy as np\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\n\ndef scale_numeric(train, test):\n    pass`,
      solution: `import numpy as np\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\n\ndef scale_numeric(train, test):\n    imp = SimpleImputer(strategy="median").fit(train)\n    scaler = StandardScaler().fit(imp.transform(train))\n    return np.round(scaler.transform(imp.transform(test)), 2).tolist()`,
      tests: [
        { call: "scale_numeric([[0.0], [2.0], [np.nan]], [[np.nan], [4.0]])", expected: "[[0.0], [3.67]]", label: "train filled with median 1 → [0, 2, 1]: mean 1, std 0.816; 4 → (4 − 1) / 0.816" },
      ],
    },
    {
      id: "needs_scaling",
      title: "needs_scaling",
      level: "Interview",
      prompt: "Write `needs_scaling(model_names)` returning the sorted subset of names whose models are sensitive to feature scale. Treat these as scale-sensitive: `\"logistic_regression\"`, `\"svm\"`, `\"knn\"`, `\"kmeans\"`, `\"neural_net\"`; trees and boosting are not.",
      hint: "Keep a set of scale-sensitive names and intersect.",
      starter: `def needs_scaling(model_names):\n    pass`,
      solution: `SCALE_SENSITIVE = {"logistic_regression", "svm", "knn", "kmeans", "neural_net"}\n\ndef needs_scaling(model_names):\n    return sorted(set(model_names) & SCALE_SENSITIVE)`,
      tests: [
        { call: "needs_scaling(['random_forest', 'knn', 'xgboost', 'logistic_regression'])", expected: "['knn', 'logistic_regression']" },
        { call: "needs_scaling(['decision_tree', 'gradient_boosting'])", expected: "[]" },
      ],
    },
  ],

  flashcards: [
    { q: "Why median instead of mean for income?", a: "A few huge values pull the mean; the median barely moves, so it's a safer fill for skewed columns." },
    { q: "What does StandardScaler store on fit?", a: "mean_ and scale_ (the standard deviation) per column, from training data." },
    { q: "Why is a test-set mean of exactly 0 after scaling a smell?", a: "It suggests the scaler was refit on test. Correctly scaled test data is only close to 0." },
    { q: "What does handle_unknown=\"ignore\" return for a new category?", a: "A row of zeros for that feature's one-hot columns — “none of the known levels”." },
    { q: "Why is get_dummies risky across a train/test split?", a: "It builds columns from whatever rows you pass, so train and test can end up with different columns. A fitted OneHotEncoder keeps a fixed vocabulary." },
    { q: "Which preprocessors does a random forest need?", a: "Imputation and encoding of strings; scaling isn't needed because tree splits are scale-invariant." },
  ],

  cheatsheet: `import numpy as np, pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.model_selection import train_test_split

df = pd.read_csv("data/customers.csv").drop_duplicates("customer_id")
df["city"] = df["city"].str.strip().str.title()
tr, te = train_test_split(df, test_size=0.2, random_state=42, stratify=df["churned"])
num = ["age", "tenure_months", "monthly_fee"]
imp = SimpleImputer(strategy="median").fit(tr[num]); sc = StandardScaler().fit(imp.transform(tr[num]))
enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(tr[["plan", "city"]])
X_te = np.hstack([sc.transform(imp.transform(te[num])), enc.transform(te[["plan", "city"]])])
print(X_te.shape, enc.get_feature_names_out()[:4])`,

  resources: [
    { group: "Official docs", label: "SimpleImputer", href: "https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html" },
    { group: "Official docs", label: "StandardScaler", href: "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html" },
    { group: "Official docs", label: "OneHotEncoder", href: "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html" },
  ],
};

export default lesson;
