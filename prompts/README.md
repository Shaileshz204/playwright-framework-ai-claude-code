# Versioned prompt templates

Prompts are framework assets, not throwaway chat text. A prompt that
generates a good test today should generate the same quality test next
month, on a teammate's machine, with a different AI tool. So prompts
live in git, carry a version, and change through review — exactly like
code.

## Layout

```
prompts/
├── README.md                  # this file: how versioning works
├── CHANGELOG.md               # what changed, per prompt, per version
└── templates/
    ├── generate-test.v1.md        # new UI/E2E spec from a journey
    ├── generate-api-test.v1.md    # new API spec + client + schema
    ├── analyse-failure.v1.md      # trace-first failure diagnosis
    ├── heal-locator.v1.md         # repair a broken locator safely
    └── review-generated-code.v1.md # checklist review of AI output
```

## Versioning rules

1. **Filename carries the version:** `<name>.v<N>.md`. The version in
   the filename and the `version:` field in the front matter must match.
2. **Never edit a released version in place.** A wording change that
   could change the output means a new file (`generate-test.v2.md`),
   a CHANGELOG entry, and the old version stays until every user has
   moved. Typo fixes that cannot change meaning may edit in place.
3. **Bump the version when:** an input/output field changes, a rule is
   added or removed, or the model/tool it targets changes behaviour.
4. **Every template declares:** purpose, inputs (with `{{placeholders}}`),
   the framework rules it must obey, the exact output shape, and the
   verification commands to run afterwards.
5. **Prompts never contain secrets.** Credentials, tokens and real user
   data are placeholders (`{{username}}` from env), never values.
6. **Review prompts like code.** A prompt change goes through the same
   PR review as a fixture change, because it changes what gets generated.

## How to use a template

1. Pick the highest version of the template you need.
2. Fill every `{{placeholder}}`. If a value is unknown, write
   `UNKNOWN — ask me` instead of letting the model invent it.
3. Paste it into your AI tool (Claude Code, Copilot Chat, or any
   MCP-capable client — see `docs/mcp-flow.md`).
4. Treat the output as a draft: run the template's verification
   commands, read the diff, then commit. The prompt version used is
   worth noting in the PR description, e.g. `Generated with
   prompts/templates/generate-test.v1.md, reviewed manually.`

## Relationship to the other AI files

| File | Audience | Job |
|---|---|---|
| `.claude/CLAUDE.md` | Claude Code | Standing rules, always loaded |
| `.github/muse-instructions.md` | Muse | Same rules, Copilot's format |
| `prompts/templates/*.md` | Any AI tool | One task, filled in per use |
| `docs/mcp-flow.md` | Humans + agents | How MCP tools plug into the flow |

One rule set, three doors in. If a rule changes, change it in
`CLAUDE.md` first, then mirror it in the Copilot file and any affected
template (new version).
