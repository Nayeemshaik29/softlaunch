# SoftLaunch overview page

A single page where a visitor swipes for two made-up people and sees what the services do: the match saved as a sorted pair, `match.created` published after the commit, notifications that survive an outage and are not duplicated on redelivery. It is a model for explaining the design and calls no backend. Built with Vite, React and Framer Motion. The screenshots come from `../docs/screenshots/app`.

```bash
npm ci
npm run dev       # local development
npm test          # checks the model
npm run build     # output in dist/
```

## Publish it

1. In the repository, open Settings, then Pages, and set the source to "GitHub Actions".
2. Open the Actions tab and run "Deploy overview page".

The page will be at `https://nayeemshaik29.github.io/softlaunch/`.
