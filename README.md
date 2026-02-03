# skip-deps-cli

A fast CLI tool to copy projects while automatically skipping dependency folders (like `node_modules`, `venv`, `target`, etc.). Perfect for backing up your projects without the bloat of dependencies that can be reinstalled later.

## Installation

Install globally via npm:

```bash
npm install -g skip-deps-cli
```

Or use npx to run without installing:

```bash
npx skip-deps-cli copy <source> <destination>
```

## Usage

### Basic Copy

Copy a project directory, automatically skipping common dependency folders:

```bash
skip-deps copy ./my-project ./backup
```

### Options

- `-e, --exclude <folders>`: Additional folders to exclude (comma-separated)
  ```bash
  skip-deps copy ./project ./backup -e custom-folder,another-folder
  ```

- `-i, --include <folders>`: Folders to include even if in default exclude list (comma-separated)
  ```bash
  skip-deps copy ./project ./backup -i node_modules
  ```

- `--no-gitignore`: Do not read `.gitignore` for additional exclusions
  ```bash
  skip-deps copy ./project ./backup --no-gitignore
  ```

## Default Excluded Folders

The tool automatically skips these common dependency and build folders:

- **Node.js**: `node_modules`, `.next`, `.nuxt`, `.cache`, `.parcel-cache`, `.turbo`
- **Python**: `__pycache__`, `.venv`, `venv`, `env`, `.pytest_cache`, `.mypy_cache`
- **Rust**: `target`
- **Java/Gradle**: `.gradle`, `build`
- **General**: `dist`, `build`, `out`, `.cache`, `tmp`, `temp`, `coverage`
- **IDE**: `.idea`, `.vscode`, `.vs`
- And many more...

## Examples

### Backup a Node.js project

```bash
skip-deps copy ~/projects/my-app ~/backup
# Result: Copies everything except node_modules, .next, etc.
```

### Backup multiple projects

```bash
skip-deps copy ~/projects ~/backup
# Result: Copies all projects in ~/projects, skipping dependencies in each
```

### Custom exclusions

```bash
skip-deps copy ./project ./backup -e logs,uploads,data
```

### Include normally excluded folder

```bash
skip-deps copy ./project ./backup -i dist
# Result: Copies dist folder even though it's normally excluded
```

## After Copying

Remember to reinstall dependencies after copying:

- **Node.js**: `npm install` or `yarn install`
- **Python**: `pip install -r requirements.txt`
- **Rust**: `cargo build`
- **Java**: `./gradlew build` or `mvn install`
- etc.

## Why Use This?

- ⚡ **Fast**: Skip gigabytes of dependencies, copy only source code
- 💾 **Space-efficient**: Reduce backup size by 80-95%
- 🔄 **Reproducible**: Dependencies can be reinstalled from lockfiles
- 🎯 **Smart**: Automatically detects common dependency folders
- 🔧 **Flexible**: Customize exclusions and inclusions as needed

## Future Plans

- UI version (web or desktop)
- Compression support (zip/tar.gz)
- Restore mode with automatic dependency installation
- Configuration file support

## License

MIT
