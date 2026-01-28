import pandas as pd

excel_file = r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx'
df = pd.read_excel(excel_file, sheet_name='Form Responses 1')

# Get headers
headers = df.columns.tolist()

# Get first row values
row = df.iloc[0]

with open('diagnosis_output.txt', 'w', encoding='utf-8') as f:
    f.write(f"{'Index':<5} | {'Header':<50} | {'Value'}\n")
    f.write("-" * 100 + "\n")

    for i in range(min(52, len(headers))):
        header_str = str(headers[i])[:50]
        val_str = str(row.iloc[i])
        # Truncate value for display
        if len(val_str) > 100:
            val_str = val_str[:100] + "..."
        f.write(f"{i:<5} | {header_str:<50} | {val_str}\n")
