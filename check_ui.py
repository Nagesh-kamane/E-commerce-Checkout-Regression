"""Compare the two builds via the browser. Each run uses a local, temporary server."""

import csv
import json
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check():
    with open("checkout.csv", newline="", encoding="utf8") as f:
        cases = list(csv.DictReader(f))
    handler = partial(Handler, directory=str(Path(__file__).resolve().parent))
    http = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    Thread(target=http.serve_forever, daemon=True).start()
    records = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        p = browser.new_page(viewport={"width": 1380, "height": 950})
        p.set_default_timeout(6000)
        errors = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.goto("http://127.0.0.1:%d/" % http.server_port)
        p.wait_for_selector("#actual")
        p.evaluate("document.fonts.ready")
        assert p.evaluate("[...document.fonts].filter(f => f.status === 'loaded').length") == 4
        assert p.inner_text("#actual") == "₹549"
        p.screenshot(path="preview.png", full_page=True)
        p.click('[aria-label="Next page"]')
        assert p.inner_text("#range").startswith("9–16")
        p.click('[aria-label="Previous page"]')
        p.click("#sort")
        assert p.inner_text(".item .code") == "C01"
        p.click("#sort")
        assert p.inner_text(".item .code") == "C16"
        p.click("#sort")
        p.click("#issue")
        p.click('[data-case="C14"]')
        assert p.inner_text("#actual") == "₹499"
        p.click('[data-view="rules"]')
        p.click('#R2 [data-case="C08"]')
        p.click('[aria-label="Increase quantity"]')
        assert p.inner_text("#actual") == "₹750"
        p.click("#reset")
        assert p.inner_text("#actual") == "₹549"
        p.fill("#search", "missing case")
        p.click("#clear")
        assert p.locator(".item").count() == 8
        for build in ("old", "new"):
            p.click("#" + build)
            failed = []
            for case in cases:
                p.fill("#search", case["id"])
                p.locator(".item").click()
                p.fill("#qty", case["quantity"])
                p.fill("#promo", case["promo"])
                p.click('form button[type="submit"]')
                observed = p.inner_text("#actual").removeprefix("₹")
                passed = observed == case["expected"]
                if not passed:
                    failed.append(case["id"])
                records.append(
                    dict(build=build, **case, observed=observed, passed=passed)
                )
            print(build, len(cases) - len(failed), "passed, failures", failed)
            assert failed == (["C08", "C11", "C14", "C15"] if build == "old" else [])
        p.fill("#search", "")
        # A custom coupon exposes the interaction between both original bugs.
        p.click("#old")
        p.fill("#qty", "2")
        p.fill("#promo", "save10")
        p.click('form button[type="submit"]')
        assert p.inner_text("#actual") == "Invalid coupon"
        p.click("#new")
        assert p.inner_text("#actual") == "₹450"
        assert p.input_value("#promo") == "save10"
        with p.expect_download() as download:
            p.click("#report")
        report = json.loads(download.value.path().read_text())
        assert report["corrected"] == {
            "subtotal": 500,
            "shipping": 0,
            "discount": 50,
            "result": "450",
        }
        assert report["expected"] is None
        p.click("#old")
        p.select_option("#filter", "fail")
        assert p.locator(".item").count() == 4
        with p.expect_download() as download:
            p.click("#export")
        with download.value.path().open(encoding="utf8", newline="") as f:
            data = list(csv.DictReader(f))
        assert len(data) == len(cases) and data[7]["actual"] == "549"
        p.select_option("#filter", "all")
        p.click("#run")
        assert p.inner_text("#toast") == "12 of 16 tests passed"
        p.reload()
        p.wait_for_selector("#actual")
        for w in (320, 375, 390, 600, 768, 901, 1024, 1200, 1440):
            p.set_viewport_size(dict(width=w, height=844))
            for view in ("defects", "rules", "suite"):
                p.click(f'[data-view="{view}"]')
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), (w, view)
            if w == 390:
                p.evaluate("window.scrollTo(0, 0)")
                p.screenshot(path="mobile.png", full_page=True)
                p.click('[data-id="C11"]')
                assert p.inner_text("#actual") == "Invalid coupon"
                p.click("#case-new")
                assert p.inner_text("#actual") == "₹675"
                assert p.get_attribute("#new", "aria-pressed") == "true"
                p.click("#back")
        assert not errors, errors
        browser.close()
    http.shutdown()
    http.server_close()
    with open("ui_results.csv", "w", newline="", encoding="utf8") as f:
        out = csv.DictWriter(f, fieldnames=list(records[0]))
        out.writeheader()
        out.writerows(records)


if __name__ == "__main__":
    check()
