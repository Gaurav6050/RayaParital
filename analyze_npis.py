import pandas as pd

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Get NPI column (column index 2, which is column C)
npi_col = df.columns[2]
name_col = df.columns[1]

print(f"NPI Column: {npi_col}")
print(f"Name Column: {name_col}")
print(f"\nTotal rows: {len(df)}")

# Check for multiple NPIs (separated by comma, semicolon, or newline)
print("\n" + "=" * 80)
print("ANALYZING NPI DATA")
print("=" * 80)

# Count non-empty NPIs
non_empty_npi = df[npi_col].notna().sum()
print(f"\nRows with NPI data: {non_empty_npi} out of {len(df)}")

# Look for patterns indicating multiple NPIs
multi_npi_comma = df[df[npi_col].astype(str).str.contains(',', na=False)]
multi_npi_semi = df[df[npi_col].astype(str).str.contains(';', na=False)]
multi_npi_newline = df[df[npi_col].astype(str).str.contains('\n', na=False)]

print(f"\nRows with comma-separated NPIs: {len(multi_npi_comma)}")
print(f"Rows with semicolon-separated NPIs: {len(multi_npi_semi)}")
print(f"Rows with newline-separated NPIs: {len(multi_npi_newline)}")

# Combine all multiple NPI cases
multi_npi = df[df[npi_col].astype(str).str.contains(',|;|\n', na=False, regex=True)]

if len(multi_npi) > 0:
    print(f"\n" + "=" * 80)
    print(f"FOUND {len(multi_npi)} DOULAS WITH MULTIPLE NPIs")
    print("=" * 80)
    
    # Show examples
    print("\nFirst 10 examples:")
    for idx, row in multi_npi.head(10).iterrows():
        name = row[name_col]
        npis = row[npi_col]
        print(f"\n{idx + 1}. Name: {name}")
        print(f"   NPIs: {npis}")
        
    # Save to file for review
    multi_npi[[name_col, npi_col]].to_csv('multiple_npis_analysis.csv', index=False)
    print(f"\n\nFull list saved to: multiple_npis_analysis.csv")
    
else:
    print("\nNo multiple NPIs found in the data.")

# Check NPI format (should be 10 digits)
print("\n" + "=" * 80)
print("NPI FORMAT ANALYSIS")
print("=" * 80)

# Sample some NPIs
print("\nSample NPI values (first 20):")
for idx, row in df.head(20).iterrows():
    name = row[name_col]
    npi = row[npi_col]
    if pd.notna(npi):
        npi_str = str(npi).strip()
        length = len(npi_str)
        print(f"{idx + 1}. {name[:30]:<30} | NPI: {npi_str:<20} | Length: {length}")
