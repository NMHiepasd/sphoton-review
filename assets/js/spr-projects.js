// A failed illustration must not hide the project or its actions.
(() => {
    function hideIllustration(event) {
        event.currentTarget.closest('figure').hidden = true;
    }
    function checkImages(scope) {
        scope.querySelectorAll('.spr-projects figure img').forEach(image => {
            if (image.complete && !image.naturalWidth) {
                image.closest('figure').hidden = true;
            } else if (!image.complete) {
                image.addEventListener('error', hideIllustration, { once: true });
            }
        });
    }
    checkImages(document);
    document.addEventListener('spr:productchange', event => checkImages(event.target));
})();
