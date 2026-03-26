// Search input enhancements
document.addEventListener("DOMContentLoaded", () => {
  const input = document.querySelector('.search-bar input');
  if (!input) return;

  // Keyboard shortcut: / to focus search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });

  // Clear on Escape
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') input.blur();
  });
});
