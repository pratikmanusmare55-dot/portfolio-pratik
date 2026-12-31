(() => {
  const key = 'portfolio-pratik:theme';
  const root = document.documentElement;
  const url = new URL(location.href);
  const transfer = url.searchParams.get('pratikTheme');
  const navigation = performance.getEntriesByType?.('navigation')[0];
  const reload = navigation ? navigation.type === 'reload' : performance.navigation?.type === 1;
  function read() {
    try { return sessionStorage.getItem(key) === 'dark'; }
    catch { return root.dataset.theme === 'dark'; }
  }
  function set(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    try {
      if (dark) sessionStorage.setItem(key, 'dark');
      else sessionStorage.removeItem(key);
    } catch {}
  }
  set(!reload && (transfer === 'dark' || (transfer !== 'light' && read())));
  if (transfer !== null) {
    url.searchParams.delete('pratikTheme');
    try { history.replaceState(history.state, '', url.href); } catch {}
  }
  window.portfolioTheme = { read, set };
})();