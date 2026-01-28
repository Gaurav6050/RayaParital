import pandas as pd

print("="*100)
print("LINKING CONTACTS TO HEALTHCAREPROVIDER RECORDS")
print("="*100)

# Read the Contact success file that was just pasted
# I'll create it from the user's data
contact_success_data = """FirstName,LastName,Email,Phone,Birthdate,Pronouns__c,Ethnicity__c,Alternate_Email__c,__Status,__Id,__Action,__Errors
Kaelyn,Crenshaw,RelaxationSerene@gmail.com,9162260527,,she/her/hers,African American,,Succeeded,003WF00000uCRNZYA4,Inserted,
Felicia,Curtis,Info@growingseedsinc.org,9166990929,,she/her/hers,Black/African American/Carribean   ,,Succeeded,003WF00000uCRNaYAO,Inserted,
Brittany,Brenée Roussel,BerkanaBirthKeeper@proton.me,5415318282,,she/her/hers,white ,,Succeeded,003WF00000uCRNbYAO,Inserted,"""

# Since this is just sample data, let me create a proper script that expects the file
print("\n⚠️  IMPORTANT: Save your Contact import success file as 'Contact_Import_Success.csv'")
print("   in the same directory as this script.")
print()

# Try to load the success file
try:
    contacts_success = pd.read_csv('Contact_Import_Success.csv')
    print(f"✓ Loaded Contact import results: {len(contacts_success)} records")
    
    # Filter only successful imports
    contacts_success = contacts_success[contacts_success['__Status'] == 'Succeeded']
    print(f"✓ Successful imports: {len(contacts_success)} Contacts")
    
except FileNotFoundError:
    print("❌ Contact_Import_Success.csv not found!")
    print("\nPlease:")
    print("1. Copy your Contact import success data")
    print("2. Save it as 'Contact_Import_Success.csv'")
    print("3. Run this script again")
    exit(1)

# Load HealthcareProvider data
try:
    # Read as string to preserve NPIs and IDs formatting
    providers = pd.read_csv('HealthcareProvider_Import_Data_Clean.csv', dtype=str)
    print(f"✓ Loaded HealthcareProvider records: {len(providers)} records")
except FileNotFoundError:
    print("❌ HealthcareProvider_Import_Data_Clean.csv not found!")
    exit(1)

# Create email-to-ContactID mapping
email_to_id = dict(zip(contacts_success['Email'].str.lower(), contacts_success['__Id']))
name_to_id = dict(zip(
    contacts_success['FirstName'] + ' ' + contacts_success['LastName'],
    contacts_success['__Id']
))

print(f"\n✓ Created {len(email_to_id)} email mappings")
print(f"✓ Created {len(name_to_id)} name mappings")

# Link providers to contacts
matched = 0
matched_by_name = 0
unmatched = []

# Add PractitionerId column
providers['PractitionerId'] = None

for idx, row in providers.iterrows():
    contact_id = None
    
    # Try to match by name first (since we used name for provider Name field)
    provider_name = str(row['Name']).strip()
    if provider_name in name_to_id:
        contact_id = name_to_id[provider_name]
        matched += 1
        matched_by_name += 1
    
    if contact_id:
        providers.at[idx, 'PractitionerId'] = contact_id
    else:
        unmatched.append(provider_name)

print(f"\n📊 Matching Results:")
print(f"   ✓ Matched by name: {matched_by_name}")
print(f"   ✓ Total matched: {matched}")
print(f"   ⚠️  Unmatched: {len(unmatched)}")

if unmatched:
    print(f"\n   Unmatched providers:")
    for name in unmatched[:10]:  # Show first 10
        print(f"      - {name}")
    if len(unmatched) > 10:
        print(f"      ... and {len(unmatched) - 10} more")

# Save the linked file
output_file = 'HealthcareProvider_Import_Data_WithContacts.csv'
providers.to_csv(output_file, index=False, encoding='utf-8')

print(f"\n✅ Created: {output_file}")
print(f"   Ready to import {matched} HealthcareProvider records with Contact links!")
print(f"\n📋 Next Step:")
print(f"   Import {output_file} to Salesforce using Data Import Wizard")
print(f"   Make sure to map PractitionerId to the Practitioner lookup field")

print("\n" + "="*100)
