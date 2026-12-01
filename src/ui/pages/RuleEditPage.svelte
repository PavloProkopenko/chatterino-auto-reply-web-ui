<script lang="ts">
  import RuleEditor from '../components/RuleEditor.svelte';
  import { session } from '../state/app.svelte.ts';
  import { router } from '../state/route.svelte.ts';

  let { id }: { id: number | null } = $props();

  const exists = $derived(id === null || (session.current?.rules.some((x) => x.id === id) ?? false));
  const back = () => router.replace({ page: 'rules', view: 'list' });

  // An id that is not in the file (deleted, undone, a stale link) leads back to the list instead of an empty form.
  $effect(() => {
    if (!exists) back();
  });
</script>

{#if exists}
  <div class="page">
    {#key id ?? 'new'}
      <RuleEditor ruleId={id} onclose={back} />
    {/key}
  </div>
{/if}
