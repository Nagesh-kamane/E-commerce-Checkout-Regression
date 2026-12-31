"""Compare the two builds via the browser. Each run uses a local, temporary server."""

from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import csv, shutil


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(Path("index.html").read_bytes())


def check():
    with open("checkout.csv", newline="", encoding="utf8") as f:
        cases = list(csv.DictReader(f))
    http = HTTPServer(("127.0.0.1", 0), Handler)
    Thread(target=http.serve_forever, daemon=True).start()
    records = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        p = browser.new_page(viewport={"width": 1240, "height": 920})
        p.set_default_timeout(3000)
        p.goto("http://127.0.0.1:%d/" % http.server_port)
        p.screenshot(path="preview.png", full_page=True)
        for build in ("old", "new"):
            p.click("#" + build)
            failed = []
            for i, case in enumerate(cases):
                p.locator(".item").nth(i).click()
                p.fill("#qty", case["quantity"])
                p.fill("#promo", case["promo"])
                p.click("form button")
                observed = p.inner_text("#actual").removeprefix("₹")
                passed = observed == case["expected"]
                if not passed:
                    failed.append(case["id"])
                records.append(
                    dict(build=build, **case, observed=observed, passed=passed)
                )
            print(build, len(cases) - len(failed), "passed, failures", failed)
            assert failed == (["C08", "C11", "C14", "C15"] if build == "old" else [])
        for w in (375, 768, 1200):
            p.set_viewport_size(dict(width=w, height=760))
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        browser.close()
    http.shutdown()
    http.server_close()
    with open("ui_results.csv", "w", newline="", encoding="utf8") as f:
        out = csv.DictWriter(f, fieldnames=list(records[0]))
        out.writeheader()
        out.writerows(records)


if __name__ == "__main__":
    check()
