import pandas as pd
import re

def extract_npis(npi_text):
    """Extract all 10-digit NPIs from text"""
    if pd.isna(npi_text):
        return []
    
    # Find all 10-digit numbers
    npis = re.findall(r'\b\d{10}\b', str(npi_text))
    return npis

def determine_npi_type(npi_text):
    """Determine NPI type based on text content"""
    if pd.isna(npi_text):
        return None
    
    text_lower = str(npi_text).lower()
    
    # Check for keywords
    has_individual = 'individual' in text_lower
    has_group = 'group' in text_lower
    has_organization = 'organization' in text_lower or 'org' in text_lower
    
    # Count how many NPIs
    npis = extract_npis(npi_text)
    
    if has_individual and has_group:
        return 'Both'
    elif has_individual or (len(npis) == 1 and not has_group and not has_organization):
        return 'Individual'
    elif has_group:
        return 'Group'
    elif has_organization:
        return 'Organization'
    elif len(npis) > 1:
        return 'Both'  # Multiple NPIs likely means both types
    else:
        return 'Individual'  # Default

def split_npi_data(npi_text):
    """
    Split NPI text into Primary, Additional, and Type
    Returns: (primary_npi, additional_npis, npi_type)
    """
    if pd.isna(npi_text) or str(npi_text).strip() == '':
        return (None, None, None)
    
    npis = extract_npis(npi_text)
    npi_type = determine_npi_type(npi_text)
    
    if len(npis) == 0:
        return (None, None, None)
    elif len(npis) == 1:
        # Single NPI - use as primary
        return (npis[0], None, npi_type)
    else:
        # Multiple NPIs
        primary = npis[0]
        
        # Get the original text for additional NPIs
        # Remove the primary NPI from the text
        text = str(npi_text)
        text_without_primary = text.replace(primary, '', 1).strip()
        
        # Clean up (remove leading comma/whitespace)
        text_without_primary = text_without_primary.lstrip(', ')
        
        return (primary, text_without_primary, npi_type)

# Read Excel
print("Reading Excel file...")
df = pd.read_excel(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx', sheet_name='Form Responses 1')

# Get the NPI column (column index 2)
npi_col = df.columns[2]
name_col = df.columns[1]

print(f"\nProcessing NPI column: '{npi_col}'")
print(f"Total rows: {len(df)}")

# Apply transformation
print("\nTransforming NPI data...")
df[['Primary_NPI__c', 'Additional_NPIs__c', 'NPI_Type__c']] = df[npi_col].apply(
    lambda x: pd.Series(split_npi_data(x))
)

# Statistics
print("\n" + "="*80)
print("TRANSFORMATION STATISTICS")
print("="*80)
print(f"Total rows: {len(df)}")
print(f"Rows with Primary NPI: {df['Primary_NPI__c'].notna().sum()}")
print(f"Rows with Additional NPIs: {df['Additional_NPIs__c'].notna().sum()}")
print(f"\nNPI Type Distribution:")
print(df['NPI_Type__c'].value_counts())

# Show examples
print("\n" + "="*80)
print("TRANSFORMATION EXAMPLES (First 15 with NPIs)")
print("="*80)

count = 0
for idx, row in df.iterrows():
    if pd.notna(row[npi_col]) and count < 15:
        count += 1
        print(f"\n{count}. {row[name_col]}")
        print(f"   Original:   {row[npi_col]}")
        print(f"   Primary:    {row['Primary_NPI__c']}")
        print(f"   Additional: {row['Additional_NPIs__c']}")
        print(f"   Type:       {row['NPI_Type__c']}")

# Save just the NPI analysis
npi_analysis = df[[name_col, npi_col, 'Primary_NPI__c', 'Additional_NPIs__c', 'NPI_Type__c']]
npi_analysis.to_csv('NPI_Transformation_Results.csv', index=False)
print(f"\n\nNPI transformation results saved to: NPI_Transformation_Results.csv")

print("\n" + "="*80)
print("COMPLETE! Review the CSV file to see all transformations.")
print("="*80)
