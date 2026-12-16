# Wery Prompt Lint

Check slide decks and 30-second storyboards before handing them to a model. The CLI uses no dependencies, credentials, or network. Its JSON contract is a local drafting format, not a Wery API payload.

```sh
node bin/wery-prompt-lint.mjs --self-test
node bin/wery-prompt-lint.mjs examples/slides.json
docker build -t wery-prompt-lint .
docker run --rm --network none -i wery-prompt-lint - < examples/storyboard.json
```

Both formats require `type`, `audience`, `objective`, and a `references` array; use strings like `S1 p.8 — performance baseline` to identify reference roles. `slides` requires one or more entries with `title`, `layout`, `evidence`, and `notes`. Layouts: `title`, `comparison`, `diagram`, `evidence`, `takeaway`. `storyboard` requires `duration: 30` and contiguous shots from `0` to `30` with numeric `start` and `end`, plus `action`, `camera`, `lighting`, and `audio`. Use `silence` when intentional.

Exit codes: 0 valid; 1 contract failure; 2 invalid JSON, unreadable input, or incorrect invocation. A pass does not verify claims, source rights, or rendered continuity. Check those separately.

Bring your validated brief and source pages to the [AI Slides workspace](https://www.wery.ai/en/@PPTea-Slide-AI-Expert-Workspace/ai-slides), or reconcile competing requirements in the [Claude workspace](https://www.wery.ai/en/@Wery-Manager-AI-Expert-Workspace/claude). The [Seedance 2.5 guide](https://www.wery.ai/en/blogs/model-guides/what-is-seedance-2-5) explains timestamp and reference controls; platform options can differ.
