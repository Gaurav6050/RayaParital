import pandas as pd

try:
    print("Reading Clean CSV...")
    df1 = pd.read_csv('HealthcareProvider_Import_Data_Clean.csv', dtype=str)
    row1_list = df1[df1['Name'] == 'Kaelyn Crenshaw']
    if len(row1_list) > 0:
        row1 = row1_list.iloc[0]
        val1 = row1.get('Philosophy__c', 'COLUMN_MISSING')
        print(f"Clean Philosophy: '{val1}'")
    else:
        print("Kaelyn not found in Clean CSV")

    print("\nReading WithContacts CSV...")
    df2 = pd.read_csv('HealthcareProvider_Import_Data_WithContacts.csv', dtype=str)
    row2_list = df2[df2['Name'] == 'Kaelyn Crenshaw']
    if len(row2_list) > 0:
        row2 = row2_list.iloc[0]
        val2 = row2.get('Philosophy__c', 'COLUMN_MISSING')
        print(f"WithContacts Philosophy: '{val2}'")
    else:
        print("Kaelyn not found in WithContacts CSV")

except Exception as e:
    print(f"Error: {e}")
