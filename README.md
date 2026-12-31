# Zasmia Festival

Independent static site for Zasmia's 3D festive worlds (Christmas Village, New Year Fireworks, Spring Festival).

- Entry: `public/index.html`
- Shared assets: `zasmia-shared@v1.0.0` in `public/shared/`
- Local preview: `python -m http.server -d public 8080`
- Publish: GitHub Actions (`pages.yml`) via `workflow_dispatch` with a reviewed 40-char commit SHA.
