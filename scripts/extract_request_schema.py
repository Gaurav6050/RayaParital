
import json

try:
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/api_docs.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # 1. Find the Ref
    try:
        req_body = data['paths']['/api/patient-requests']['post']['requestBody']
        schema_ref = req_body['content']['application/json']['schema']['$ref']
        schema_name = schema_ref.split('/')[-1]
        print(f"Target Schema: {schema_name}")
        
        # 2. Print Schema
        schema = data['components']['schemas'].get(schema_name)
        if schema:
            print(f"\n=== {schema_name} ===")
            for prop, details in schema.get('properties', {}).items():
                print(f" - {prop}: {details.get('type')} // {details.get('description', '')}")
        else:
            print("Schema definition not found.")
            
    except KeyError as e:
        print(f"Path lookup failed: {e}")

except Exception as e:
    print(f"Error: {e}")
