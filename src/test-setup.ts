// Extends Vitest's `expect` with jest-dom matchers (toBeInTheDocument, etc.)
// used by component tests later in the build.
import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/svelte'

// waitFor/findBy give up after 1 s by default. A component's first use of a
// tokenizer parses a multi-megabyte table, which on a loaded host or a small
// CI runner can take longer; the per-test limit is in vite.config.ts.
configure({ asyncUtilTimeout: 10_000 })
