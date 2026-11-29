#!/usr/bin/env python3
"""Scrape Sydney Asian Brothel category listings from asianbrothels.com.au."""

from __future__ import annotations

import csv
import html as html_lib
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE = "https://asianbrothels.com.au/blog/category/brothels/sydney-brothel/"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)
ROOT = Path(__file__).resolve().parents[1]
OUT_JSON = ROOT / "sydney-asian-venues.json"
OUT_CSV = ROOT / "sydney-asian-venues.csv"

PHONE_RE = re.compile(
    r"(?:"
    r"\+?61[\s.-]?4[\d\s.-]{8,12}"  # +61 mobile
    r"|\+?61[\s.-]?\(?0?[2-478]\)?[\s.-]?\d{4}[\s.-]?\d{4}"  # +61 landline
    r"|0?4\d{2}[\s.-]?\d{3}[\s.-]?\d{3}"  # AU mobile
    r"|\(?0[2-478]\)?[\s.-]?\d{4}[\s.-]?\d{4}"  # AU landline
    r")"
)
HOURS_LINE_RE = re.compile(
    r"(?i)^\s*(?:opening\s*)?hours?\s*[:\-–]\s*(.+)$|"
    r"^\s*(?:trading|open(?:ing)?(?:\s*hours?)?)\s*[:\-–]\s*(.+)$|"
    r"^\s*(24\s*/?\s*7(?:\s*(?:hours?|open))?)\s*$|"
    r"^\s*((?:mon|tue|wed|thu|fri|sat|sun)[^\n]{0,80}(?:am|pm|\d)[^\n]{0,40})\s*$"
)
ADDRESS_RE = re.compile(r"(?i)^\s*address\s*[:\-–]\s*(.+)\s*$")
PHONE_LINE_RE = re.compile(r"(?i)^\s*phone\s*[:\-–]\s*(.+)\s*$")


def fetch(url: str, retries: int = 3) -> str:
    last_err: Exception | None = None
    for attempt in range(retries):
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-AU,en;q=0.9",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                status = getattr(resp, "status", 200)
                body = resp.read().decode("utf-8", "ignore")
                if status >= 400:
                    raise urllib.error.HTTPError(
                        url, status, f"HTTP {status}", resp.headers, None
                    )
                return body
        except urllib.error.HTTPError as err:
            last_err = err
            if err.code in {403, 429, 503}:
                raise RuntimeError(
                    f"Blocked or rate-limited fetching {url}: HTTP {err.code}. "
                    "Basic urllib fetch was rejected; try Playwright if needed."
                ) from err
            if err.code == 404:
                raise
            time.sleep(1.5 * (attempt + 1))
        except Exception as err:  # noqa: BLE001
            last_err = err
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")


def strip_tags(fragment: str) -> str:
    text = re.sub(r"<script[\s\S]*?</script>", " ", fragment, flags=re.I)
    text = re.sub(r"<style[\s\S]*?</style>", " ", text, flags=re.I)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = re.sub(r"</p>", "\n", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html_lib.unescape(text)
    text = re.sub(r"[ \t\f\v]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n", text)
    return text.strip()


def list_page_url(page: int) -> str:
    if page <= 1:
        return BASE
    return f"{BASE}page/{page}/"


def parse_listings(page_html: str) -> list[dict]:
    articles = re.findall(r"<article\b[^>]*>[\s\S]*?</article>", page_html, flags=re.I)
    rows: list[dict] = []
    for block in articles:
        title_m = re.search(
            r'<p class="h4-sidebar">\s*<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>',
            block,
            flags=re.I | re.S,
        )
        if not title_m:
            title_m = re.search(
                r'<a[^>]+href="(https://asianbrothels\.com\.au/blog/\d{4}/\d{2}/\d{2}/[^"]+/)"[^>]*>(.*?)</a>',
                block,
                flags=re.I | re.S,
            )
        if not title_m:
            continue
        detail_url = html_lib.unescape(title_m.group(1).strip())
        title = strip_tags(title_m.group(2))
        img_m = re.search(
            r'<img[^>]+src="([^"]+)"',
            block,
            flags=re.I,
        )
        thumb = html_lib.unescape(img_m.group(1).strip()) if img_m else None
        excerpt_m = re.search(
            r'<div class="entry-excerpt"[^>]*>([\s\S]*?)</div>',
            block,
            flags=re.I,
        )
        summary = strip_tags(excerpt_m.group(1)) if excerpt_m else None
        if summary:
            summary = summary.replace("…", "...").strip()
        rows.append(
            {
                "title": title or None,
                "thumbnail_url": thumb,
                "summary": summary or None,
                "detail_url": detail_url,
            }
        )
    return rows


def extract_detail(detail_html: str) -> dict:
    content_m = re.search(
        r'<div[^>]+class="[^"]*entry-content[^"]*"[^>]*>([\s\S]*?)(?:</div>\s*(?:<footer|<!--|#respond|</article)|$)',
        detail_html,
        flags=re.I,
    )
    content_html = content_m.group(1) if content_m else ""
    # Prefer body paragraphs before meta labels for description.
    paragraphs = [
        strip_tags(p)
        for p in re.findall(r"<p[^>]*>([\s\S]*?)</p>", content_html, flags=re.I)
    ]
    paragraphs = [p for p in paragraphs if p]

    lines = [ln.strip() for ln in strip_tags(content_html).split("\n") if ln.strip()]

    address = None
    phone = None
    hours = None
    for line in lines:
        am = ADDRESS_RE.match(line)
        if am and not address:
            address = am.group(1).strip() or None
            continue
        pm = PHONE_LINE_RE.match(line)
        if pm and not phone:
            candidate = pm.group(1).strip()
            found = PHONE_RE.search(candidate)
            phone = found.group(0).strip() if found else candidate or None
            continue
        hm = HOURS_LINE_RE.match(line)
        if hm and not hours:
            hours = next((g.strip() for g in hm.groups() if g), None)
            continue
        if not hours and re.search(r"(?i)\b24\s*/?\s*7\b", line):
            hours = "24/7"

    if not phone:
        # Fallback: any AU phone in content
        found = PHONE_RE.search("\n".join(lines))
        phone = found.group(0).strip() if found else None

    # Core description: first 1–2 narrative paragraphs without Address/Phone/Website labels
    desc_parts: list[str] = []
    for p in paragraphs:
        if ADDRESS_RE.match(p) or PHONE_LINE_RE.match(p):
            continue
        if re.match(r"(?i)^\s*(website|email|book(?:ing)?)\s*[:\-–]", p):
            continue
        if len(p) < 40:
            continue
        desc_parts.append(p)
        if len(desc_parts) >= 2:
            break
    description = " ".join(desc_parts).strip() if desc_parts else None
    if description and len(description) > 800:
        description = description[:797].rstrip() + "..."

    return {
        "address": address,
        "phone": phone,
        "hours": hours,
        "description": description,
    }


def discover_listings() -> list[dict]:
    collected: list[dict] = []
    seen: set[str] = set()
    page = 1
    while True:
        url = list_page_url(page)
        try:
            html = fetch(url)
        except urllib.error.HTTPError as err:
            if err.code == 404 and page > 1:
                break
            raise
        rows = parse_listings(html)
        if not rows:
            break
        new_count = 0
        for row in rows:
            key = row["detail_url"].rstrip("/")
            if key in seen:
                continue
            seen.add(key)
            collected.append(row)
            new_count += 1
        print(f"[list] page {page}: {len(rows)} cards ({new_count} new)", flush=True)
        # Stop if pagination has no next page link and we already got a short page
        has_next = bool(
            re.search(
                rf'href="[^"]*?/sydney-brothel/page/{page + 1}/?"',
                html,
                flags=re.I,
            )
        )
        if not has_next:
            break
        page += 1
        time.sleep(0.6)
    return collected


def write_outputs(rows: list[dict]) -> None:
    OUT_JSON.write_text(
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    fieldnames = [
        "title",
        "thumbnail_url",
        "summary",
        "detail_url",
        "address",
        "phone",
        "hours",
        "description",
    ]
    with OUT_CSV.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow({k: row.get(k) if row.get(k) is not None else "" for k in fieldnames})


def main() -> int:
    print(f"Scraping category: {BASE}", flush=True)
    try:
        listings = discover_listings()
    except RuntimeError as err:
        print(f"ERROR: {err}", file=sys.stderr)
        return 2

    results: list[dict] = []
    for i, item in enumerate(listings, 1):
        print(f"[detail] {i}/{len(listings)} {item['title']}", flush=True)
        record = {**item, "address": None, "phone": None, "hours": None, "description": None}
        try:
            detail_html = fetch(item["detail_url"])
            record.update(extract_detail(detail_html))
        except urllib.error.HTTPError as err:
            print(f"  ! detail HTTP {err.code}", flush=True)
        except Exception as err:  # noqa: BLE001
            print(f"  ! detail error: {err}", flush=True)
        results.append(record)
        time.sleep(0.5)

    write_outputs(results)
    with_address = sum(1 for r in results if r.get("address"))
    with_phone = sum(1 for r in results if r.get("phone"))
    with_hours = sum(1 for r in results if r.get("hours"))
    print("\n=== scrape summary ===")
    print(f"total venues collected: {len(results)}")
    print(f"with address: {with_address}")
    print(f"with phone: {with_phone}")
    print(f"with hours: {with_hours}")
    print(f"json: {OUT_JSON}")
    print(f"csv:  {OUT_CSV}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
