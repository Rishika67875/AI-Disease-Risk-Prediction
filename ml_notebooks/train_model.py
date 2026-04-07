import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score

print("="*50)
print("  AI Disease Risk Prediction - Training")
print("="*50)

# STEP 1 - Load dataset
print("\n[1/5] Loading dataset...")
df = None
for path in ["Datasets/dataset.csv", "dataset.csv"]:
    if os.path.exists(path):
        df = pd.read_csv(path)
        print(f"      Loaded: {path}")
        print(f"      Shape: {df.shape}")
        break

if df is None:
    raise FileNotFoundError("dataset.csv not found in Datasets/ folder!")

# STEP 2 - Clean columns
df.columns = df.columns.str.strip()
df = df.fillna(0)

# STEP 3 - Detect target column OUTSIDE if block
target = df.columns[0]
print(f"\n[2/5] Target column: '{target}'")
print(f"      Total diseases: {df[target].nunique()}")

# STEP 4 - Handle dataset format
sample_val = df.iloc[0, 1]
print(f"      Sample value: '{sample_val}'")

if isinstance(sample_val, str) and sample_val not in ['0', '1']:
    print("[3/5] Text format - converting to binary...")
    sym_cols = [c for c in df.columns if c != target]
    all_syms = set()
    for col in sym_cols:
        vals = df[col].dropna().astype(str).str.strip().tolist()
        all_syms.update([v for v in vals if v and v != 'nan' and v != '0'])
    all_syms = sorted(all_syms)
    print(f"      Found {len(all_syms)} unique symptoms")
    records = []
    for _, row in df.iterrows():
        r = {s: 0 for s in all_syms}
        for col in sym_cols:
            v = str(row[col]).strip()
            if v in all_syms:
                r[v] = 1
        r[target] = row[target]
        records.append(r)
    df = pd.DataFrame(records)
else:
    print("[3/5] Binary format - using directly...")

# STEP 5 - Prepare X and y
le = LabelEncoder()
y  = le.fit_transform(df[target])
X  = df.drop(target, axis=1)
print(f"      Features: {X.shape[1]} symptoms")

# STEP 6 - Save helper files
os.makedirs("../backend/model", exist_ok=True)
joblib.dump(list(X.columns), "../backend/model/symptom_columns.pkl")
joblib.dump(le,              "../backend/model/label_encoder.pkl")
print("\n[4/5] Helper files saved!")

# STEP 7 - Train model
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)
print(f"      Train: {len(X_train)}  Test: {len(X_test)}")

model = RandomForestClassifier(
    n_estimators=200, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

# STEP 8 - Save model
acc = accuracy_score(y_test, model.predict(X_test))
print(f"\n{'='*50}")
print(f"  ✅ ACCURACY: {acc*100:.2f}%")
print(f"{'='*50}")
joblib.dump(model, "../backend/model/disease_model.pkl")
print("  ✅ Model saved to backend/model/")
print("  ✅ Training complete!")
