/**
 * Stylelint handles the rules Prettier cannot express: Prettier preserves
 * blank lines but never adds them, so this config enforces one blank line
 * between rule and at-rule blocks (for example between CSS rules and before
 * each `@media` block) while leaving the declarations inside a block grouped.
 *
 * `stylelint --fix` runs before `prettier --write` in the pre-commit hook.
 * @type {import("stylelint").Config}
 */
const config = {
  rules: {
    "rule-empty-line-before": [
      "always",
      { except: ["first-nested"], ignore: ["after-comment"] },
    ],
    "at-rule-empty-line-before": [
      "always",
      { except: ["first-nested"], ignore: ["after-comment"] },
    ],
  },
};

export default config;
