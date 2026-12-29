# Thanh (Alex) Nguyen's research portfolio

The English portfolio at [nnct2904.github.io](https://nnct2904.github.io/) uses the classic Docusaurus theme. The pages in `docs/` use Markdown and a short front matter block.

## 📑 Table of Contents
- [Thanh (Alex) Nguyen's research portfolio](#thanh-alex-nguyens-research-portfolio)
  - [📑 Table of Contents](#-table-of-contents)
  - [🚀 Features](#-features)
  - [🛠️ Tech Stack](#️-tech-stack)
  - [📋 Requirements](#-requirements)
  - [🔧 Setup](#-setup)
  - [📝 Development Commands](#-development-commands)
  - [🚢 Deployment](#-deployment)
  - [📂 Project Structure](#-project-structure)
  - [🔄 Content Updates](#-content-updates)
  - [🤝 Contributing](#-contributing)
  - [📄 License](#-license)

## 🚀 Features

- Research projects link to papers, preprints and presentations.
- The sidebar follows the `sidebar_position` field on each page.
- The interactive [résumé](/src/pages/resume.tsx) displays all seven pages of the [public academic CV](static/assets/CV.pdf). The Three.js scene loads only on the résumé page.

## 🛠️ Tech Stack

- **[Docusaurus 3](https://docusaurus.io/)**: Modern static site generator
- **[React 19](https://reactjs.org/)**: UI framework
- **[TypeScript](https://www.typescriptlang.org/)**: Type-safe JavaScript
- **[MDX](https://mdxjs.com/)**: Markdown with JSX for rich content
- **[FontAwesome](https://fontawesome.com/)**: Icon library

## 📋 Requirements

- Node.js 22.12.0 or newer
- Yarn Classic 1.22
- Git

## 🔧 Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/NNCT2904/nnct2904.github.io.git
   cd nnct2904.github.io
   ```

2. **Install dependencies**
   ```bash
   yarn install --frozen-lockfile
   ```

3. **Start local development server**
   ```bash
   yarn start
   ```

4. **View the site**
   Open your browser and navigate to `http://localhost:3000`

### Dependency updates

Yarn's `resolutions` pin security fixes outside the ranges requested by Docusaurus 3.10.2 and its plugins. Yarn will warn about those ranges. Node 22.12 or newer lets the older CommonJS tools load the updated ES modules.

Keep install scripts enabled. The `postinstall` step applies a one-line patch to re-export `isTag` from `domhandler` for `css-select` and `cheerio-select`. Review the pins when upgrading Docusaurus. Once the selectors no longer require that export, remove the patch, `patch-package`, and the install hook together.

## 📝 Development Commands

- `yarn start` - Start development server
- `yarn build` - Build production-ready site
- `yarn serve` - Serve built website locally
- `yarn clear` - Clear Docusaurus cache
- `yarn deploy` - Deploy to GitHub Pages
- `yarn swizzle` - Customize components (use cautiously)
- `yarn write-translations` - Write translation files
- `yarn write-heading-ids` - Write heading IDs

## 🚢 Deployment

The site is configured for GitHub Pages deployment:

**Using SSH:**
```bash
USE_SSH=true yarn deploy
```

**Without SSH:**
```bash
GIT_USER=<Your GitHub username> yarn deploy
```

## 📂 Project Structure

```
.
├── docs/                 # Main content (MDX files)
├── src/
│   ├── components/       # Custom React components
│   ├── css/              # Global styles
│   ├── pages/            # Custom pages
│   └── theme/            # Theme customizations
├── static/               # Static assets (images, documents, etc.)
├── docusaurus.config.ts  # Docusaurus configuration
├── sidebars.ts           # Sidebar configuration
└── package.json          # Dependencies and scripts
```

## 🔄 Content Updates

1. Edit `docs/intro.mdx` for the homepage. Keep research descriptions in `projects.mdx`, citations in `publications.mdx` and talks in `presentations.mdx`.
2. Give each work a unique heading ID in `publications.mdx` and link back to its project. Under that project in `projects.mdx`, add a bullet for each work, linking to its entry, e.g. `[Variational Quantum Algorithms in Finance](./publications.mdx#finance)`. Keep IDs stable when revising titles.
3. Review downloads before putting them in `static/`. Every file there is copied to the public build, even without a link.
4. Run `yarn typecheck` and `yarn build`, then `yarn serve` to preview the result locally.

Prepare the Ministry CV downloads outside the public folders. Remove private details from the content and metadata of each language version, then check the rendered pages and extracted text. Place the reviewed English copy at `static/assets/CV.pdf` and the Vietnamese copy at `static/assets/CV-vi.pdf`. The reader uses the English copy. The earlier Markdown résumé is separate from the site.

Run the following command with Poppler and ImageMagick 7 to refresh the sheets and their high-resolution images.

```bash
yarn cv
```

Check the page labels in [the reader](src/components/HoSo/index.tsx) and commit the public PDF and its rendered pages together. The [envelope artwork](artwork/ho-so/README.md) is maintained separately. Ordinary site builds use the checked-in files.

## 🤝 Contributing

This is a personal portfolio site, but suggestions and improvements are welcome:

1. Fork the repository
2. Create a feature branch
3. Submit a pull request with detailed description

## 📄 License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.
