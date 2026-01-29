
import json

try:
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/api_docs.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    schemas = data.get('components', {}).get('schemas', {})
    
    target_schemas = [
        'CreatePatientDto', 
        'CreatePatientInsuranceDto', 
        'Provider', 
        'CreatePackageDto',
        'CreateSessionDto'
    ]
    
    for schema_name in target_schemas:
        if schema_name in schemas:
            print(f"--- {schema_name} ---")
            properties = schemas[schema_name].get('properties', {})
            for prop, details in properties.items():
                print(f"{prop}: {details.get('type')} ({details.get('description', '')})")
            print("\n")
        else:
            print(f"--- {schema_name} NOT FOUND ---\n")

except Exception as e:
    print(f"Error: {e}")
