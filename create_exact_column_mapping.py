import pandas as pd

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Define the field mapping in exact Excel column order
field_mapping = []

for idx, col_name in enumerate(df.columns):
    field_info = {
        'Column': idx,
        'Excel_Question': col_name,
        'Salesforce_Field': '',
        'Data_Type': '',
        'Object': '',
        'Notes': ''
    }
    
    # Map each column (this mapping is based on our implementation)
    col_lower = col_name.lower()
    
    if idx == 0:  # Timestamp
        field_info['Salesforce_Field'] = 'CreatedDate'
        field_info['Data_Type'] = 'DateTime'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'System field - form submission time'
    elif 'full name' in col_lower:
        field_info['Salesforce_Field'] = 'FirstName / LastName (Contact)'
        field_info['Data_Type'] = 'Text'
        field_info['Object'] = 'Contact'
    elif 'npi' in col_lower and 'list' in col_lower:
        field_info['Salesforce_Field'] = 'Primary_NPI__c + Additional_NPIs__c + NPI_Type__c'
        field_info['Data_Type'] = 'Text(10) + Long Text Area + Picklist'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Split into 3 fields for hybrid model'
    elif 'email' in col_lower and 'alternate' not in col_lower:
        field_info['Salesforce_Field'] = 'Email (Contact)'
        field_info['Data_Type'] = 'Email'
        field_info['Object'] = 'Contact'
    elif 'phone' in col_lower:
        field_info['Salesforce_Field'] = 'Phone (Contact)'
        field_info['Data_Type'] = 'Phone'
        field_info['Object'] = 'Contact'
    elif 'cities' in col_lower or 'counties' in col_lower:
        field_info['Salesforce_Field'] = 'Counties_Served__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'certification' in col_lower and 'upload copies' in col_lower:
        field_info['Salesforce_Field'] = 'Doula_Certifications_File__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Google Drive link to certification files'
    elif 'certification' in col_lower and 'hold' in col_lower:
        field_info['Salesforce_Field'] = 'Certifications_List__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'are you cpr' in col_lower or ('cpr' in col_lower and 'upload' not in col_lower and 'certified' in col_lower):
        field_info['Salesforce_Field'] = 'CPR_Certified__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Changed from Checkbox to URL - stores file link'
    elif 'cpr' in col_lower and 'upload' in col_lower:
        field_info['Salesforce_Field'] = 'CPR_Certified__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Same as CPR certified field'
    elif 'hipaa' in col_lower and 'upload' not in col_lower:
        field_info['Salesforce_Field'] = 'HIPAA_Certified__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Changed from Checkbox to URL - stores file link'
    elif 'hipaa' in col_lower and 'upload' in col_lower:
        field_info['Salesforce_Field'] = 'HIPAA_Certified__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Same as HIPAA certified field'
    elif 'specialties' in col_lower:
        field_info['Salesforce_Field'] = 'Specialties__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'additional certifications' in col_lower and 'upload' not in col_lower:
        field_info['Salesforce_Field'] = 'Additional_Certs__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'additional' in col_lower and 'upload' in col_lower and 'cert' in col_lower:
        field_info['Salesforce_Field'] = 'Doula_Certifications_File__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Combined with main certifications file'
    elif 'families' in col_lower and 'supported' in col_lower:
        field_info['Salesforce_Field'] = 'Families_Supported__c'
        field_info['Data_Type'] = 'Text(50)'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Changed to Text to support "100+", ranges'
    elif 'hourly rate' in col_lower or 'cost expectation' in col_lower:
        field_info['Salesforce_Field'] = 'Hourly_Rate__c'
        field_info['Data_Type'] = 'Text(100)'
        field_info['Object'] = 'HealthcareProvider'  
        field_info['Notes'] = 'Changed to Text to support ranges like "$55-70"'
    elif 'specific populations' in col_lower or 'experience with' in col_lower:
        field_info['Salesforce_Field'] = 'Population_Experience__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'philosophy' in col_lower or 'approach' in col_lower:
        field_info['Salesforce_Field'] = 'Philosophy__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'months' in col_lower and 'available' in col_lower:
        field_info['Salesforce_Field'] = 'Availability_Months__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'ein' in col_lower or 'fein' in col_lower:
        field_info['Salesforce_Field'] = 'EIN_FEIN__c'
        field_info['Data_Type'] = 'Text(20)'
        field_info['Object'] = 'HealthcareProvider'
    elif 'insurance' in col_lower and 'upload' in col_lower:
        field_info['Salesforce_Field'] = 'Insurance_File__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'NOT YET CREATED - needs to be added'
    elif 'in-network' in col_lower or 'health plans' in col_lower:
        field_info['Salesforce_Field'] = 'In_Network_Plans__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'referred' in col_lower:
        field_info['Salesforce_Field'] = 'Referred_By__c'
        field_info['Data_Type'] = 'Text(255)'
        field_info['Object'] = 'HealthcareProvider'
    elif 'languages' in col_lower:
        field_info['Salesforce_Field'] = 'Languages_Spoken__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'engage with your patients' in col_lower or 'prefer to engage' in col_lower:
        field_info['Salesforce_Field'] = 'Engagement_Preference__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'type of doula care' in col_lower:
        field_info['Salesforce_Field'] = 'Doula_Care_Type__c'
        field_info['Data_Type'] = 'Multi-Select Picklist'
        field_info['Object'] = 'HealthcareProvider'
    elif 'in-person' in col_lower and 'labor' in col_lower:
        field_info['Salesforce_Field'] = 'In_Person_Labor_Support__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'medi-cal approved' in col_lower and 'assist' in col_lower:
        field_info['Salesforce_Field'] = 'Needs_Medi_Cal_Assistance__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'pronouns' in col_lower:
        field_info['Salesforce_Field'] = 'Pronouns__c'
        field_info['Data_Type'] = 'Picklist'
        field_info['Object'] = 'Contact'
    elif 'website' in col_lower or 'instagram' in col_lower:
        field_info['Salesforce_Field'] = 'Website_Social__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
    elif 'years of experience' in col_lower:
        field_info['Salesforce_Field'] = 'Years_of_Experience__c'
        field_info['Data_Type'] = 'Text(50)'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'Changed to Text to support ranges like "3-5"'
    elif 'vaccinations' in col_lower or 'encouraging vaccinations' in col_lower:
        field_info['Salesforce_Field'] = 'Vaccination_Comfort__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'ethnicity' in col_lower:
        field_info['Salesforce_Field'] = 'Ethnicity__c'
        field_info['Data_Type'] = 'Picklist'
        field_info['Object'] = 'Contact'
    elif 'date of birth' in col_lower or 'birthdate' in col_lower:
        field_info['Salesforce_Field'] = 'Birthdate'
        field_info['Data_Type'] = 'Date'
        field_info['Object'] = 'Contact'
    elif 'medi-cal' in col_lower and 'approval letter' in col_lower:
        field_info['Salesforce_Field'] = 'MediCal_Approval_Letter__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
        field_info['Notes'] = 'NOT YET CREATED - needs to be added'
    elif 'medi-cal approved' in col_lower and 'are you' in col_lower:
        field_info['Salesforce_Field'] = 'Medi_Cal_Approved__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'headshot' in col_lower:
        field_info['Salesforce_Field'] = 'Headshot_URL__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
    elif 'bio' in col_lower and 'write' in col_lower:
        field_info['Salesforce_Field'] = 'Bio__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'questions, comments' in col_lower or 'concerns' in col_lower:
        field_info['Salesforce_Field'] = 'Provider_Comments__c'
        field_info['Data_Type'] = 'Long Text Area'
        field_info['Object'] = 'HealthcareProvider'
    elif 'added to raya' in col_lower:
        field_info['Salesforce_Field'] = 'Added_to_Raya__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'added to medical' in col_lower:
        field_info['Salesforce_Field'] = 'Added_to_Medical__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'added to wingspan' in col_lower:
        field_info['Salesforce_Field'] = 'Added_to_Wingspan__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'added to counties' in col_lower:
        field_info['Salesforce_Field'] = 'Added_to_Counties__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'practice better' in col_lower:
        field_info['Salesforce_Field'] = 'Practice_Better_Review__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'bio page' in col_lower and 'website' not in col_lower:
        field_info['Salesforce_Field'] = 'Bio_Page_Created__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'bio website' in col_lower and 'link' in col_lower:
        field_info['Salesforce_Field'] = 'Bio_Website_Link__c'
        field_info['Data_Type'] = 'URL'
        field_info['Object'] = 'HealthcareProvider'
    elif 'need bio website' in col_lower:
        field_info['Salesforce_Field'] = 'Need_Bio_Website__c'
        field_info['Data_Type'] = 'Checkbox'
        field_info['Object'] = 'HealthcareProvider'
    elif 'alternate email' in col_lower:
        field_info['Salesforce_Field'] = 'Alternate_Email__c'
        field_info['Data_Type'] = 'Email'
        field_info['Object'] = 'Contact'
    else:
        field_info['Salesforce_Field'] = 'NOT MAPPED'
        field_info['Data_Type'] = '---'
        field_info['Object'] = '---'
        field_info['Notes'] = 'Check if needed'
    
    field_mapping.append(field_info)

# Print line by line
print("="*150)
print("EXACT EXCEL COLUMN ORDER - FIELD MAPPING")
print("="*150)
print(f"{'Col':<4} | {'Excel Question':<80} | {'Salesforce Field':<40} | {'Type':<25} | {'Object':<15} | {'Notes'}")
print("="*150)

for item in field_mapping:
    print(f"{item['Column']:<4} | {item['Excel_Question'][:80]:<80} | {item['Salesforce_Field']:<40} | {item['Data_Type']:<25} | {item['Object']:<15} | {item['Notes']}")

# Save to CSV
df_mapping = pd.DataFrame(field_mapping)
df_mapping.to_csv('Excel_to_Salesforce_Column_Mapping.csv', index=False)
print("\n" + "="*150)
print(f"Mapping saved to: Excel_to_Salesforce_Column_Mapping.csv")
print(f"Total columns: {len(field_mapping)}")
print("="*150)
