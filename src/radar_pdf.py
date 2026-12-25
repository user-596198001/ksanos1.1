"""Print the radar technical document (written by radar_page.py) to PDF. Run after changing it:  python3 radar_pdf.py <site folder>"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto('file:///tmp/radar-doc.html'); g.pdf(path=sys.argv[1] + '/radar/ESP32-radar-technical-document.pdf', format='Letter', prefer_css_page_size=True, print_background=True); b.close()
