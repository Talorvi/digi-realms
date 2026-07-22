# Digital Realms Content Validator

Step 0 validator for evolution-line content. It is read-only and exits non-zero when it finds a blocking error.

## Usage

```bash
python3 tools/content-validator/validate.py
python3 tools/content-validator/tests/test_validator.py
```

Current checks:

- JSON parsing and the supported local JSON Schema subset;
- unique node, route, and requirement-set keys;
- route endpoints and forward stage order;
- creature document presence;
- YAML frontmatter consistency with the manifest;
- core sections for every concept record;
- full production sections for the frozen first-session forms;
- asset workspace presence;
- local Markdown links;
- requirement files and route references when the requirements directory exists.

The validator uses Python 3 and PyYAML. DR-0110 will expose this through pnpm and may replace the implementation while retaining the same behavioral contract.
