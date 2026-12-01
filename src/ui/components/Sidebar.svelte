<script lang="ts">
  import { ru } from '../../i18n/ru.ts';
  import { router } from '../state/route.svelte.ts';
  import type { Page } from '../state/route.ts';
  import FileBox from './FileBox.svelte';
  import Icon, { type IconName } from './Icon.svelte';

  const items: { id: string; label: string; icon: IconName; ready: boolean }[] = [
    { id: 'rules', label: ru.nav.rules, icon: 'rules', ready: true },
    { id: 'timers', label: ru.nav.timers, icon: 'timer', ready: true },
    { id: 'redeems', label: ru.nav.redeems, icon: 'reward', ready: true },
    { id: 'settings', label: ru.nav.settings, icon: 'settings', ready: true },
  ];
</script>

<aside class="sidebar">
  <div class="brand"><span class="logo"><Icon name="logo" size={20} /></span>{ru.appTitle}</div>
  <nav class="nav" aria-label={ru.nav.label}>
    {#each items as item (item.id)}
      {#if item.ready}
        <button class="nav-item" type="button" aria-current={router.current.page === item.id ? 'page' : undefined} onclick={() => router.go({ page: item.id as Page, view: 'list' })}><Icon name={item.icon} /><span class="grow">{item.label}</span></button>
      {:else}
        <button class="nav-item" type="button" aria-disabled="true" onclick={(e) => e.preventDefault()}>
          <Icon name={item.icon} /><span class="grow">{item.label}</span><span class="badge">{ru.nav.soon}</span>
        </button>
      {/if}
    {/each}
  </nav>

  <FileBox />
</aside>
