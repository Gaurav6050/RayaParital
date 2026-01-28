import openpyxl
from docx import Document
import json

# Read Excel file
output = []
output.append("=" * 100)
output.append("EXCEL FILE - RAYA DOULA CERTIFICATION FORM (RESPONSES)")
output.append("=" * 100)

wb = openpyxl.load_workbook(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Raya Doula Certification Form (Responses) (1).xlsx')
output.append(f"\nAvailable sheets: {wb.sheetnames}\n")

# Get the first sheet (likely the form responses)
ws = wb.active
sheet_name = wb.sheetnames[0]

output.append(f"Reading sheet: '{sheet_name}'\n")
output.append("=" * 100)
output.append("FORM FIELD COLUMNS")
output.append("=" * 100)

columns = []
for i, cell in enumerate(ws[1], 1):
    if cell.value:
        columns.append(f"{i}. {cell.value}")

for col in columns:
    output.append(col)

# Read Word document
output.append("\n\n" + "=" * 100)
output.append("SALESFORCE FIELDS FOR HEALTH CLOUD DOCUMENTATION")
output.append("=" * 100)

doc = Document(r'c:\Users\gaura\OneDrive\Desktop\RayaPartial\RayaParital\Salesforce Fields For Health Cloud.docx')

output.append("\nDocument Paragraphs:")
output.append("-" * 100)
for para in doc.paragraphs:
    if para.text.strip():
        output.append(para.text)

if doc.tables:
    output.append("\n\n" + "=" * 100)
    output.append("TABLES IN DOCUMENT")
    output.append("=" * 100)
    for idx, table in enumerate(doc.tables):
        output.append(f"\n--- Table {idx + 1} ---")
        for row_idx, row in enumerate(table.rows):
            row_text = " | ".join([cell.text.strip() for cell in row.cells])
            output.append(f"Row {row_idx + 1}: {row_text}")

# Write to file with UTF-8 encoding
with open('analysis_output.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(output))

print("Analysis complete! Output saved to analysis_output.txt")
print(f"\nTotal form columns: {len(columns)}")
