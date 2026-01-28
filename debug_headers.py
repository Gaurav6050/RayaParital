import pandas as pd

excel_file = r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx'
df = pd.read_excel(excel_file, sheet_name='Form Responses 1',  nrows=1)

with open('headers.txt', 'w', encoding='utf-8') as f:
    f.write("Index | Column Name\n")
    f.write("-" * 50 + "\n")
    for idx, col in enumerate(df.columns):
        f.write(f"{idx:3d} | {str(col)[:50]}\n")

