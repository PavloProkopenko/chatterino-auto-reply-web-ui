<script lang="ts">
  import { replyParts } from '../state/rule-text.ts';

  // A reply the way chat shows it: "name: text", with {user} and {time} marked.
  let { who, reply }: { who: string; reply: string } = $props();
</script>

<span class="chat-line" translate="no"><span class="chat-user">{who}</span>: {#each replyParts(reply) as part, i (i)}{#if part.ph}<span class="ph">{part.text}</span>{:else}{part.text}{/if}{/each}</span>
