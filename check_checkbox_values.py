import pandas as pd

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Define checkbox fields - mapping column index to field name
checkbox_fields = {
    10: 'CPR_Certified__c - Are you CPR certified?',
    12: 'HIPAA_Certified__c - Do you have HIPAA training?',
    28: 'In_Person_Labor_Support__c - Will you support patients IN-PERSON during labor?',
    33: 'Vaccination_Comfort__c - Comfortable encouraging vaccinations?',
    43: 'Medi_Cal_Approved__c - Are you Medi-Cal approved?',
    44: 'Needs_Medi_Cal_Assistance__c - Want assistance getting Medi-Cal approved?',
}

print("="*100)
print("CHECKBOX FIELD VALUES ANALYSIS")
print("="*100)

for col_idx, field_desc in checkbox_fields.items():
    col_name = df.columns[col_idx]
    print(f"\n{'='*100}")
    print(f"Field: {field_desc}")
    print(f"Column: {col_name}")
    print(f"{'='*100}")
    
    # Get unique values
    unique_vals = df[col_name].dropna().unique()
    value_counts = df[col_name].value_counts(dropna=True)
    
    print(f"\nTotal responses: {len(df)}")
    print(f"Non-empty responses: {df[col_name].notna().sum()}")
    print(f"Empty/null responses: {df[col_name].isna().sum()}")
    
    print(f"\n--- Unique Values ({len(unique_vals)} total) ---")
    for val in unique_vals:
        count = value_counts[val]
        print(f"  '{val}' : {count} rows")
    
    # Check if values can be converted to boolean
    print("\n--- Conversion Analysis ---")
    yes_values = ['yes', 'y', 'true', '1', 'yeah', 'yep']
    no_values = ['no', 'n', 'false', '0', 'nope']
    
    problematic = []
    for val in unique_vals:
        val_str = str(val).lower().strip()
        if val_str not in yes_values and val_str not in no_values:
            problematic.append(val)
    
    if problematic:
        print(f"⚠️ Found {len(problematic)} values that need special handling:")
        for val in problematic:
            print(f"  - '{val}' ({value_counts[val]} rows)")
    else:
        print("✓ All values can be converted to TRUE/FALSE")

print("\n" + "="*100)
print("SUMMARY")
print("="*100)
print("\nRecommended conversion logic:")
print("- Yes/Y/True/1 → TRUE")
print("- No/N/False/0 → FALSE")
print("- Empty/Null → FALSE (or leave null)")
print("- Other text values → Need manual review")
