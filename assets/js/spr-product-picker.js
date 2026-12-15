// Real links remain usable offline, in a new tab, or without JavaScript.
(() => {
    const root = document.querySelector('.spr-root');
    const explorer = root?.querySelector('[data-spr-explorer]');
    if (!explorer) return;
    if (!location.hash && !explorer.hasAttribute('data-spr-overview')) explorer.querySelector('.spr-picker')?.scrollIntoView({block:'start'});
})();
