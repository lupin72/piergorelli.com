# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/withastro/astro/tree/latest/examples/basics)
[![Open with CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/p/sandbox/github/withastro/astro/tree/latest/examples/basics)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/withastro/astro?devcontainer_path=.devcontainer/basics/devcontainer.json)

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

![just-the-basics](https://github.com/withastro/astro/assets/2244813/a0a5533c-a856-4198-8470-2d67b1d7c554)

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   └── Card.astro
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## English and Spanish

English pages keep their original URLs. Register each pair in `src/i18n/routes.ts`
and add a matching wrapper in `src/pages/es/` that renders the English route's
shared Astro component. Use `route(page, lang)` for internal links. Keep the two
typed dictionaries in `src/i18n/` in sync. The English dictionary defines the keys.

Put Markdown articles in `src/content/blog/en/` or `src/content/blog/es/`. The
filename supplies the local URL slug. To link translations, set the same
`translationKey` in both frontmatters. It defaults to the slug, so a Spanish
translation of an existing post can use the English slug as its key. Shared
images live in `../images/`. Each locale generates its own archives, search index
and RSS feed. A post can be published in either language alone.

Only an initial visit to `/` triggers detection. An explicit selection stored in
`pg-language` takes precedence over the first supported browser language. With
JavaScript disabled, the links still work and the root serves English.

Run `npm run build` then `npm run qa:i18n` with Chrome installed. The checks use
the local build and intercept requests without contacting the public site.
To regenerate the Spanish social card, run `node tools/og/render.mjs --es`.
