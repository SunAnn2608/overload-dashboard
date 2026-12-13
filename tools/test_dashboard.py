"""Optional smoke test (requires Playwright and installed Chromium).
Run from project root: python tools/test_dashboard.py
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_function("document.querySelectorAll('.panel').length === 4")
    assert page.locator('#stats .value').first.inner_text() == '40'
    page.locator('.panel .mark').first.click()
    assert page.locator('#stats .value').first.inner_text() == '20'
    page.locator('#reset').click()
    page.locator('[data-source=student]').click()
    assert page.locator('.bubble').count() == 25
    assert page.locator('.bubble').evaluate_all('(es) => es.reduce((n,e) => n + Number(e.dataset.count), 0)') == 843
    assert page.locator('.bubble').first.get_attribute('fill').startswith('url(#')
    n = page.locator('.bubble').last.get_attribute('data-count')
    page.locator('.bubble').last.click()
    assert page.locator('#stats .value').first.inner_text() == n
    page.select_option('select[name=type]', 'Distress (Negative Stress)')
    assert page.locator('#stats .value').first.inner_text() == '32'
    page.locator('[data-source=osmi]').click()
    page.select_option('select[name=year]', '2017')
    assert page.locator('#stats .value').first.inner_text() == '595'
    page.locator('[data-source=compare]').click()
    page.select_option('select[name=topic]', 'sleep')
    assert page.locator('.panel').count() == 4
    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('document.documentElement.scrollWidth') <= 390
    assert not errors, errors
    browser.close()
print('Dashboard checks passed.')
