<script lang="ts">
  import { onMount, tick } from 'svelte'
  import Browser from './Browser.svelte'
  import { unseal, WrongPassword, type Sealed } from './sealed'
  import { validateLog, type Log } from './schema'
  import { asset } from '../lib/asset'

  // The tab keeps the opened log (never the password) until it closes or Lock.
  const SESSION = 'token-atlas-revisions-open'

  // WebCrypto exists only on https and localhost.
  const canDecrypt = typeof crypto !== 'undefined' && !!crypto.subtle

  let log = $state.raw<Log | null>(null)
  let ready = $state(false)
  let password = $state('')
  let show = $state(false)
  let busy = $state(false)
  let error = $state('')
  let input = $state<HTMLInputElement>()

  const loadSealed = async () => (await import('./log.sealed.json')).default as Sealed

  onMount(async () => {
    try {
      const open = JSON.parse(sessionStorage.getItem(SESSION) ?? 'null')
      // A newly deployed log asks for the password again.
      if (open && open.iv === (await loadSealed()).iv) log = open.log
    } catch {
      // No stored session, or storage is refused: show the lock.
    }
    ready = true
    await tick()
    input?.focus()
  })

  async function unlock(e: SubmitEvent) {
    e.preventDefault()
    if (busy) return
    busy = true
    error = ''
    try {
      const sealed = await loadSealed()
      const opened = JSON.parse(await unseal(sealed, password)) as Log
      const problems = validateLog(opened)
      if (problems.length) throw new Error(problems[0])
      log = opened
      password = ''
      show = false
      try {
        sessionStorage.setItem(SESSION, JSON.stringify({ iv: sealed.iv, log: opened }))
      } catch {
        // Unlocked for this page view only.
      }
    } catch (err) {
      error =
        err instanceof WrongPassword
          ? 'That password does not open the log. Check it and try again.'
          : `The log could not be opened: ${(err as Error).message}`
      busy = false
      await tick()
      input?.select()
      return
    }
    busy = false
  }

  async function lock() {
    try {
      sessionStorage.removeItem(SESSION)
    } catch {
      // Nothing was stored.
    }
    log = null
    await tick()
    input?.focus()
  }
</script>

{#if log}
  <Browser {log} onLock={lock} />
{:else if ready}
  <main class="lock">
    <div class="cartouche">
      <h1>Surveyor’s revision log</h1>
      {#if canDecrypt}
        <p>Every change from this editing pass, shown on the real page, old beside new.</p>
        <form onsubmit={unlock}>
          <label for="password">Password</label>
          <div class="field">
            <input
              id="password"
              bind:this={input}
              bind:value={password}
              type={show ? 'text' : 'password'}
              autocomplete="current-password"
              autocapitalize="off"
              spellcheck="false"
              required
              aria-describedby="lock-error"
              aria-invalid={!!error}
            />
            <button type="button" aria-pressed={show} aria-controls="password" onclick={() => (show = !show)}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <p id="lock-error" class="error" role="alert">{error}</p>
          <button class="open" type="submit" disabled={busy}>{busy ? 'Opening…' : 'Open the log'}</button>
        </form>
      {:else}
        <p class="error" role="alert">
          This page cannot decrypt the log here: the browser only offers encryption over https or on
          localhost. Open it on the published https address.
        </p>
      {/if}
      <p class="back"><a href={asset('')}>Back to the essay</a></p>
    </div>
  </main>
{/if}

<style>
  .lock {
    max-width: 30rem;
    margin: 0 auto;
    padding: 12vh 1rem 2rem;
  }
  .cartouche {
    padding: 1.5rem;
  }
  h1 {
    font-family: var(--display);
    font-size: 1.35rem;
    font-weight: 600;
    text-align: center;
    margin: 0 0 0.5rem;
  }
  label {
    display: block;
    margin-bottom: 0.2rem;
  }
  .field {
    display: flex;
    gap: 0.4rem;
  }
  input {
    flex: 1;
    min-width: 0;
  }
  button {
    min-height: 44px;
    padding: 0 0.9rem;
    background: var(--parchment);
    border: 1px solid var(--line);
    border-radius: 4px;
    font-size: 0.95rem;
    cursor: pointer;
  }
  .open {
    width: 100%;
    background: var(--ink);
    color: var(--parchment);
  }
  .error {
    color: var(--rust);
    min-height: 1.6em;
    margin: 0.4rem 0;
    font-size: 0.95rem;
  }
  .back {
    text-align: center;
    margin-bottom: 0;
  }
</style>
