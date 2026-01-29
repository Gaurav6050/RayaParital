
import json

try:
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/api_docs.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    schema = data['components']['schemas'].get('CreateRequestDto')
    
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/scripts/dto_full.txt', 'w', encoding='utf-8') as f:
        if schema:
            f.write(json.dumps(schema, indent=2))
        else:
            f.write("CreateRequestDto NOT FOUND")

except Exception as e:
    print(f"Error: {e}")
