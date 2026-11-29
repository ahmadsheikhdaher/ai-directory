"""Optional source extraction. Requires pdfplumber; not used by the website/build.

Run with the bundled Python interpreter or any Python with pdfplumber available:
  python scripts/extract-pdf.py
Then: node scripts/create-data.mjs
Arabic raster descriptions are preserved in create-data.mjs by visual transcription.
"""
import json
from pathlib import Path

import pdfplumber

root = Path(__file__).resolve().parent.parent
output = root / 'artifacts'
output.mkdir(exist_ok=True)
with pdfplumber.open(root / 'X_AI_Directory_AR.pdf') as document:
    pages = [
        {'page': index + 1, 'text': page.extract_text(), 'links': page.hyperlinks}
        for index, page in enumerate(document.pages)
    ]
(output / 'pdf-extraction.json').write_text(
    json.dumps(pages, ensure_ascii=False, indent=2, default=str), encoding='utf-8'
)
(output / 'pdf-text.txt').write_text(
    '\n'.join(f"PAGE {page['page']}\n{page['text']}" for page in pages), encoding='utf-8'
)
print(f'Extracted {len(pages)} pages; Arabic image text requires visual review.')
