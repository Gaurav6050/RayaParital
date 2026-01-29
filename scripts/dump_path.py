
import json

try:
    with open('c:/Users/gaura/OneDrive/Desktop/RayaPartial/RayaParital/api_docs.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    path_info = data['paths']['/api/patient-requests']['post']
    print(json.dumps(path_info, indent=2))

except Exception as e:
    print(f"Error: {e}")
