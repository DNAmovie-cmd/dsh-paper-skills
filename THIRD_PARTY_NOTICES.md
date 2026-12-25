# Third-party notices

This local DSH plugin adapts and redistributes two skills from
[K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills),
copyright © 2025 K-Dense Inc. The upstream project is licensed under the MIT
License; the complete notice is in `LICENSE-KDENSE.md`.

The skill instructions, references, fixtures/templates, and original scripts live
under `assets/skills/citation-management/` and `assets/skills/paper-lookup/`.
They retain their upstream metadata. The DSH host wrapper is `index.js`; the
original skill scripts were not modified for the host adapter. The citation
skill additionally carries an unmodified set of Python runtime dependencies so
it can run with DSH's bundled Python without a system installation.

## Python dependencies bundled with citation-management

| Package | Version | License | Bundled license text |
| --- | --- | --- | --- |
| requests | 2.32.5 | Apache-2.0 | `scripts/requests-2.32.5.dist-info/licenses/LICENSE` |
| urllib3 | 2.8.1 | MIT | `scripts/urllib3-2.8.1.dist-info/licenses/LICENSE.txt` |
| certifi | 2026.11.20 | MPL-2.0 | `scripts/certifi-2026.11.20.dist-info/licenses/LICENSE` |
| charset-normalizer | 3.5.3 | MIT | `scripts/charset_normalizer-3.5.3.dist-info/licenses/LICENSE` |
| idna | 3.22 | BSD-3-Clause | `scripts/idna-3.22.dist-info/licenses/LICENSE.md` |

These paths are relative to
`assets/skills/citation-management/`. The distributions were obtained from PyPI
as wheels, their SHA-256 digests were checked against the release metadata, and
their package files and license texts were extracted unchanged.

The optional `scholarly` package referenced by the upstream Google Scholar
instructions is not included. The `paper-lookup` scripts use only the Python
standard library. API endpoints, query syntax, and documentation snippets in
the skill references remain the work of their respective upstream authors.
