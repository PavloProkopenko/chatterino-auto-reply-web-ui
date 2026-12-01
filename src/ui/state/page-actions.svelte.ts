import type { Snippet } from 'svelte';

/** The buttons a page shows in the top bar (Проверка, Добавить…). A page sets its snippet while mounted. */
export const pageActions = $state<{ current: Snippet | null }>({ current: null });

/** Call from a page's script: shows `actions` in the top bar while the page is mounted. */
export function usePageActions(actions: Snippet): void {
  $effect(() => {
    pageActions.current = actions;
    return () => {
      if (pageActions.current === actions) pageActions.current = null;
    };
  });
}
