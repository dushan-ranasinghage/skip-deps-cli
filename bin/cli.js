#!/usr/bin/env node

const { program } = require('commander');
const { copyWithSkip } = require('../src/copy');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs').promises;
const packageJson = require('../package.json');

program
  .name('skip-deps')
  .description('Copy projects while skipping dependencies (node_modules, venv, target, etc.)')
  .version(packageJson.version);

program
  .command('copy')
  .description('Copy source directory to destination, skipping dependency folders')
  .argument('<source>', 'Source directory to copy')
  .argument('<destination>', 'Destination directory')
  .option('-e, --exclude <folders>', 'Additional folders to exclude (comma-separated)', '')
  .option('-i, --include <folders>', 'Folders to include even if in default exclude list (comma-separated)', '')
  .option('--no-gitignore', 'Do not read .gitignore for additional exclusions')
  .action(async (source, destination, options) => {
    try {
      // Validate source exists
      const sourcePath = path.resolve(source);
      const sourceStat = await fs.stat(sourcePath).catch(() => null);
      if (!sourceStat || !sourceStat.isDirectory()) {
        console.error(chalk.red(`Error: Source directory "${source}" does not exist or is not a directory`));
        process.exit(1);
      }

      const destPath = path.resolve(destination);
      
      // Parse exclude/include options
      const additionalExcludes = options.exclude 
        ? options.exclude.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      
      const includes = options.include
        ? options.include.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      console.log(chalk.blue(`\nCopying from: ${sourcePath}`));
      console.log(chalk.blue(`Copying to: ${destPath}\n`));

      await copyWithSkip(sourcePath, destPath, {
        additionalExcludes,
        includes,
        useGitignore: options.gitignore !== false
      });

      console.log(chalk.green('\n✓ Copy completed successfully!'));
      console.log(chalk.yellow('\nNote: Remember to run dependency installation commands:'));
      console.log(chalk.gray('  - npm install (for Node.js projects)'));
      console.log(chalk.gray('  - pip install -r requirements.txt (for Python projects)'));
      console.log(chalk.gray('  - cargo build (for Rust projects)'));
      console.log(chalk.gray('  - etc.\n'));
    } catch (error) {
      console.error(chalk.red(`\nError: ${error.message}`));
      if (error.stack) {
        console.error(chalk.gray(error.stack));
      }
      process.exit(1);
    }
  });

program.parse();
