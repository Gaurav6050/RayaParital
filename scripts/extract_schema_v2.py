
import json

try:
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/api_docs.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    schemas = data.get('components', {}).get('schemas', {})
    
    # List of schemas to inspect
    targets = [
        'CreatePatientDto', 
        'CreatePatientInsuranceDto', 
        'CreateRequestDto' # For Matching Request
    ]
    
    for name in targets:
        if name in schemas:
            print(f"\n=== {name} ===")
            props = schemas[name].get('properties', {})
            for key, val in props.items():
                # Print key and type, handle nested $ref or items
                p_type = val.get('type', 'object')
                desc = val.get('description', '')
                print(f" - {key}: {p_type}   // {desc}")
        else:
            print(f"\n=== {name} NOT FOUND ===")

except Exception as e:
    print(f"Error: {e}")
