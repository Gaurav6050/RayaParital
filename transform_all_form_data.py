import pandas as pd
import re
from datetime import datetime

print("="*100)
print("RAYA DOULA FORM DATA TRANSFORMATION FOR SALESFORCE IMPORT (FIXED)")
print("="*100)

# Read Excel file
excel_file = r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx'
df = pd.read_excel(excel_file, sheet_name='Form Responses 1')

print(f"\nTotal form responses to import: {len(df)}")
print(f"Total columns in Excel: {len(df.columns)}")

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def clean_text(text, max_length=None):
    """Clean text by removing extra spaces, newlines, and limiting length"""
    if pd.isna(text):
        return None
    
    # Convert to string and clean
    text = str(text).strip()
    
    # Replace multiple spaces and newlines
    text = re.sub(r'\s+', ' ', text)
    
    # Remove any carriage returns or line feeds
    text = text.replace('\r', '').replace('\n', ' ')
    
    if text == '' or text.lower() in ['nan', 'none', 'n/a', 'na']:
        return None
    
    # Limit length if specified
    if max_length and len(text) > max_length:
        text = text[:max_length]
    
    return text

def split_npi_data(npi_text):
    """Split NPI into Primary, Additional, and Type"""
    if pd.isna(npi_text):
        return (None, None, None)
    
    # Handle float/int NPIs directly first
    npi_str = str(npi_text).strip()
    if npi_str == '':
        return (None, None, None)

    # Remove .0 if it exists
    if npi_str.endswith('.0'):
        npi_str = npi_str[:-2]
    
    # Find all 10-digit NPIs
    npis = re.findall(r'\b\d{10}\b', npi_str)
    
    if len(npis) == 0:
        return (None, None, None)
    elif len(npis) == 1:
        # Determine type based on original text (looking for keywords)
        text_lower = npi_str.lower()
        if 'group' in text_lower:
            npi_type = 'Group'
        elif 'organization' in text_lower:
            npi_type = 'Organization'
        else:
            npi_type = 'Individual'
        return (npis[0], None, npi_type)
    else:
        # Multiple NPIs
        primary = npis[0]
        # Create meaningful "additional" string
        # Logic: formatting the rest of original string or just listing other NPIs
        # Simpler: just comma join other NPIs or use original string minus primary
        text_without_primary = npi_str.replace(primary, '', 1).strip().lstrip(', ')
        return (primary, text_without_primary[:32000] if text_without_primary else None, 'Both')

def split_full_name(full_name):
    """Split full name into First and Last"""
    if pd.isna(full_name):
        return (None, None)
    
    # Clean the name
    name = clean_text(full_name)
    if not name:
        return (None, None)
    
    parts = name.split()
    if len(parts) == 0:
        return (None, None)
    elif len(parts) == 1:
        return (parts[0][:40], parts[0][:80])  # Salesforce limits
    else:
        first_name = parts[0][:40]
        last_name = ' '.join(parts[1:])[:80]
        return (first_name, last_name)

def format_birthdate(date_val):
    """Format birthdate for Salesforce"""
    if pd.isna(date_val):
        return None
    
    # Convert to string and check for invalid values
    date_str = str(date_val).strip().lower()
    if date_str in ['', 'nan', 'none', 'n/a', 'na', 'naa', 'null']:
        return None
    
    # If it's already a datetime
    if isinstance(date_val, pd.Timestamp):
        return date_val.strftime('%Y-%m-%d')
    
    # Try to parse as date
    try:
        # Handle numeric dates (Excel serial numbers)
        if isinstance(date_val, (int, float)):
            # Check if reasonable date number
            if date_val < 1 or date_val > 100000:
                return None
            # Days since 1900
            from datetime import timedelta
            base_date = datetime(1900, 1, 1)
            actual_date = base_date + timedelta(days=int(date_val) - 2)  # Excel date offset
            # Validate year is reasonable
            if actual_date.year < 1900 or actual_date.year > 2100:
                return None
            return actual_date.strftime('%Y-%m-%d')
        else:
            # Try to parse as string date
            parsed = pd.to_datetime(date_str, errors='coerce')
            if pd.isna(parsed):
                return None
            return parsed.strftime('%Y-%m-%d')
    except:
        return None

# ============================================================================
# CREATE CONTACT RECORDS
# ============================================================================

print("\n" + "="*100)
print("STEP 1: Creating Contact Records")
print("="*100)

contacts = []

for idx, row in df.iterrows():
    # Verify index 1 is Name
    first_name, last_name = split_full_name(row.iloc[1])
    
    contact = {
        'FirstName': first_name,
        'LastName': last_name,
        'Email': clean_text(row.iloc[3], 80) if pd.notna(row.iloc[3]) else None,  # Index 3
        'Phone': clean_text(row.iloc[4], 40) if pd.notna(row.iloc[4]) else None,  # Index 4
        'Birthdate': format_birthdate(row.iloc[34]),  # Index 34
        'Pronouns__c': clean_text(row.iloc[29], 255) if pd.notna(row.iloc[29]) else None, # Index 29
        'Ethnicity__c': clean_text(row.iloc[33], 255) if pd.notna(row.iloc[33]) else None, # Index 33
        'Alternate_Email__c': clean_text(row.iloc[50], 80) if pd.notna(row.iloc[50]) else None, # Index 50
    }
    contacts.append(contact)

df_contacts = pd.DataFrame(contacts)
df_contacts = df_contacts.dropna(how='all')
df_contacts = df_contacts[df_contacts['FirstName'].notna() & df_contacts['LastName'].notna()]

contact_file = 'Contact_Import_Data_Clean.csv'
df_contacts.to_csv(contact_file, index=False, encoding='utf-8')
print(f"✓ Created {len(df_contacts)} Contact records")
print(f"✓ Saved to: {contact_file}")

# ============================================================================
# CREATE HEALTHCAREPROVIDER RECORDS
# ============================================================================

print("\n" + "="*100)
print("STEP 2: Creating HealthcareProvider Records (Verified Mapping)")
print("="*100)

providers = []

for idx, row in df.iterrows():
    # Skip if no name
    if pd.isna(row.iloc[1]) or str(row.iloc[1]).strip() == '':
        continue
    
    # Split NPIs - Index 2
    primary_npi, additional_npis, npi_type = split_npi_data(row.iloc[2])
    
    provider = {
        # --- Basic Info ---
        'Name': clean_text(row.iloc[1], 255) if pd.notna(row.iloc[1]) else f"Provider {idx+1}", # Index 1
        'Primary_NPI__c': primary_npi,
        'Additional_NPIs__c': additional_npis,
        'NPI_Type__c': npi_type,
        'EIN_FEIN__c': clean_text(row.iloc[21], 20),  # Index 21
        'Email__c': clean_text(row.iloc[3], 80),   # Index 3 (Added helper field)
        'Phone__c': clean_text(row.iloc[4], 40),   # Index 4 (Added helper field)

        # --- Professional URLs ---
        'Website_Social__c': clean_text(row.iloc[30], 255),  # Index 30
        'Headshot_URL__c': clean_text(row.iloc[36], 255),    # Index 36
        
        # --- Years & Families ---
        'Years_of_Experience__c': clean_text(row.iloc[31], 50), # Index 31
        'Families_Supported__c': clean_text(row.iloc[16], 50),  # Index 16
        'Hourly_Rate__c': clean_text(row.iloc[17], 100),        # Index 17
        
        # --- Experience & Philosophy ---
        'Philosophy__c': clean_text(row.iloc[19], 32000),         # Index 19
        'Population_Experience__c': clean_text(row.iloc[18], 32000), # Index 18
        
        # --- Specialties & Care Types ---
        'Specialties__c': clean_text(row.iloc[13], 2000),      # Index 13
        'Doula_Care_Type__c': clean_text(row.iloc[26], 4000),  # Index 26
        
        # --- Certifications ---
        'Certifications_List__c': clean_text(row.iloc[6], 32000),    # Index 6
        'Doula_Certifications_File__c': clean_text(row.iloc[7], 255), # Index 7
        
        'CPR_Certified__c': clean_text(row.iloc[9], 50),              # Index 9 (Note: Changed from field name collision)
        'CPR_Certification_File__c': clean_text(row.iloc[10], 255),   # Index 10
        
        'HIPAA_Trained__c': clean_text(row.iloc[11], 50),             # Index 11
        'HIPAA_Certification_File__c': clean_text(row.iloc[12], 255), # Index 12
        
        'Additional_Certs__c': clean_text(row.iloc[14], 32000),       # Index 14
        'Additional_Certs_File__c': clean_text(row.iloc[15], 255),    # Index 15

        # --- Logistics ---
        'Engagement_Preference__c': clean_text(row.iloc[25], 4000),   # Index 25
        'Counties_Served__c': clean_text(row.iloc[5], 4000),          # Index 5
        'Languages_Spoken__c': clean_text(row.iloc[24], 1000),        # Index 24
        'Availability_Months__c': clean_text(row.iloc[20], 4000),     # Index 20
        'In_Person_Labor_Support__c': 'TRUE' if str(row.iloc[27]).lower().strip() in ['yes', 'y', 'true'] else 'FALSE', # Index 27
        
        # --- Insurance & Medi-Cal ---
        'In_Network_Plans__c': clean_text(row.iloc[8], 32000),        # Index 8
        'Liability_Insurance_File__c': clean_text(row.iloc[22], 255), # Index 22
        'MediCal_Approval_Letter__c': clean_text(row.iloc[35], 255),  # Index 35
        # Inferred:
        'Medi_Cal_Approved__c': 'TRUE' if pd.notna(row.iloc[35]) else 'FALSE',
        'Needs_Medi_Cal_Assistance__c': clean_text(row.iloc[28], 255), # Index 28 ("If you are not Medi-Cal Approved...")
        
        # --- Other ---
        'Vaccination_Comfort__c': clean_text(row.iloc[32], 500),      # Index 32
        'Referred_By__c': clean_text(row.iloc[23], 255),              # Index 23
        'Provider_Comments__c': clean_text(row.iloc[39], 32000),      # Index 39
        
        # --- Tracking Fields (Indices 42-49) ---
        'Added_to_Raya__c': 'TRUE' if str(row.iloc[42]).lower().strip() in ['yes', 'y', '1.0', '1'] else 'FALSE',
        'Added_to_Medical__c': clean_text(row.iloc[43], 255),
        'Added_to_Wingspan__c': 'TRUE' if str(row.iloc[44]).lower().strip() in ['yes', 'y', '1.0', '1'] else 'FALSE',
        'Added_to_Counties__c': 'TRUE' if str(row.iloc[45]).lower().strip() in ['yes', 'y', '1.0', '1'] else 'FALSE',
        'Practice_Better_Review__c': 'TRUE' if str(row.iloc[46]).lower().strip() in ['yes', 'y', '1.0', '1'] else 'FALSE',
        'Bio_Page_Created__c': 'TRUE' if str(row.iloc[47]).lower().strip() in ['yes', 'y', '1.0', '1'] else 'FALSE',
        'Bio_Website_Link__c': clean_text(row.iloc[48], 255),
        'Need_Bio_Website__c': 'TRUE' if str(row.iloc[49]).lower().strip() in ['yes', 'y', '1.0', '0.0', '0', '1'] and str(row.iloc[49]).lower().strip() not in ['0.0', '0', 'no'] else 'FALSE', # Index 49 is 0.0 in diagnosis
    }
    
    providers.append(provider)

df_providers = pd.DataFrame(providers)
provider_file = 'HealthcareProvider_Import_Data_Clean.csv'
df_providers.to_csv(provider_file, index=False, encoding='utf-8')
print(f"✓ Created {len(df_providers)} HealthcareProvider records")
print(f"✓ Saved to: {provider_file}")

# Summary
print("\n" + "="*100)
print("DATA TRANSFORMATION COMPLETE")
print("="*100)
print(f"\n✅ Files created:")
print(f"   1. {contact_file}")
print(f"   2. {provider_file}")
print(f"\n📊 Quick Stats:")
print(f"   Contacts with email: {df_contacts['Email'].notna().sum()}")
print(f"   Providers with Primary NPI: {df_providers['Primary_NPI__c'].notna().sum()}")
print("\n✓ All data cleaned and ready for Salesforce import!")
