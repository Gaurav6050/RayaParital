import pandas as pd

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

print("="*100)
print("IDENTIFYING FILE UPLOAD vs CHECKBOX FIELDS")
print("="*100)

# Check each field we defined as checkbox
fields_to_check = {
    'CPR_Certified__c': 'Please upload a copy of your CPR certification',
    'HIPAA_Certified__c': 'Please upload a copy of your HIPAA training/certification',
}

for field_name, search_term in fields_to_check.items():
    # Find column by partial name match
    matching_cols = [col for col in df.columns if search_term.lower() in col.lower()]
    
    if matching_cols:
        col_name = matching_cols[0]
        col_idx = df.columns.get_loc(col_name)
        
        print(f"\n{'='*100}")
        print(f"Field: {field_name}")
        print(f"Column {col_idx}: {col_name}")
        print(f"{'='*100}")
        
        # Sample values
        sample_vals = df[col_name].dropna().head(5).tolist()
        print(f"\nSample values:")
        for i, val in enumerate(sample_vals, 1):
            val_str = str(val)[:150]
            print(f"  {i}. {val_str}")
        
        # Check if URLs
        has_urls = df[col_name].astype(str).str.contains('http|drive.google', na=False).any()
        
        if has_urls:
            print(f"\n⚠️ ISSUE: This field contains URLs - should be URL field, not Checkbox!")
        else:
            print(f"\n✓ This field contains text values - Checkbox is correct")

# Now find the ACTUAL checkbox questions
print("\n\n" + "="*100)
print("FINDING ACTUAL YES/NO CHECKBOX QUESTIONS")  
print("="*100)

checkbox_questions = [
    'Are you ARC/AHA CPR certified',
    'Do you have HIPAA training',
    'Will you support patients IN-PERSON',
    'comfortable encouraging vaccinations',
    'Are you Medi-Cal approved',
    'want assistance getting Medi-Cal approved',
]

for search_term in checkbox_questions:
    matching_cols = [col for col in df.columns if search_term.lower() in col.lower()]
    
    if matching_cols:
        col_name = matching_cols[0]
        col_idx = df.columns.get_loc(col_name)
        
        print(f"\n{col_idx}. {col_name}")
        
        # Get unique values
        unique_vals = df[col_name].dropna().unique()
        val_counts = df[col_name].value_counts(dropna=True)
        
        if len(unique_vals) <= 10:
            print(f"   Unique values ({len(unique_vals)}):")
            for val in unique_vals:
                print(f"     '{val}' : {val_counts[val]} rows")
