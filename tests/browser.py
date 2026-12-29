"""Optional offline UI regression check. See tests/README.md for setup."""

import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ENTRY = (ROOT / 'index.html').as_uri()


def sample(key):
    source = ROOT / 'projects' / (key + '.json')
    return json.loads(source.read_text(encoding='utf-8'))['titler']


def open_editor(browser, problems, url=ENTRY, **options):
    page = browser.new_page(offline=True, **options)
    page.on('pageerror', lambda error: problems.append(str(error)))
    page.on('request', lambda req: problems.append(req.url)
            if req.url.startswith(('http:', 'https:')) else None)
    page.goto(url)
    page.wait_for_selector('body[data-ready=true]')
    assert not page.evaluate('dlg.open')
    return page


def desktop(browser, problems):
    page = open_editor(browser, problems, viewport={'width': 1360, 'height': 960})
    assert page.evaluate('lang') == 'en'
    assert page.evaluate('S') == sample('about-roll')
    assert page.evaluate('frame > 0 && !oversize() && !playing')
    page.locator('textarea').first.fill('Local test · こんにちは · Cześć')
    edited = page.evaluate('[S,frame]')
    for locale in ['pl', 'en']:
        page.select_option('#language', locale)
        assert page.evaluate('document.documentElement.lang') == locale
        assert page.evaluate('[S,frame]') == edited
        page.click('#help')
        assert page.evaluate("dlg.textContent.includes('PLUGE')")
        page.keyboard.press('Escape')

    samples = page.locator('[data-sample]').evaluate_all('a => a.map(x => x.dataset.sample)')
    assert samples == [key for key in page.evaluate('Object.keys(bundledProjects)') if key != 'about-roll']
    for key in samples:
        page.click('#project')
        page.click('#demos')
        page.click('[data-sample="' + key + '"]')
        assert page.evaluate('S') == sample(key)
        page.click('#undo')
        assert page.evaluate('[S,frame]') == edited
        page.click('#redo')
        assert page.evaluate('S') == sample(key)
        page.click('#undo')

    page.click('#project')
    page.click('#reset')
    page.click('#resetOk')
    assert page.evaluate('S') == sample('about-roll')
    for index in range(page.locator('.preset').count()):
        page.click(f'.preset[data-index="{index}"]')
        assert page.evaluate('S.chosen') == index
    page.click('#export')
    page.wait_for_selector('#format')
    assert page.locator('#format option[value="alpha"]').count() == 1
    page.close()


def mobile(browser, problems):
    url = ENTRY + '?project=various-alphabets&lang=pl'
    page = open_editor(browser, problems, url, is_mobile=True, has_touch=True,
                       viewport={'width': 390, 'height': 844})
    assert page.evaluate('lang') == 'pl'
    assert page.evaluate('S') == sample('various-alphabets')
    for width in [320, 390, 768]:
        page.set_viewport_size({'width': width, 'height': 844})
        for locale in ['en', 'pl']:
            page.select_option('#language', locale)
            for tab in ['text', 'motion', 'clip', 'bg', 'fx']:
                page.tap(f'[data-tab="{tab}"]')
                assert page.evaluate('document.documentElement.scrollWidth') <= width, (width, locale, tab)
                assert page.evaluate('panel.scrollWidth <= panel.clientWidth + 2'), (width, locale, tab)
    page.tap('#project')
    page.tap('#demos')
    page.tap('[data-sample="pal_late-1980s-cg_vhs"]')
    assert page.evaluate('S.system') == 'pal'
    page.close()


if __name__ == '__main__':
    errors = []
    with sync_playwright() as pw:
        app = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                 args=['--disable-gpu', '--disable-webgl'])
        try:
            desktop(app, errors)
            mobile(app, errors)
        finally:
            app.close()
    assert not errors, errors
    print('Offline desktop and touch checks passed.')
