import pandas as pd
import re
import json

# Read Excel file
print("Reading Excel file...")
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

print(f"Total rows: {len(df)}")
print(f"Total columns: {len(df.columns)}")

# Map column indices to field names
field_mapping = {
    2: ('NPI_Number__c', 'Text(10)', 'NPI Number'),
    5: ('Phone', 'Phone', 'Phone Number'),
    17: ('Families_Supported__c', 'Number(6,0)', 'How many families have you supported?'),
    18: ('Hourly_Rate__c', 'Currency(12,2)', 'What is your hourly rate/cost expectation?'),
    22: ('EIN_FEIN__c', 'Text(20)', 'EIN or FEIN'),
    32: ('Years_of_Experience__c', 'Number(2,0)', 'How many years of experience'),
    35: ('Birthdate', 'Date', 'Date of Birth'),
}

# Additional fields that might have issues (text fields that should match picklists)
picklist_fields = {
    6: ('Counties_Served__c', 'Multi-Select Picklist', 'Cities/Counties served'),
    25: ('Languages_Spoken__c', 'Multi-Select Picklist', 'What languages do you speak'),
    26: ('Engagement_Preference__c', 'Multi-Select Picklist', 'How do you prefer to engage'),
    27: ('Doula_Care_Type__c', 'Multi-Select Picklist', 'What type of Doula Care'),
    14: ('Specialties__c', 'Multi-Select Picklist', 'What are your specialties'),
    10: ('CPR_Certified__c', 'Checkbox', 'Are you CPR certified'),
    12: ('HIPAA_Certified__c', 'Checkbox', 'Do you have HIPAA training'),
    28: ('In_Person_Labor_Support__c', 'Checkbox', 'Will you support patients IN-PERSON'),
    33: ('Vaccination_Comfort__c', 'Checkbox', 'Comfortable encouraging vaccinations'),
}

print("\n" + "="*100)
print("DATA TYPE VALIDATION ANALYSIS")
print("="*100)

issues = []

# Check number fields
print("\n--- NUMBER FIELDS ---")
for col_idx, (field_name, field_type, form_question) in field_mapping.items():
    if 'Number' in field_type or 'Currency' in field_type:
        col_name = df.columns[col_idx]
        print(f"\nField: {field_name} ({field_type})")
        print(f"Column: {col_name}")
        
        # Sample values
        sample_values = df[col_name].dropna().head(10).tolist()
        print(f"Sample values: {sample_values[:5]}")
        
        # Check for non-numeric values
        non_numeric = df[col_name].apply(lambda x: not str(x).replace('.','').replace(',','').replace('$','').strip().replace('+','').replace('-','').isdigit() if pd.notna(x) else False)
        
        if non_numeric.any():
            problem_values = df[col_name][non_numeric].dropna().unique()[:10]
            print(f"⚠️ ISSUE FOUND: {non_numeric.sum()} rows with non-numeric values")
            print(f"Examples: {list(problem_values)}")
            issues.append({
                'Field': field_name,
                'Type': field_type,
                'Issue': 'Non-numeric values found',
                'Count': non_numeric.sum(),
                'Examples': list(problem_values)[:3]
            })
        else:
            print("✓ All values are numeric")

# Check checkbox fields
print("\n--- CHECKBOX FIELDS ---")
for col_idx, (field_name, field_type, form_question) in picklist_fields.items():
    if field_type == 'Checkbox':
        col_name = df.columns[col_idx]
        print(f"\nField: {field_name}")
        print(f"Column: {col_name}")
        
        # Get unique values
        unique_vals = df[col_name].dropna().unique()
        print(f"Unique values: {unique_vals[:10]}")
        
        # Check if values are boolean-like
        valid_bool = ['yes', 'no', 'true', 'false', '1', '0', 'y', 'n']
        non_bool = []
        
        for val in unique_vals:
            val_str = str(val).lower().strip()
            if val_str not in valid_bool and val_str != 'nan':
                non_bool.append(val)
        
        if non_bool:
            print(f"⚠️ ISSUE: Non-boolean values found: {non_bool[:5]}")
            issues.append({
                'Field': field_name,
                'Type': field_type,
                'Issue': 'Non-boolean values',
                'Count': len(non_bool),
                'Examples': non_bool[:3]
            })
        else:
            print("✓ Values can be converted to boolean")

# Check picklist fields
print("\n--- MULTI-SELECT PICKLIST FIELDS ---")

# Define our picklist values
picklist_values = {
    'Counties_Served__c': ['Alameda County', 'Contra Costa County', 'El Dorado County', 'Imperial County', 
                          'Los Angeles County', 'Marin County', 'Napa County', 'Nevada County', 'Orange County',
                          'Placer County', 'Riverside County', 'Sacramento County', 'San Diego County', 
                          'San Francisco County', 'San Mateo County', 'Santa Clara County', 'Santa Cruz County',
                          'Solano County', 'Sutter County', 'Ventura County', 'Yolo County'],
    'Languages_Spoken__c': ['English', 'Spanish', 'Cantonese', 'Mandarin', 'Tagalog', 'Vietnamese'],
    'Specialties__c': ['Fertility', 'Pregnancy', 'Labor & Birth', 'Postpartum', 'Loss/Bereavement'],
    'Doula_Care_Type__c': ['Birth Doula', 'Postpartum Doula', 'Full Spectrum'],
    'Engagement_Preference__c': ['In-Person', 'Virtual', 'Hybrid']
}

for col_idx, (field_name, field_type, form_question) in picklist_fields.items():
    if field_type == 'Multi-Select Picklist' and field_name in picklist_values:
        col_name = df.columns[col_idx]
        print(f"\nField: {field_name}")
        print(f"Column: {col_name}")
        
        # Get all values (split by common delimiters)
        all_vals = set()
        for val in df[col_name].dropna():
            # Split by comma, semicolon, newline
            parts = re.split(r'[,;\n]', str(val))
            for part in parts:
                cleaned = part.strip()
                if cleaned:
                    all_vals.add(cleaned)
        
        # Check for values not in picklist
        valid_vals = set(picklist_values[field_name])
        
        # Case-insensitive matching
        valid_vals_lower = {v.lower(): v for v in valid_vals}
        
        unmapped = []
        for val in all_vals:
            if val.lower() not in valid_vals_lower and val not in valid_vals:
                unmapped.append(val)
        
        if unmapped:
            print(f"⚠️ ISSUE: {len(unmapped)} values not in picklist")
            print(f"Examples: {unmapped[:10]}")
            issues.append({
                'Field': field_name,
                'Type': field_type,
                'Issue': 'Values not matching picklist',
                'Count': len(unmapped),
                'Examples': unmapped[:5]
            })
        else:
            print(f"✓ All values match picklist ({len(all_vals)} unique values)")

# Summary
print("\n" + "="*100)
print("SUMMARY OF ISSUES FOUND")
print("="*100)

if issues:
    for i, issue in enumerate(issues, 1):
        print(f"\n{i}. {issue['Field']} ({issue['Type']})")
        print(f"   Issue: {issue['Issue']}")
        print(f"   Count: {issue['Count']}")
        print(f"   Examples: {issue['Examples']}")
else:
    print("\n✓ No data type issues found!")

# Save to file
with open('data_validation_issues.json', 'w') as f:
    # Convert examples to strings for JSON serialization
    issues_serializable = []
    for issue in issues:
        issue_copy = issue.copy()
        issue_copy['Examples'] = [str(ex) for ex in issue['Examples']]
        issue_copy['Count'] = int(issue['Count'])
        issues_serializable.append(issue_copy)
    json.dump(issues_serializable, f, indent=2)

print(f"\n\nDetailed analysis saved to: data_validation_issues.json")
print(f"Total issues found: {len(issues)}")
