<script lang="ts">
  // Contract stub (pass 13, package C builds it): a button that copies a link
  // to `section` carrying `value` in the URL fragment, never in the query.
  let { param, section, value }: { param: 'text' | 'cost'; section: string; value: string } = $props()
</script>

<button type="button" data-param={param} data-section={section} data-length={value.length}>Copy link to this text</button>
