import pandas as pd
import numpy as np

try:
    print("Loading CSVs...")
    df1 = pd.read_csv('HealthcareProvider_Import_Data_Clean.csv', dtype=str)
    df2 = pd.read_csv('HealthcareProvider_Import_Data_WithContacts.csv', dtype=str)

    print(f"Clean shape: {df1.shape}")
    print(f"WithContacts shape: {df2.shape}")

    # Check columns
    cols1 = set(df1.columns)
    cols2 = set(df2.columns)
    
    diff_cols_1 = cols1 - cols2
    diff_cols_2 = cols2 - cols1
    print(f"Cols in Clean only: {diff_cols_1}")
    print(f"Cols in WithContacts only: {diff_cols_2}")

    # Compare common columns
    common_cols = list(cols1.intersection(cols2))
    print(f"Comparing {len(common_cols)} common columns...")
    
    # Sort by Name to ensure alignment
    df1 = df1.sort_values('Name').reset_index(drop=True)
    df2 = df2.sort_values('Name').reset_index(drop=True)

    diff_count = 0
    for col in common_cols:
        # Fill NaNs with empty string for comparison
        s1 = df1[col].fillna('')
        s2 = df2[col].fillna('')
        
        ne = (s1 != s2)
        if ne.any():
            print(f"Mismatch in column '{col}': {ne.sum()} rows differ")
            diff_indices = np.where(ne)[0]
            for idx in diff_indices[:3]: # Show first 3
                print(f"  Row {idx} ({df1.iloc[idx]['Name']}): Clean='{s1.iloc[idx]}' != WithContacts='{s2.iloc[idx]}'")
            diff_count += 1
            
    if diff_count == 0:
        print("\n✅ All common columns match perfectly.")
    else:
        print(f"\n❌ Found differences in {diff_count} columns.")

except Exception as e:
    import traceback
    traceback.print_exc()
