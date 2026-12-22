from pathlib import Path
import shutil, zipfile
from openpyxl import Workbook
from openpyxl.styles import Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
BUILD, DIST = ROOT / "product" / "build", ROOT / "product" / "dist"
ICS = ROOT / "dist" / "downloads" / "eu-ai-act-deadlines-2026-2028.ics"
NAVY, RED, WHITE = "0F172A", "DC2626", "FFFFFF"
THIN = Side(border_style="thin", color="CBD5E1")
GRID = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

def make_register(out: Path, brand="AIRegReady"):
    wb = Workbook(); ws = wb.active; ws.title = "AI Inventory Register"
    ws.merge_cells("A1:H1"); c = ws.cell(1, 1, f"{brand} — EU AI Act System Inventory & Risk Register")
    c.fill = PatternFill("solid", fgColor=NAVY); c.font = Font(size=14, bold=True, color=WHITE)
    for i, h in enumerate(["AI System Name", "Department", "Vendor / Model", "Risk Tier", "Art. 50 Disclosure?", "Human Oversight Owner", "Annex III Due", "Status"], 1):
        cell = ws.cell(3, i, h); cell.fill = PatternFill("solid", fgColor=RED); cell.font = Font(bold=True, color=WHITE); cell.border = GRID
    rows = [("Website Support Chatbot (Example)", "Support", "LLM API", "Transparency (Art. 50)", "Yes — banner live", "Head of CX", "N/A", "Compliant"),
            ("CV Screening Filter (Example)", "HR", "ATS Add-on", "High-Risk (Annex III)", "Yes", "HR Director", "2027-12-02", "In Review")]
    for r, row in enumerate(rows, 4):
        for col, v in enumerate(row, 1): ws.cell(r, col, v).border = GRID
    for r in range(6, 25):
        for col in range(1, 9): ws.cell(r, col, "").border = GRID
    for i, w in enumerate([28, 14, 16, 22, 18, 22, 14, 14], 1): ws.column_dimensions[get_column_letter(i)].width = w
    wb.save(out)

def zip_dir(src, dst):
    DIST.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(src.rglob("*")):
            if f.is_file(): zf.write(f, arcname=f.relative_to(src))

def main():
    if BUILD.exists(): shutil.rmtree(BUILD)
    t1, t2 = BUILD / "t1", BUILD / "t2"; t1.mkdir(parents=True); t2.mkdir(parents=True)
    make_register(t1 / "EU-AI-Act-System-Inventory-Register.xlsx")
    (t1 / "Internal-Staff-AI-Usage-and-Literacy-Policy.html").write_text("<!DOCTYPE html><html><head><meta charset='utf-8'><title>Staff AI Policy</title></head><body style='font-family:Arial;max-width:780px;margin:32px auto;padding:0 20px;'><h1>Internal Staff AI Usage &amp; Literacy Policy (Art. 4)</h1><p>Customize company name and effective date. Covers approved tools, PII redaction, human review &amp; prohibited practices (Art. 5).</p></body></html>", encoding="utf-8")
    (t1 / "Article-50-Disclosure-Templates.md").write_text("# Article 50 AI Disclosure Templates\n\n## Chatbot Banner\n\"You are chatting with an AI assistant powered by [Company]. Type 'agent' anytime to reach a human.\"\n\n## Synthetic Media Label\n\"Created with AI assistance and reviewed by our editorial team.\"\n", encoding="utf-8")
    if ICS.exists(): shutil.copy2(ICS, t1 / "eu-ai-act-deadlines-2026-2028.ics")
    zip_dir(t1, DIST / "AIRegReady-SME-EU-AI-Act-Compliance-Kit.zip")

    make_register(t2 / "Client-AI-Inventory-Register-Unbranded.xlsx", "Your Consultancy")
    (t2 / "5-Client-EU-AI-Act-Outreach-Scripts.md").write_text("# 5 B2B Client Readiness Email Scripts\n\n## 1. Art. 50 Transparency Audit\n## 2. Annex III HR/Credit Scoping\n## 3. SME Penalty Cap Briefing\n## 4. Board AI Literacy Workshop Offer\n## 5. Retainer Check-In\n", encoding="utf-8")
    (t2 / "LICENSE-UNLIMITED-CLIENT-USE.txt").write_text("Unlimited-client white-label licence for DPOs, agencies & compliance consultants.\n", encoding="utf-8")
    zip_dir(t2, DIST / "AIRegReady-Agency-DPO-WhiteLabel-Toolkit.zip")
    print("Built 2 AIRegReady product archives.")

if __name__ == "__main__": main()
