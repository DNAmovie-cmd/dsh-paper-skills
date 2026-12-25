# Changelog

## 1.0.1

- Clarify that the DSH host note is prepended by the provider for `paper-lookup`; upstream K-Dense skill files are unchanged.
- Document the Windows DSH `curl` Schannel failure and the fallback to `paginate.py` or DSH Python's `urllib.request`.
- Complete public package metadata, licensing, and adapter tests for GitHub distribution.
- Verify the public GitHub Release asset by checksum and install it as `dsh-paper-skills@1.0.1` in DSH.

## 1.0.0

- Initial native DSH adapter for K-Dense `citation-management` 2.3 and `paper-lookup` 2.4.
- Bundle the requests runtime stack beside the citation scripts for use with DSH's Python without a separate installation.
