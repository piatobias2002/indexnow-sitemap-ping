# indexnow-sitemap-ping

![indexnow-sitemap-ping](docs/social-preview.png)

[![tests](https://github.com/piatobias2002/indexnow-sitemap-ping/actions/workflows/test.yml/badge.svg)](https://github.com/piatobias2002/indexnow-sitemap-ping/actions/workflows/test.yml) ![license](https://img.shields.io/badge/license-MIT-c4b5fd) ![dependencies](https://img.shields.io/badge/dependencies-none-c4b5fd)

Tells Bing (and the other IndexNow search engines) about every page in your sitemap, then again every Monday, so new and changed pages are crawled in days instead of weeks. Google Apps Script, no server.

## Why

A new site can wait weeks for Bing to find its pages. IndexNow lets a site announce its pages directly. This runs for the Tobias Tutorial Center websites, including a 778-page worksheet library.

## How it works

```mermaid
flowchart LR
  A[Weekly trigger<br/>Monday 9:00] --> B[Read sitemap.xml<br/>or sitemap index]
  B --> C[Keep only this site's pages<br/>remove duplicates]
  C --> D[Batches of 9,000]
  D --> E[api.indexnow.org]
  E --> F[Log: sent N pages,<br/>answer 200 / 202 / 403]
```

## Edge cases handled

- Sitemap indexes are followed one level deep.
- Pages from other domains (including look-alikes such as `example.com.evil.net`) are never sent.
- Duplicates across sitemaps are removed.
- Large sitemaps are split into requests below the 10,000-URL limit.
- A 403 answer is explained in the log: the key file is not reachable yet.
- Missing settings stop with a plain-English message; a missing sitemap sends nothing.
- Running `setup()` twice still leaves exactly one weekly trigger.

## Tests

```
node test/run.js
```
8 checks: full send with key location, foreign pages filtered, sitemap index and duplicates, batching of 20,000 pages, 403 message, missing settings, missing sitemap, single trigger.

## Setup

1. Make a key (any 32 letters and numbers) and upload `<key>.txt`, containing only the key, to your website's root.
2. Script properties: `SITE` = `https://your-site.com`, `INDEXNOW_KEY` = the key.
3. Run `setup()`. The log should say "answer 200" or "answer 202".

## Limits

Google does not use IndexNow. Submit the same sitemap in Google Search Console.

[Changelog](CHANGELOG.md) · MIT License · by [Josepia Tobias](https://josepiatobias.com), Systems Architect
