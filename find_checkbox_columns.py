import pandas as pd

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Print all column names with indices so we can find the right checkbox columns
print("="*100)
print("ALL COLUMNS IN EXCEL FILE")
print("="*100)

for idx, col in enumerate(df.columns):
    # Show first few non-null values
    sample_val = df[col].dropna().head(1).tolist()
    sample_str = str(sample_val[0][:100] if sample_val and len(str(sample_val[0])) > 100 else sample_val) if sample_val else "No data"
    print(f"{idx:2d}. {col[:80]:<80} | Sample: {sample_str}")

print("\n" + "="*100)
print("Looking for Yes/No question columns...")
print("="*100)

# Search for columns that likely have Yes/No checkbox data
for idx, col in enumerate(df.columns):
    col_lower = col.lower()
    # Look for question columns that might have yes/no answers
    if any(keyword in col_lower for keyword in ['are you', 'do you', 'will you', 'have you', 'can you']):
        unique_vals = df.iloc[:, idx].dropna().unique()
        if len(unique_vals) < 20:  # Likely a checkbox if few unique values
            print(f"\n{idx}. {col}")
            print(f"   Unique values ({len(unique_vals)}): {unique_vals[:10].tolist()}")
