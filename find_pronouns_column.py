import pandas as pd

# Read Excel
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Find pronouns column
for i, col in enumerate(df.columns):
    if 'pronoun' in col.lower():
        print(f"Column {i}: {col}")
        print(f"Sample values:")
        print(df.iloc[:10, i])
        print()

# Check what column 30 actually is
print("\n" + "="*80)
print(f"Column 30 is: {df.columns[30]}")
print(f"Sample values from column 30:")
print(df.iloc[:10, 30])
