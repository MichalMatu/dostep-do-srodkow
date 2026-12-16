"""Browser acceptance for the static MVP. Requires Playwright (Python) and Chromium."""
from pathlib import Path
from subprocess import Popen, check_output
from shutil import which
from urllib.request import urlopen
import os
import socket
import time

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
url = f"http://127.0.0.1:{port}/"
process = Popen(["node", str(ROOT / "scripts/serve.mjs")], env={**os.environ, "PORT": str(port)})
try:
    for _ in range(50):
        try:
            with urlopen(url, timeout=.2) as response:
                assert response.status == 200
            break
        except OSError:
            time.sleep(.1)
    else:
        raise RuntimeError("Preview server did not start")

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            args=["--no-sandbox"],
        )
        expected = ["Ustal zakres ograniczenia", "Sprawdź, której operacji dotyczy problem",
                    "Sprawdź, kto wskazany jest w zawiadomieniu", "Zgłoś podejrzenie oszustwa od razu",
                    "Zacznij od prośby o wyjaśnienie"]
        for width in [320, 390, 768, 1440]:
            context = browser.new_context(viewport={"width": width, "height": 900}, accept_downloads=True)
            page = context.new_page()
            remote = []
            errors = []
            page.on("request", lambda req: remote.append(req.url) if not req.url.startswith(url) else None)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.goto(url)
            expect(page.get_by_role("heading", level=1)).to_be_visible()
            assert not page.get_by_text("wersja demonstracyjna", exact=False).count()
            assert not page.get_by_text("prototyp", exact=False).count()
            assert not page.locator("main > .intro").count()
            expect(page.get_by_role("group", name="Co nie działa?")).to_be_visible()
            if width <= 390:
                expect(page.locator(".urgent-entry a")).to_be_visible()
                assert page.get_by_role("radio", name="Nie wiem, co dokładnie zablokowano").bounding_box()["y"] < 480
            expect(page.get_by_text("Nie wpisuj", exact=False)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
            page.get_by_role("button", name="Pokaż, co zrobić").click()
            expect(page.get_by_role("heading", name="Co nie działa?")).to_be_visible()
            for i, (symptom, heading) in enumerate(zip(["account", "payment", "authority", "fraud", "unknown"], expected)):
                item = page.locator(f'#symptoms input[type="radio"][value="{symptom}"]')
                item.check()
                page.get_by_role("button", name="Pokaż, co zrobić").click()
                expect(page.get_by_role("heading", name=heading)).to_be_focused()
                assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
                if i < len(expected) - 1:
                    page.get_by_role("button", name="Wstecz").click()
                    expect(item).to_be_checked()
            page.get_by_role("radio", name="Reklamację").check()
            page.locator("#extra-topics summary").click()
            page.get_by_role("checkbox", name="Saldo różni się od kwoty dostępnej").check()
            page.get_by_text("Dodaj krótką notatkę do szkicu", exact=False).click()
            page.locator("#notes").fill("Test syntetyczny: <img src=outside.invalid>.")
            page.get_by_role("button", name="Przygotuj pismo").click()
            expect(page.get_by_role("heading", name="Sprawdź szkic przed wysłaniem")).to_be_focused()
            value = page.locator("#draft").input_value()
            assert "Saldo i dostępne środki:" in value
            assert "Dokumenty, o które poprosił bank:" not in value
            assert "Reklamacja" in value and "<img src=outside.invalid>" in value
            page.locator("#draft").fill("Treść testowa — bez danych.")
            page.get_by_role("button", name="Wstecz").click()
            page.get_by_role("button", name="Przygotuj pismo").click()
            expect(page.locator("#draft")).to_have_value("Treść testowa — bez danych.")
            assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
            with page.expect_download() as downloaded:
                page.get_by_role("button", name="Pobierz plik TXT").click()
            assert downloaded.value.suggested_filename == "pismo-do-instytucji.txt"
            assert Path(downloaded.value.path()).read_text() == "Treść testowa — bez danych."
            context.grant_permissions(["clipboard-read", "clipboard-write"])
            page.get_by_role("button", name="Kopiuj tekst").click()
            expect(page.get_by_role("status")).to_have_text("Skopiowano treść pisma.")
            assert page.evaluate("navigator.clipboard.readText()") == "Treść testowa — bez danych."
            page.get_by_role("button", name="Wyczyść i zacznij od nowa").click()
            expect(page.locator('#symptoms input[type="radio"]:checked')).to_have_count(0)
            expect(page.locator("#notes")).to_have_value("")
            expect(page.locator("#draft")).to_have_value("")
            page.get_by_role("radio", name="Nie wiem, co dokładnie zablokowano").check()
            page.get_by_role("button", name="Pokaż, co zrobić").click()
            page.get_by_role("button", name="Przygotuj pismo").click()
            page.locator("#draft").fill("Nie zachowuj tego.")
            page.reload()
            expect(page.locator("#draft")).to_have_value("")
            expect(page.locator('#symptoms input[type="radio"]:checked')).to_have_count(0)
            assert page.evaluate("localStorage.length + sessionStorage.length") == 0
            assert not remote, remote
            assert not errors, errors
            if os.environ.get("SCREENSHOT_DIR"):
                target = Path(os.environ["SCREENSHOT_DIR"])
                target.mkdir(parents=True, exist_ok=True)
                page.evaluate("window.scrollTo(0, 0)")
                page.mouse.move(0, 0)
                page.screenshot(path=str(target / f"home-{width}.png"))
            context.close()
            print(f"PASS {width}px: five routes, keyboard focus, no overflow, export, privacy, reset")
        page = browser.new_page(java_script_enabled=True)
        page.add_init_script('Object.defineProperty(navigator, "clipboard", {value: undefined})')
        page.goto(url)
        page.get_by_role("radio", name="Nie wiem, co dokładnie zablokowano").focus()
        page.keyboard.press("Space")
        page.get_by_role("button", name="Pokaż, co zrobić").press("Enter")
        page.get_by_role("button", name="Przygotuj pismo").press("Enter")
        page.get_by_role("button", name="Kopiuj tekst").press("Enter")
        expect(page.get_by_role("status")).to_contain_text("Tekst zaznaczony")
        expect(page.locator("#draft")).to_be_focused()
        assert page.locator("#draft").evaluate("(el) => el.selectionEnd === el.value.length")
        page.close()
        page = browser.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
        page.goto(url)
        page.get_by_role("link", name="Mam odpowiedź banku").click()
        follow_button = page.get_by_role("button", name="Przygotuj prośbę o uzupełnienie")
        follow_button.click()
        expect(page.locator("#follow-status")).to_contain_text("przynajmniej jedną kwestię")
        expect(page.get_by_role("checkbox", name="Zakres ograniczenia")).to_be_focused()
        page.get_by_role("checkbox", name="Następny krok").check()
        follow_button.click()
        expect(page.get_by_role("heading", name="Sprawdź szkic przed wysłaniem")).to_be_focused()
        draft = page.locator("#draft")
        assert "numer poprzedniej sprawy" in draft.input_value()
        assert "Następny krok:" in draft.input_value()
        assert "Zakres ograniczenia:" not in draft.input_value()
        draft.fill("Edytowany szkic uzupełnienia.")
        page.get_by_role("button", name="Wróć do odpowiedzi banku").click()
        follow_button.click()
        expect(draft).to_have_value("Edytowany szkic uzupełnienia.")
        with page.expect_download() as downloaded:
            page.get_by_role("button", name="Pobierz plik TXT").click()
        assert downloaded.value.suggested_filename == "uzupelnienie-odpowiedzi.txt"
        assert Path(downloaded.value.path()).read_text() == "Edytowany szkic uzupełnienia."
        page.get_by_role("button", name="Wróć do odpowiedzi banku").click()
        page.get_by_role("checkbox", name="Zakres ograniczenia").check()
        page.once("dialog", lambda dialog: dialog.dismiss())
        follow_button.click()
        expect(draft).to_have_value("Edytowany szkic uzupełnienia.")
        page.close()
        print("PASS follow-up: validation, exact missing item, TXT, preserve edits, cancel replacement")
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.add_init_script('window.print = () => { window.printAsked = true; };')
        page.goto(url)
        page.get_by_role("radio", name="Nie wiem, co dokładnie zablokowano").check()
        page.get_by_role("button", name="Pokaż, co zrobić").click()
        page.get_by_role("button", name="Przygotuj pismo").click()
        draft = page.locator("#draft")
        draft.fill("")
        page.get_by_role("button", name="Drukuj pismo").click()
        expect(page.get_by_role("status")).to_contain_text("przed wydrukiem")
        assert not page.evaluate("window.printAsked === true")
        sample = "Treść pisma testowego.\n" + ("Wielostronicowy wiersz tekstu.\n" * 130) + "Koniec pisma."
        draft.fill(sample)
        page.get_by_role("button", name="Drukuj pismo").click()
        assert page.evaluate("window.printAsked") is True
        expect(page.locator("#print-letter")).to_be_hidden()
        page.emulate_media(media="print")
        expect(page.locator("#print-letter")).to_be_visible()
        assert page.locator("#print-letter").text_content() == sample
        expect(page.locator("#main")).to_be_hidden()
        expect(page.locator(".mast")).to_be_hidden()
        pdf = page.pdf()
        assert len(pdf) > 10000
        if which("pdftotext"):
            extracted = check_output(["pdftotext", "-layout", "-", "-"], input=pdf).decode()
            assert "Treść pisma testowego." in extracted and "Koniec pisma." in extracted
            assert "Podejrzewasz oszustwo" not in extracted and "Pobierz plik TXT" not in extracted
            assert extracted.count("Wielostronicowy wiersz tekstu.") == 130
            assert extracted.count("\f") >= 2
        page.evaluate("window.dispatchEvent(new Event('afterprint'))")
        assert page.locator("#print-letter").text_content() == ""
        assert not page.evaluate("document.body.classList.contains('print-letter-only')")
        page.close()
        print("PASS print: empty validation, edited text, print-only layout, multi-page PDF, cleanup")
        page = browser.new_page(java_script_enabled=False)
        page.goto(url)
        expect(page.get_by_text("Do działania kreatora potrzebny jest JavaScript.", exact=False)).to_be_visible()
        expect(page.get_by_role("link", name="Rzecznik Finansowy: jak złożyć reklamację")).to_be_visible()
        page.close()
        print("PASS keyboard flow, denied clipboard fallback and JavaScript-disabled source links")
        browser.close()
finally:
    process.terminate()
    process.wait(timeout=10)
