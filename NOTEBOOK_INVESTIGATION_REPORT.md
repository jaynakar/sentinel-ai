# Original Notebook Investigation — `Hybrid_Fraud_Detection_Final.ipynb`

**Date:** 2026-12-26
**Branch:** `arena/e23377de-sentinel-ai`
**Investigation target:** the user's original Google Colab notebook
`Hybrid_Fraud_Detection_Final.ipynb`
(https://colab.research.google.com/drive/1FWOua4frtb9-gd2S1MltLHhYPWkPBmDr)
and the on-disk original notebook `notebooks/Hybrid_Fraud_Detection.ipynb`.

---

## 1. Access to the shared Colab notebook — **NOT accessible**

**What I tried:**
- `curl` to `colab.research.google.com`, `drive.google.com`, and
  `www.googleapis.com` → all **blocked** by the sandbox network allowlist
  (`SSL_ERROR_SYSCALL`, HTTP 000).
- `fetch_page` on the Colab URL → redirected to a **Google sign-in page**
  (the notebook content requires authentication; the `?usp=sharing` link does
  not permit anonymous raw access).
- `fetch_page` on the Drive export endpoints
  (`drive.google.com/uc?export=download&id=...` and the Drive API v3
  `.../export?mimeType=application/vnd.ipynb`) → **failed** (the file is not
  anonymously exportable).

**Precisely what I need to proceed with the *Final* notebook:**
- Download the notebook as `.ipynb` and place it in the workspace, e.g.
  `notebooks/Hybrid_Fraud_Detection_Final.ipynb`. In Colab: **File → Download
  → .ipynb**, then provide the file. **This is the only format I need.**

Because the *Final* notebook is inaccessible, the investigation below was
carried out against the **on-disk original notebook**
`notebooks/Hybrid_Fraud_Detection.ipynb` (121 cells), the code snippet you
provided, and the on-disk artifacts. **The *Final* notebook is required to
confirm the exact preprocessing of the integrated tuned Autoencoder (see §5
and §7).**

---

## 2. Complete original workflow (traced from `Hybrid_Fraud_Detection.ipynb`)

The notebook contains **two parallel workflows**. This distinction is central
to the scaler question.

### Workflow A — earlier "augmented" experiments (cells 0–30, 45–56)
1. **Load** (cells 1–4): `!kaggle datasets download -d mlg-ulb/creditcardfraud`
   → `creditcard.csv` (284,807 × 31: `Time, V1..V28, Amount, Class`).
2. **Preprocess** (cell 5): `scaler = StandardScaler()`;
   `df['scaled_amount'] = scaler.fit_transform(Amount)` and
   `df['scaled_time'] = scaler.fit_transform(Time)` — **individual** 1-feature
   scaling of `Amount` and `Time` over the **full** dataset. `V1..V28` left
   **raw**. Drop `Time`/`Amount`; reorder → `[scaled_amount, scaled_time,
   V1..V28, Class]`.
3. **Split** (cell 6): `X = df.drop('Class')`;
   `train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)` →
   `X_train (227845, 30)`, `X_test (56962, 30)`.
4. **`scaler_all`** (cell 12): `scaler_all = StandardScaler();
   scaler_all.fit(X_train)` → `scaler_all.joblib`. `X_train_scaled =
   scaler_all.transform(X_train)`.
5. **Autoencoder** (cell 18): trained on `X_train_scaled` (legit only),
   architecture **128-64-32-64-128** (encoding_dim 32), ReLU, linear output.
6. **Hybrid augmentation** (cell 24): reconstruction error (MSE) appended;
   `scaler_recon` scales the recon_error → 31-feature `X_train_aug`.
7. **Models** (cells 25–26): RF + XGBoost on the augmented matrix.

### Workflow B — **final tuned** models (cells 47–86) — the integrated artifacts
1. **Load** the workflow-A Autoencoder (`autoencoder_model.keras`).
2. **Re-train a tuned Autoencoder** (cell 79):
   `autoencoder.fit(X_train_legit, X_train_legit, epochs=50, batch_size=256,
   shuffle=True, validation_data=(X_test_legit, X_test_legit))` where
   `X_train_legit = X_train[y_train==0]` and **`X_train` is the cell-5/cell-6
   matrix `[scaled_amount, scaled_time, V1..V28]`** (NOT `scaler_all`-scaled).
3. **Reconstruction error** (cells 80–81): MSE per row on `X_train`/`X_test`;
   appended **unscaled**: `X_train_hybrid = hstack([X_train, recon_error])`
   → 31 features `[scaled_amount, scaled_time, V1..V28, recon_error]`.
4. **Train final models** (cells 83–84):
   - RF (cell 83): `n_estimators=200, max_depth=8, random_state=42`.
   - XGBoost (cell 84): `n_estimators=300, max_depth=6, learning_rate=0.05,
     subsample=0.8, colsample_bytree=0.8, eval_metric=auc, random_state=42`.
5. **Save** (cell 86): `autoencoder_tuned_model.h5`, `rf_hybrid_final.joblib`,
   `xgb_hybrid_final.json`, `scaler_hybrid_final.joblib` (the last is the
   corrupted `scaler` variable, not a clean scaler).

**Threshold selection & final evaluation (cells 101–109):** load pre-built
`X_test_hybrid.csv` (31 features) + `y_test.csv`; `predict_proba` directly on
the pre-built matrix; sweep `linspace(0.01, 0.99, 99)`; strategy = max recall
with precision ≥ 0.80 (fallback max-F1); best = `XGB_Hybrid_Final` @ **0.15** →
**Cell 108**: precision 0.8077, recall 0.8571, F1 0.8317, ROC-AUC 0.9704,
PR-AUC 0.8710, confusion `[[56844,20],[14,84]]`.

---

## 3. Exact procedure that generated X_train / X_test

| Step | Operation | Parameters |
|---|---|---|
| Load | `pd.read_csv('creditcard.csv')` | 284,807 × 31 |
| Scale Amount | `StandardScaler().fit_transform(Amount)` | over **all 284,807** rows |
| Scale Time | `StandardScaler().fit_transform(Time)` | over **all 284,807** rows |
| Reorder | drop `Time`,`Amount`; insert `scaled_amount`,`scaled_time` at front | `[scaled_amount, scaled_time, V1..V28, Class]` |
| Split | `train_test_split(X, y, ...)` | `test_size=0.2`, **`stratify=y`**, **`random_state=42`** |
| Result | `X_train (227845, 30)`, `X_test (56962, 30)` | feature order `[scaled_amount, scaled_time, V1..V28]` |

- **Feature ordering:** `[scaled_amount, scaled_time, V1..V28]` =
  `[Amount, Time, V1..V28]` (this matches the `RESEARCH_FEATURE_ORDER` already
  integrated into Sentinel AI).
- **Preprocessing before the scaler:** the cell-5 individual Amount/Time
  scaling (over the full dataset). `V1..V28` are **not** scaled.
- **Random seed / split:** `random_state=42`, `test_size=0.2`, `stratify=y`.
- The split is **deterministic** given the exact `creditcard.csv` row order.

---

## 4. Can `scaler_all.joblib` be reconstructed exactly?

**The procedure is fully specified and deterministic — but it requires the
original `creditcard.csv`.**

`scaler_all` is `StandardScaler().fit(X_train)` where `X_train` is the 30-feature
matrix from §3. Its `mean_`/`scale_` are computed over the **227,845 training
rows** (not all 284,807). To regenerate it bit-for-bit you need:
1. The exact `creditcard.csv` (row order matters for the `random_state=42`
   stratified split).
2. Repeat §3 to obtain the exact `X_train`.
3. `StandardScaler().fit(X_train)` → `scaler_all.joblib`.

**Without `creditcard.csv`, `scaler_all.joblib` cannot be reconstructed.**

**However — and this is the key finding — `scaler_all.joblib` is NOT the scaler
used by the final tuned models.** It belongs to **Workflow A** (cell 12). The
final tuned models (Workflow B, cell 86) were trained on the **cell-5
preprocessing** and do **not** use `scaler_all` at all. So even a perfect
reconstruction of `scaler_all.joblib` would **not** enable reproduction of the
Cell 108 results. The premise that `scaler_all.joblib` is "the missing scaler"
for the final model is **incorrect**.

---

## 5. Comparison of notebook artifacts vs. integrated artifacts

| Artifact | Notebook (Workflow B, cells 79–84) | Integrated into Sentinel AI | Match? |
|---|---|---|---|
| Random Forest | cell 83: `n_estimators=200, max_depth=8, min_samples_split=2, no class_weight, random_state=42` | `n_estimators=200, max_depth=8, min_samples_split=2, class_weight=None, random_state=42` | **MATCH** |
| XGBoost | cell 84: `n_estimators=300, binary:logistic, 31 features` | 300 trees, `binary:logistic`, `num_feature=31`, `scale_pos_weight=1` | **MATCH** |
| Autoencoder | cell 79: reuses Workflow-A arch **128-64-32-64-128**, ReLU, linear output | **30→20→Drop(0.3)→10→8→10(leaky_relu)→Drop(0.2)→20→30(sigmoid)** | **NO MATCH** |

**The integrated RF and XGBoost match the notebook's final-tuned models
(Workflow B). The integrated Autoencoder does NOT match** — its architecture
(30→20→Drop→10→8→10→Drop→20→30, leaky_relu, sigmoid output) is a **different,
later-tuned Autoencoder**. This confirms your warning: not every model in the
notebook is the same as the final tuned model in the application.

**Implication:** the integrated Autoencoder (and its exact preprocessing) almost
certainly come from the **`Hybrid_Fraud_Detection_Final.ipynb`** notebook, which
I cannot access. The integrated RF/XGBoost are consistent with Workflow B's
cell-5 preprocessing, which is the best available evidence for the integrated
models' preprocessing — but the Autoencoder's exact preprocessing **cannot be
confirmed without the *Final* notebook**.

---

## 6. Regenerate the scaler & validate mean_/scale_/var_

**Not possible at this time.** Regeneration requires the original
`creditcard.csv` (§4). There are **no saved `scaler_all` statistics** in the
repository to validate against — the only saved scaler
(`scaler_hybrid_final.joblib`) is the corrupted 31-feature scaler from cell 51,
a different object. Validation targets that would become available once
`creditcard.csv` is supplied:
- `scaler_all.mean_` / `scale_` / `var_` recomputed from the exact `X_train`
  (30 features, `[scaled_amount, scaled_time, V1..V28]`).
- The cell-5 full-dataset `Amount`/`Time` mean & std (for the final-tuned
  preprocessing).

No values were fabricated or hardcoded.

---

## 7. Do the integrated AE + XGBoost correspond to the same preprocessing & feature order?

**Feature order: YES.** Both the notebook's final-tuned pipeline and the
integrated model use `[Amount, Time, V1..V28, Reconstruction_error]` (31
features). The integrated `RESEARCH_FEATURE_ORDER = [Amount, Time, V1..V28]`
matches the notebook's cell-5/cell-24 ordering. (This was the fix applied in the
previous verification step.)

**Preprocessing: PARTIALLY / NOT CONFIRMED.**
- The integrated **RF and XGBoost** are consistent with **Workflow B's cell-5
  preprocessing** (individual Amount/Time StandardScaler over the full dataset;
  V1..V28 raw; recon_error unscaled). They do **not** use `scaler_all`.
- The integrated **Autoencoder** does **not** match the notebook's AE
  architecture, so its exact training preprocessing **cannot be confirmed**
  without the *Final* notebook. The available evidence (RF/XGBoost matching
  Workflow B) suggests it also uses cell-5 preprocessing, but this is an
  inference, not a verified fact.

**The integrated `ResearchModel` currently applies a full 30-feature
StandardScaler, which does NOT match the final-tuned models' training
preprocessing (cell-5 individual Amount/Time scaling).** This is a real
faithfulness gap. It is **not** silently substituted; it is flagged via
`scaler_status()` (`matches_final_tuned_preprocessing: false`). Correctly
reproducing the original preprocessing requires **both** the original
`creditcard.csv` (full-dataset Amount/Time statistics + exact split) **and** the
*Final* notebook (to confirm the integrated tuned Autoencoder's preprocessing).

---

## 8. Can the original Cell 108 metrics be genuinely reproduced?

**Not at this time.** Cell 108 evaluates `XGB_Hybrid_Final` on a **pre-built
`X_test_hybrid.csv`** (31-feature matrix from Workflow B). To reproduce it you
must regenerate that exact 31-feature test matrix, which requires:
1. The original `creditcard.csv` (for the cell-5 Amount/Time scaling over the
   full dataset and the exact `random_state=42` stratified split).
2. The integrated tuned Autoencoder (have it) to compute the reconstruction
   error — **but only if** its preprocessing matches (needs the *Final*
   notebook to confirm).
3. The integrated XGBoost (have it) and threshold 0.15 (have it).

Without `creditcard.csv` (and ideally the *Final* notebook), the exact
`X_test_hybrid.csv` cannot be regenerated, so **Cell 108 is not reproducible**.
The documented metrics remain surfaced as **documented historical** with
`provenance.reproduced: False` — **not** claimed as reproduced.

---

## Summary

| Question | Answer |
|---|---|
| 1. Access the *Final* notebook | **No** — Colab/Drive blocked; need the `.ipynb` file placed in the workspace |
| 2. Complete workflow traced | **Yes** — two workflows (A: scaler_all augmented; B: final-tuned cell-5) |
| 3. Exact X_train/X_test procedure | **Yes** — cell-5 Amount/Time scaling over full dataset; split 0.2/stratify/rstate 42; order `[Amount, Time, V1..V28]` |
| 4. Can `scaler_all.joblib` be reconstructed exactly? | **Only with `creditcard.csv`** — and it is **not** the final model's scaler |
| 5. Notebook vs integrated artifacts | **RF & XGBoost match** (Workflow B); **Autoencoder does NOT match** (comes from the *Final* notebook) |
| 6. Regenerate + validate scaler | **Not possible** without `creditcard.csv`; no saved stats to validate against |
| 7. Same preprocessing & feature order? | **Feature order: yes. Preprocessing: not confirmed** — integrated models use cell-5 preprocessing (not scaler_all); exact AE preprocessing needs the *Final* notebook |
| 8. Can Cell 108 be reproduced? | **Not yet** — requires `creditcard.csv` + *Final* notebook |

### What was recovered
- The complete original workflow and the **two-workflow** structure.
- The exact X_train/X_test generation procedure (split params, feature order,
  pre-scaler preprocessing).
- Confirmation that **`scaler_all.joblib` is not the final model's scaler** —
  it belongs to an earlier workflow.
- Confirmation that the integrated **RF and XGBoost** match the notebook's
  final-tuned models, while the **Autoencoder** comes from a later (*Final*)
  notebook.
- Confirmation that the integrated feature order `[Amount, Time, V1..V28,
  Reconstruction_error]` is correct.

### What was reproduced
- **Nothing claimed as reproduced.** No metrics were regenerated or hardcoded.
  The documented Cell 108 values remain tagged `provenance.reproduced: False`.

### What remains missing
1. **The `Hybrid_Fraud_Detection_Final.ipynb` notebook** (`.ipynb` file in the
   workspace) — needed to confirm the integrated tuned Autoencoder's exact
   architecture/preprocessing.
2. **The original `creditcard.csv`** at `data/raw/creditcard.csv` (or a public
   download link) — needed to reconstruct `scaler_all.joblib`, the cell-5
   full-dataset Amount/Time statistics, the exact train/test split, and the
   pre-built `X_test_hybrid.csv`.

### Is the original research now independently reproducible?
**No.** Full independent reproduction requires both missing inputs above. The
integrated model preserves the original weights and the correct feature order,
but the exact original preprocessing (cell-5 Amount/Time scaling) cannot be
applied without the original dataset, and the integrated Autoencoder's
preprocessing cannot be confirmed without the *Final* notebook. These
limitations are surfaced honestly via `scaler_status()` and are **not** hidden
or papered over.

### Constraints respected
- Original model weights **not** modified or retrained.
- Original artifacts **not** modified (checksums unchanged).
- No silent substitution of split/preprocessing.
- No claim of reproduction without demonstration.
- Experimental models kept separate; **not** merged to `main`; **not** deployed.
