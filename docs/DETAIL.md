# Paper skills: citations and literature lookup

This local DeepSeek Harness plugin brings two audited K-Dense skills into DSH's native skill registry. It contains no background service and has no external JavaScript dependencies.

## What it adds

- **`citation-management`** turns a DOI into BibTeX, searches OpenAlex and PubMed, extracts and formats metadata, and checks BibTeX citations. Its Python scripts include the requests dependency stack needed for these workflows. Google Scholar is an optional extra that requires `scholarly` and `lxml`, which are not bundled.
- **`paper-lookup`** supplies instructions and offline parser helpers for reproducible searches across 18 scholarly sources. It covers identifiers, citations, abstracts, open-access full text, preprints, author publications, and repository records. Its instructions are guidance, not an additional MCP server.

Use natural language, for example: “Convert this DOI to BibTeX and check the authors and year” or “Find recent open-access papers on this topic and list the exact queries used.” DSH discovers both skills through `skills.registerProvider`.

## Installation and compatibility

Install from the public repository with DSH, or install a local checkout as a bundle. The public package name is `dsh-paper-skills`; the inserted plugin entry is `paper-skills`. The adapter was installed and exercised on DSH Runtime 0.3.0-rc.5. Restarting or upgrading DSH is not part of the installation verification.

`citation-management` requires Python 3.9+ and works with the bundled requests 2.32.5 stack. Verified interpreter: Python 3.12.14 shipped with DSH. `paper-lookup`'s parser scripts require Python 3.11+ and use the standard library. It needs network access for HTTP calls. The upstream workflow uses `curl`, but the Windows curl tested here failed locally with Schannel exit code 35 before reaching an API. A clearly marked adapter note prepended by the provider therefore points to the tested `paginate.py` and DSH Python's standard-library `urllib.request` as a fallback. Upstream files are unchanged. No API keys are required for basic public lookups; optional keys can improve budgets or access.

## Verification and limits

The package was installed through the real Plugin Manager local-bundle path, enabled, and both skill bodies were loaded through the real `skill` tool. Packaged script checks passed with external Python package paths removed; the upstream offline suites cover 194 test items plus 104 subtests across the two modules. From the installed copy, a real CrossRef DOI-to-BibTeX conversion succeeded and a bounded Crossref paginator query returned one record and explicitly labelled the result partial. An anonymous OpenAlex search received HTTP 429; direct requests to OpenAlex showed the same rate limit while Crossref and NCBI returned HTTP 200. This documents a live check, not guaranteed API availability; authenticated full text was not validated.

This package includes only these two skills, not every K-Dense skill. The outer provider, catalog, packaging, icon, local verification, and the marked host note are adapter work; the upstream skill files remain K-Dense's MIT-licensed work. Upstream `allowed-tools` fields are preserved as workflow guidance and do not grant permissions or override DSH policy. Always verify bibliographic metadata before submission.

Source: [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills). Full upstream license: `LICENSE-KDENSE.md`. Python dependency notices: `THIRD_PARTY_NOTICES.md`.
