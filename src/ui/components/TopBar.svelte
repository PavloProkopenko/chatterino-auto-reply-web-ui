<script lang="ts">
  import { ru } from '../../i18n/ru.ts';
  import { session } from '../state/app.svelte.ts';
  import { collectNotices, newErrorIds } from '../state/notices.ts';
  import { pageActions } from '../state/page-actions.svelte.ts';
  import { router } from '../state/route.svelte.ts';
  import { pageTitle } from '../state/route.ts';
  import FileBox from './FileBox.svelte';
  import Icon from './Icon.svelte';
  import NoticePanel from './NoticePanel.svelte';

  const uid = $props.id();
  const notices = $derived(collectNotices(session));
  const hasError = $derived(notices.some((n) => n.level === 'error'));
  const title = $derived(pageTitle(router.current));

  // One popup at a time: the notices, or (on narrow screens, where the sidebar is a tab bar) the open file.
  let open = $state<'notices' | 'file' | null>(null);
  let wrap: HTMLElement | undefined = $state();
  let bell: HTMLButtonElement | undefined = $state();
  let fileButton: HTMLButtonElement | undefined = $state();
  let known = new Set<string>();

  // A new error opens the popup once, so a failed save is never missed; the same error does not reopen it after closing.
  $effect(() => {
    const list = notices;
    if (newErrorIds(known, list).length > 0) open = 'notices';
    known = new Set(list.map((n) => n.id));
  });

  function close(refocus: boolean) {
    const was = open;
    open = null;
    if (refocus) (was === 'file' ? fileButton : bell)?.focus();
  }
  const toggle = (which: 'notices' | 'file') => (open = open === which ? null : which);
  function onWindowClick(e: MouseEvent) {
    // Only real clicks: the page's own download helper clicks a hidden link, which must not close the popup.
    if (open && e.isTrusted && wrap && !wrap.contains(e.target as Node)) close(false);
  }
  function onKey(e: KeyboardEvent) {
    // On the window, not on the panel: a popup that opened by itself does not hold the focus.
    if (open && e.key === 'Escape' && !document.querySelector('dialog[open]')) close(true);
  }
</script>

<svelte:window onclick={onWindowClick} onkeydown={onKey} />

<header class="topbar">
  <div class="crumbs">
    {#if title.parent}
      {@const parent = title.parent}
      <button class="crumb" type="button" aria-label={ru.nav.back(parent.label)} onclick={() => router.go({ page: parent.page, view: 'list' })}>
        <Icon name="left" size={16} />{parent.label}
      </button>
      <span class="crumb-sep" aria-hidden="true">/</span>
    {/if}
    <h1>{title.title}</h1>
  </div>
  <div class="top-actions">{#if pageActions.current}{@render pageActions.current()}{/if}</div>
  <div class="top-tools notice-wrap" bind:this={wrap}>
    <button
      bind:this={fileButton}
      class="btn ghost icon-only only-narrow"
      type="button"
      aria-label={ru.file.label}
      aria-expanded={open === 'file'}
      aria-controls="{uid}-file"
      onclick={() => toggle('file')}
    >
      <Icon name="folder" />
    </button>
    <button
      bind:this={bell}
      class="btn ghost icon-only bell"
      class:has-error={hasError}
      type="button"
      aria-label={ru.notices.button(notices.length)}
      aria-expanded={open === 'notices'}
      aria-controls="{uid}-pop"
      onclick={() => toggle('notices')}
    >
      <Icon name="bell" />
      {#if notices.length > 0}<span class="bell-count" aria-hidden="true">{notices.length}</span>{/if}
    </button>
    {#if open === 'notices'}
      <div class="notice-pop" id="{uid}-pop" role="region" aria-label={ru.notices.title}>
        <h2 class="notice-title">{ru.notices.title}</h2>
        <NoticePanel {notices} />
      </div>
    {:else if open === 'file'}
      <div class="notice-pop" id="{uid}-file" role="region" aria-label={ru.file.label}>
        <h2 class="notice-title">{ru.file.label}</h2>
        <FileBox />
      </div>
    {/if}
  </div>
</header>
