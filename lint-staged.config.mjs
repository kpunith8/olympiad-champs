/**
 * Format only the files being committed. Stylelint inserts the blank lines
 * between CSS blocks first; Prettier then normalises spacing without removing
 * them. ESLint does the same for blank lines between JavaScript statements.
 */
const config = {
  "*.{js,jsx,ts,tsx,mjs}": [
    "eslint --fix --max-warnings=0",
    "prettier --write",
  ],
  "*.css": ["stylelint --fix", "prettier --write"],
  "*.json": ["prettier --write"],
};

export default config;
