"""Playwright smoke tests for the public Overload dashboard.
Run from project root: python tools/test_dashboard.py
Requires Playwright and Chromium.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
public_data = (root / "research-v4-data.js").read_text(encoding="utf-8")
builder_source = (root / "tools" / "build_research_v4_data.py").read_text(encoding="utf-8")
assert "W1-" not in public_data and "W2-" not in public_data
assert "W1-" not in builder_source and "W2-" not in builder_source
assert "transcript" not in public_data.lower()
url = (root / "issledovanie-dataseta.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    console_errors = []
    failed_requests = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
    page.on("requestfailed", lambda request: failed_requests.append(request.url))
    page.goto(url)
    page.wait_for_timeout(1500)
    assert page.locator(".panel").count() >= 5, {
        "page_errors": errors,
        "console_errors": console_errors,
        "filters": page.locator("#filters").inner_text(),
        "charts": page.locator("#charts").text_content(),
    }
    assert page.locator("#stats .value").first.inner_text() == "40"
    assert "12" in page.locator("#stats").inner_text()
    assert "LOO" in page.locator("#charts").text_content()
    own_text = page.locator("#charts").text_content().replace("\xa0", " ")
    assert "Возрастной профиль" in own_text
    assert "Устойчивость качественной кодировки" in own_text
    assert "Доступность пар качественных признаков" in own_text
    assert "r Пирсона" in own_text
    assert "NaN" not in own_text and "Infinity" not in own_text
    assert page.locator(".tab").count() == 4

    page.select_option('select[name="wave"]', "1")
    assert page.locator("#stats .value").first.inner_text() == "20"
    page.select_option('select[name="wave"]', "2")
    assert "Недостаточно данных" in page.locator("#charts").text_content()
    page.select_option('select[name="wave"]', "all")
    page.select_option('select[name="model"]', "B")
    assert "модель B" in page.locator("#charts").text_content()
    page.select_option('select[name="model"]', "both")
    page.select_option('select[name="sample"]', "LOO")
    assert "LOO" in page.locator("#charts").text_content()
    page.select_option('select[name="sample"]', "fit")
    assert "обучение" in page.locator("#charts").text_content()
    page.select_option('select[name="sample"]', "both")
    page.select_option('select[name="correlation"]', "spearman")
    assert "Спирмен" in page.locator("#charts").text_content()
    page.select_option('select[name="scenario"]', "lower")
    assert page.locator('select[name="scenario"]').input_value() == "lower"
    assert "12,758" in page.locator("#charts").text_content()
    assert "-0,187" in page.locator("#charts").text_content()
    page.select_option('select[name="scenario"]', "upper")
    assert "14,950" in page.locator("#charts").text_content()
    assert "-1,213" in page.locator("#charts").text_content()
    page.select_option('select[name="scenario"]', "mid")
    assert "13,854" in page.locator("#charts").text_content()
    page.locator("#reset").click()
    assert page.locator('select[name="wave"]').input_value() == "all"
    assert page.locator('select[name="correlation"]').input_value() == "pearson"
    assert page.locator('select[name="scenario"]').input_value() == "mid"
    assert page.locator('select[name="model"]').input_value() == "both"
    assert page.locator('select[name="sample"]').input_value() == "both"

    page.locator('[data-source="student"]').click()
    assert page.locator(".bubble").count() == 25
    assert page.locator(".bubble").evaluate_all(
        "(es) => es.reduce((n,e) => n + Number(e.dataset.count), 0)"
    ) == 843
    assert page.locator(".panel").count() >= 5, {"page_errors": errors, "charts": page.locator("#charts").text_content()}

    page.locator('[data-source="osmi"]').click()
    page.select_option('select[name="year"]', "2020")
    assert page.locator('select[name="year"]').input_value() == "2020"
    page.locator("#reset").click()
    assert page.locator('select[name="year"]').input_value() == "all"
    assert page.locator(".panel").count() >= 6
    assert "Парные ответы OSMI" in page.locator("#charts").text_content(), {"page_errors": errors, "charts": page.locator("#charts").text_content()}
    assert "Паспорт OSMI" in page.locator("#charts").text_content()

    page.locator('[data-source="compare"]').click()
    assert page.locator(".panel").count() >= 7
    compare_text = page.locator("#charts").text_content().replace("\xa0", " ")
    assert "Матрица сопоставимости источников" in compare_text
    assert "NaN" not in compare_text and "Infinity" not in compare_text
    validation_text = page.locator("#charts").text_content().replace("\xa0", " ")
    assert "Прогноз собственной нагрузки по возрасту" in validation_text
    assert "Средняя оценка Student по возрасту" in validation_text
    assert "Покрытие возрастов по источникам" in validation_text

    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth") <= 390
    assert not errors, errors
    assert not console_errors, console_errors
    assert not failed_requests, failed_requests

    # Regression check: the auxiliary descriptive-statistics page remains intact.
    aux_url = (Path(__file__).resolve().parents[1] / "opisatelnaya-statistika.html").as_uri()
    page.goto(aux_url)
    page.wait_for_timeout(800)
    assert page.locator(".panel").count() >= 4
    assert not errors, errors
    assert not console_errors, console_errors
    assert not failed_requests, failed_requests

    # Main landing page and its existing intro transition still load.
    home_url = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
    page.goto(home_url)
    page.wait_for_timeout(800)
    assert page.locator("body").is_visible()
    assert not errors, errors
    assert not console_errors, console_errors
    assert not failed_requests, failed_requests
    browser.close()
print("Dashboard v4 smoke checks passed.")
