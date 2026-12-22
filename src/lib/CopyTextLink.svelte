<script lang="ts">
  import { shareLink } from './urlState'

  // A button that copies a link to `section` carrying `value` in the URL
  // fragment, never in the query: the text stays out of server logs. The
  // address bar is left alone.
  let { param, section, value }: { param: 'text' | 'cost'; section: string; value: string } = $props()

  // What the last press did, and for which text: an edit clears the line.
  let pressed = $state<{ value: string; link: string; copied: boolean } | null>(null)
  const result = $derived(pressed?.value === value ? pressed : null)
  const tooLong = $derived(value !== '' && shareLink(param, section, value) === null)

  async function copy() {
    const copying = value
    const link = shareLink(param, section, copying)
    if (!link) return
    let copied = false
    try {
      await navigator.clipboard.writeText(link)
      copied = true
    } catch {
      // No clipboard access: the link is shown to copy by hand.
    }
    pressed = { value: copying, link, copied }
  }
</script>

<div class="copy-link">
  <button type="button" data-testid={`copy-text-link-${param}`} disabled={value === '' || tooLong} onclick={copy}
    >Copy link to this text</button
  >
  <span class="note"
    >{tooLong ? 'This text is too long to fit in a link.' : 'The link contains your text.'}</span
  >
  <span class="done" aria-live="polite" data-testid={`copy-text-status-${param}`}>{result?.copied ? 'Link copied.' : ''}</span>
  {#if result && !result.copied}
    <label class="manual"
      >Copy this link:
      <input readonly value={result.link} onfocus={(event) => event.currentTarget.select()} /></label
    >
  {/if}
</div>

<style>
  .copy-link {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.3rem 0.75rem;
    margin: 0.5rem 0;
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  button {
    font: inherit;
    color: var(--ink);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.3rem 0.7rem;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    border-color: var(--rust);
  }
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .note,
  .done {
    font-style: italic;
  }
  .manual {
    flex: 1 1 100%;
  }
  input {
    width: 100%;
    box-sizing: border-box;
    margin-top: 0.2rem;
    font: inherit;
    color: var(--ink);
    background: var(--parchment-light);
    border: 1px solid var(--control-line, var(--line));
    border-radius: 3px;
    padding: 0.25rem 0.4rem;
  }
</style>
