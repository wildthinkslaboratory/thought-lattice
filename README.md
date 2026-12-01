# Thought-Lattice

Thought-Lattice is a graph-based documentation tool that helps you organize ideas, observations, evidence, and reasoning in a hierarchical but non-linear document structure that mirrors your internal reasoning process.

It's a Typescript, React, Vite application. Your document files are stored and served locally so your content is private and an internet connection is not required.

The documents associated with nodes and edges of your graph are markdown files and can be accessed and edited outside of the Thought-Lattice application.

## Installation and Development

Follow these instructions to create a local copy of the application, install its dependencies, and run it on your computer.

### 1. Check your Node.js and npm versions

Make sure you have Node.js and npm installed. You can check your installed versions by running the following commands in a terminal:

```bash
node --version
npm --version
```

A recent LTS (Long Term Support) version of Node.js is recommended. If your version of Node.js is outdated, download a newer version from [nodejs.org](https://nodejs.org/).

To update npm to the latest version compatible with your Node.js installation, run:

```bash
npm install -g npm@latest
```

### 2. Fork the repository

1. Sign in to your GitHub account.

2. Navigate to the thought-lattice repository.

```
https://github.com/wildthinkslaboratory/thought-lattice
```

3. Click the **Fork** button in the upper-right corner of the repository page.
4. Follow the prompts to create a copy of the repository under your own GitHub account.

### 3. Clone your fork

Open a terminal and navigate to the directory where you would like to keep the project.

Clone your fork of the repository:

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

Replace `YOUR-USERNAME` with your GitHub username and `YOUR-REPOSITORY` with the repository name.

Navigate into the project directory:

```bash
cd YOUR-REPOSITORY
```

### 4. Install dependencies

From within the project directory, run:

```bash
npm install
```

This installs all the libraries and development tools required by the application, as specified in `package.json`.

### 5. Run the application

Start the local development server:

```bash
npm run dev
```

The terminal will display a local URL, typically:

```
http://localhost:5173/
```

Open this URL in your web browser to use the application.

Google Chrome or Microsoft Edge is recommended because the application uses the File System Access API to read and write local project files.

The development server will automatically reload the application when changes are made to the source code.

To stop the development server, press `Ctrl+C` in the terminal.

### 6. Build the application

To generate a production build, run:

```bash
npm run build
```

The generated application files will be placed in the `dist/` directory.

To preview the production build locally, run:

```bash
npm run preview
```

### Useful commands

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm install`     | Install project dependencies             |
| `npm run dev`     | Start the development server             |
| `npm run build`   | Create a production build                |
| `npm run preview` | Preview the production build             |
| `npm run lint`    | Check the source code for linting errors |

### Updating your local copy

After making or receiving changes to your fork on GitHub, update your local copy by running:

```bash
git pull
npm install
```

Running `npm install` again ensures that any newly added or updated dependencies are installed.

## Packages Used in this Application

- [ReactFlow](https://reactflow.dev/)
- [CodeMirror](https://codemirror.net/)
- [react-markdown](https://remarkjs.github.io/react-markdown/)
- [yaml](https://www.npmjs.com/package/yaml)
- TypeScript type definitions for the File System Access API
- [vite test](https://vitest.dev/)
