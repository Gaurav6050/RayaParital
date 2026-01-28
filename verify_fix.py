import pandas as pd

df = pd.read_csv('HealthcareProvider_Import_Data_WithContacts.csv', dtype=str)
if 'Kamill Haynes' in df['Name'].values:
    row = df[df['Name'] == 'Kamill Haynes'].iloc[0]
    print("Name:", row['Name'])
    print("Philosophy:", row['Philosophy__c'])
    print("Hourly Rate:", row['Hourly_Rate__c'])
    print("Population Experience:", row['Population_Experience__c'])
    print("Specialties:", row['Specialties__c'])
    print("Doula Care Type:", row['Doula_Care_Type__c'])

else:
    print("Kamill Haynes not found")
