import pandas as pd
import openpyxl

# Read Excel file
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Create mapping data
mapping_data = []

for idx, col_name in enumerate(df.columns):
    row_data = {
        'Column_Number': idx,
        'Excel_Question': col_name,
        'Salesforce_Field_API_Name': '',
        'Data_Type': '',
        'Salesforce_Object': '',
        'Notes': ''
    }
    
    # Map each column
    col_lower = col_name.lower()
    
    if idx == 0:
        row_data.update({'Salesforce_Field_API_Name': 'CreatedDate', 'Data_Type': 'DateTime', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'System field - form submission time'})
    elif 'full name' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'FirstName / LastName', 'Data_Type': 'Text', 'Salesforce_Object': 'Contact', 'Notes': 'Split into first and last name'})
    elif 'npi' in col_lower and 'list' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Primary_NPI__c + Additional_NPIs__c + NPI_Type__c', 'Data_Type': 'Text(10) + Long Text + Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Hybrid model for multiple NPIs'})
    elif 'email' in col_lower and 'alternate' not in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Email', 'Data_Type': 'Email', 'Salesforce_Object': 'Contact', 'Notes': 'Standard field'})
    elif 'phone' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Phone', 'Data_Type': 'Phone', 'Salesforce_Object': 'Contact', 'Notes': 'Standard field'})
    elif 'cities' in col_lower or 'counties' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Counties_Served__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': '21 California counties'})
    elif 'certification' in col_lower and 'upload copies' in col_lower and 'doula' not in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Doula_Certifications_File__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Google Drive link'})
    elif 'certification' in col_lower and 'hold' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Certifications_List__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Text list of certifications'})
    elif 'cpr' in col_lower and 'upload' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'CPR_Certified__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Changed from Checkbox to URL'})
    elif 'are you cpr' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'CPR_Certified__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Same - file upload field'})
    elif 'hipaa' in col_lower and 'upload' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'HIPAA_Certified__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Changed from Checkbox to URL'})
    elif 'hipaa' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'HIPAA_Certified__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Same - file upload field'})
    elif 'specialties' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Specialties__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Fertility, Pregnancy, Labor & Birth, Postpartum, Loss/Bereavement'})
    elif 'additional certifications' in col_lower and 'upload' not in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Additional_Certs__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Lactation, childbirth education, etc.'})
    elif 'additional' in col_lower and 'upload' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Doula_Certifications_File__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Same as main certifications file'})
    elif 'families' in col_lower and 'supported' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Families_Supported__c', 'Data_Type': 'Text(50)', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Changed to Text for "100+", ranges'})
    elif 'hourly rate' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Hourly_Rate__c', 'Data_Type': 'Text(100)', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Changed to Text for ranges like "$55-70"'})
    elif 'specific populations' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Population_Experience__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Plus-Size, LGBTQ+, IVF, VBAC, etc.'})
    elif 'philosophy' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Philosophy__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Doula philosophy and approach'})
    elif 'months' in col_lower and 'available' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Availability_Months__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Jan through Dec'})
    elif 'ein' in col_lower or 'fein' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'EIN_FEIN__c', 'Data_Type': 'Text(20)', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Tax ID number'})
    elif 'insurance' in col_lower and 'upload' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Insurance_File__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'NOT YET CREATED'})
    elif 'in-network' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'In_Network_Plans__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'List of health plans'})
    elif 'referred' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Referred_By__c', 'Data_Type': 'Text(255)', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Referral source'})
    elif 'languages' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Languages_Spoken__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'English, Spanish, Cantonese, Mandarin, Tagalog, Vietnamese'})
    elif 'prefer to engage' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Engagement_Preference__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'In-Person, Virtual, Hybrid'})
    elif 'type of doula care' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Doula_Care_Type__c', 'Data_Type': 'Multi-Select Picklist', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Birth Doula, Postpartum Doula, Full Spectrum'})
    elif 'in-person' in col_lower and 'labor' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'In_Person_Labor_Support__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'TRUE/FALSE'})
    elif 'assist' in col_lower and 'medi-cal' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Needs_Medi_Cal_Assistance__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'TRUE/FALSE'})
    elif 'pronouns' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Pronouns__c', 'Data_Type': 'Picklist', 'Salesforce_Object': 'Contact', 'Notes': 'He/Him, She/Her, They/Them, Prefer not to say'})
    elif 'website' in col_lower or 'instagram' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Website_Social__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Social media or website'})
    elif 'years of experience' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Years_of_Experience__c', 'Data_Type': 'Text(50)', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Changed to Text for ranges like "3-5"'})
    elif 'vaccinations' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Vaccination_Comfort__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'TRUE/FALSE'})
    elif 'ethnicity' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Ethnicity__c', 'Data_Type': 'Picklist', 'Salesforce_Object': 'Contact', 'Notes': 'Asian, Black/African American, Hispanic/Latino, White, Other'})
    elif 'date of birth' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Birthdate', 'Data_Type': 'Date', 'Salesforce_Object': 'Contact', 'Notes': 'Standard field'})
    elif 'medi-cal' in col_lower and 'approval letter' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'MediCal_Approval_Letter__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'NOT YET CREATED'})
    elif 'are you medi-cal approved' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Medi_Cal_Approved__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'TRUE/FALSE'})
    elif 'headshot' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Headshot_URL__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Profile photo link'})
    elif 'write your bio' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Bio__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Provider biography'})
    elif 'questions, comments' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Provider_Comments__c', 'Data_Type': 'Long Text Area', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Questions and concerns'})
    elif 'added to raya' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Added_to_Raya__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'added to medical' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Added_to_Medical__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'added to wingspan' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Added_to_Wingspan__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'added to counties' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Added_to_Counties__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'practice better' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Practice_Better_Review__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'bio page' in col_lower and 'link' not in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Bio_Page_Created__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Internal tracking'})
    elif 'bio website' in col_lower and 'link' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Bio_Website_Link__c', 'Data_Type': 'URL', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Live bio page URL'})
    elif 'need bio website' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Need_Bio_Website__c', 'Data_Type': 'Checkbox', 'Salesforce_Object': 'HealthcareProvider', 'Notes': 'Requests bio creation'})
    elif 'alternate email' in col_lower:
        row_data.update({'Salesforce_Field_API_Name': 'Alternate_Email__c', 'Data_Type': 'Email', 'Salesforce_Object': 'Contact', 'Notes': 'Secondary email'})
    else:
        row_data.update({'Salesforce_Field_API_Name': 'NOT MAPPED', 'Data_Type': '---', 'Salesforce_Object': '---', 'Notes': 'Review if needed'})
    
    mapping_data.append(row_data)

# Create DataFrame and save to Excel with proper formatting
df_mapping = pd.DataFrame(mapping_data)
output_file = 'Field_Mapping_Excel_to_Salesforce.xlsx'

# Write to Excel
with pd.ExcelWriter(output_file, engine='openpyxl') as writer:
    df_mapping.to_excel(writer, sheet_name='Field Mapping', index=False)
    
    # Get worksheet
    worksheet = writer.sheets['Field Mapping']
    
    # Set column widths
    worksheet.column_dimensions['A'].width = 8
    worksheet.column_dimensions['B'].width = 90
    worksheet.column_dimensions['C'].width = 50
    worksheet.column_dimensions['D'].width = 35
    worksheet.column_dimensions['E'].width = 20
    worksheet.column_dimensions['F'].width = 40

print(f"✅ Created: {output_file}")
print(f"Total columns mapped: {len(mapping_data)}")
print("\nSummary:")
print(f"Contact fields: {len([x for x in mapping_data if x['Salesforce_Object'] == 'Contact'])}")
print(f"HealthcareProvider fields: {len([x for x in mapping_data if x['Salesforce_Object'] == 'HealthcareProvider'])}")
print(f"Not mapped: {len([x for x in mapping_data if x['Salesforce_Field_API_Name'] == 'NOT MAPPED'])}")
