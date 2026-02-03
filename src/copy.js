const fs = require('fs').promises;
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');

// Default folders to skip (common dependency directories)
const DEFAULT_EXCLUDES = [
  'node_modules',
  'vendor',
  '__pycache__',
  '.venv',
  'venv',
  'env',
  '.env',
  'target',
  'dist',
  'build',
  '.build',
  'out',
  '.out',
  '.next',
  '.nuxt',
  '.cache',
  '.parcel-cache',
  '.turbo',
  '.gradle',
  '.idea',
  '.vscode',
  '.vs',
  'bin',
  'obj',
  '.pytest_cache',
  '.mypy_cache',
  '.coverage',
  'coverage',
  '.nyc_output',
  '.sass-cache',
  '.eslintcache',
  '.stylelintcache',
  'tmp',
  'temp',
  '.tmp',
  '.temp'
];

/**
 * Read .gitignore file and extract ignore patterns
 */
async function readGitignore(dirPath) {
  const gitignorePath = path.join(dirPath, '.gitignore');
  try {
    const content = await fs.readFile(gitignorePath, 'utf-8');
    const patterns = content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#'))
      .map(line => {
        // Convert gitignore patterns to simple folder names
        // Remove leading slashes and trailing slashes
        let pattern = line.replace(/^\/+/, '').replace(/\/+$/, '');
        // Handle wildcards - for now, just take the base folder name
        if (pattern.includes('*')) {
          const parts = pattern.split('*');
          pattern = parts[0] || parts[parts.length - 1];
        }
        return pattern;
      })
      .filter(Boolean);
    return patterns;
  } catch (error) {
    // .gitignore doesn't exist or can't be read
    return [];
  }
}

/**
 * Check if a folder name should be excluded
 */
function shouldExclude(folderName, excludes, includes) {
  // If explicitly included, don't exclude
  if (includes.includes(folderName)) {
    return false;
  }
  
  // Check if in exclude list (case-insensitive for cross-platform compatibility)
  const lowerName = folderName.toLowerCase();
  return excludes.some(exclude => lowerName === exclude.toLowerCase());
}

/**
 * Copy a file
 */
async function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  await fs.mkdir(destDir, { recursive: true });
  await fs.copyFile(src, dest);
}

/**
 * Recursively copy directory while skipping excluded folders
 */
async function copyDirectory(src, dest, excludes, includes, useGitignore, gitignorePatterns = []) {
  const entries = await fs.readdir(src, { withFileTypes: true });
  
  // Get gitignore patterns for current directory if enabled
  let localGitignorePatterns = [];
  if (useGitignore) {
    localGitignorePatterns = await readGitignore(src);
    gitignorePatterns = [...gitignorePatterns, ...localGitignorePatterns];
  }

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    // Skip if folder is excluded
    if (entry.isDirectory()) {
      if (shouldExclude(entry.name, excludes, includes)) {
        continue;
      }
      
      // Recursively copy subdirectory
      await copyDirectory(srcPath, destPath, excludes, includes, useGitignore, gitignorePatterns);
    } else {
      // Copy file
      await copyFile(srcPath, destPath);
    }
  }
}

/**
 * Main copy function with progress reporting
 */
async function copyWithSkip(source, destination, options = {}) {
  const {
    additionalExcludes = [],
    includes = [],
    useGitignore = true
  } = options;

  // Combine default excludes with additional excludes
  const allExcludes = [...DEFAULT_EXCLUDES, ...additionalExcludes];

  // Remove any explicitly included folders from excludes
  const excludes = allExcludes.filter(exclude => !includes.includes(exclude));

  const spinner = ora('Copying files...').start();

  try {
    // Check if destination exists
    try {
      const destStat = await fs.stat(destination);
      if (destStat.isFile()) {
        throw new Error(`Destination "${destination}" is a file, not a directory`);
      }
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
      // Destination doesn't exist, create it
      await fs.mkdir(destination, { recursive: true });
    }

    // Get source directory name for better destination structure
    const sourceName = path.basename(source);
    const finalDest = path.join(destination, sourceName);

    // Create destination directory
    await fs.mkdir(finalDest, { recursive: true });

    // Start copying
    spinner.text = `Copying from ${path.basename(source)}...`;
    
    await copyDirectory(source, finalDest, excludes, includes, useGitignore);

    spinner.succeed('Copy completed!');
    
    // Show summary
    const excludedFolders = excludes.filter(ex => !includes.includes(ex));
    if (excludedFolders.length > 0) {
      console.log(chalk.gray(`\nExcluded folders: ${excludedFolders.slice(0, 10).join(', ')}${excludedFolders.length > 10 ? '...' : ''}`));
    }
  } catch (error) {
    spinner.fail('Copy failed!');
    throw error;
  }
}

module.exports = { copyWithSkip, DEFAULT_EXCLUDES };
