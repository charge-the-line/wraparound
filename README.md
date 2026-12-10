# Wraparound

A scenario-based course on health center finance, built around a fictional health center (Kestrel Bay Community Health Centers). Education only; not legal, accounting or compliance advice.

- `CLAUDE.md`: project briefing
- `PHASE0.md`: schemas and the decisions behind them
- `docs/VERIFY.md`: which claims were checked against which sources
- `docs/CONTENT-GUIDE.md`: how to add content

Checks, run before every commit:

```
node tools/build-catalog.mjs
node tools/validate.mjs
node tests/run.mjs
```

## License

Proprietary, all rights reserved. Viewing for personal, non-commercial education is allowed; copying, redistribution and commercial use are not. See `LICENSE`.
