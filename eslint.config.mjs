import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['.output/**', '.nuxt/**', 'dist/**', 'coverage/**', 'public/**', 'node_modules/**'],
  },
  {
    // The project keeps its own Prettier-like formatting (long inline attribute
    // lists, optional template props); lint focuses on correctness, not layout.
    rules: {
      'vue/first-attribute-linebreak': 'off',
      'vue/require-default-prop': 'off',
      'vue/html-self-closing': 'off',
    },
  },
)
