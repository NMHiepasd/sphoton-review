(() => {
    const root = document.body;
    const word = root.querySelector('.spr-signature__word');
    if (!word || !window.IntersectionObserver) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    // The same four CSS layers, delays, stops and ease-in-out curves as M4.
    const compact = matchMedia('(max-width:42.5rem)');
    const nodes = [...word.querySelectorAll('.spr-signature__lights i')];
    let tracks, timer, since, elapsed = 0;
    function geometry() {
      tracks = nodes.map(node => {
        const style = getComputedStyle(node);
        const value = key => parseFloat(style.getPropertyValue('--'+key));
        return [node.style, value('time')*1000, -value('phase')*1000, value('dx'), value('dy')];
      });
    }
    // Invert the time coordinate of cubic-bezier(.42,0,.58,1).
    function ease(x) {
      let t=x;
      for(let i=0;i<3;i++)
        t -= (t*(1.26+t*(-.78+.52*t))-x)/(1.26+t*(-1.56+1.56*t));
      return t*t*(3-2*t);
    }
    function draw(ms) {
      for (const [style,duration,offset,x,y] of tracks) {
        const t=((ms+offset)%duration)/duration;
        const f=ease(t<.48?t/.48:(1-t)/.52);
        const light=t<.19?.04+.96*ease(t/.19):
          t<.48?1-.17*ease((t-.19)/.29):
          t<.76?.83+.14*ease((t-.48)/.28):.97-.93*ease((t-.76)/.24);
        style.transform='translate('+(x*f).toFixed(3)+'px,'+(y*f).toFixed(3)+'px)';
        style.opacity=light.toFixed(4);
      }
    }
    function sample() { draw(elapsed + performance.now()-since); }
    function run(active) {
      if (active && !timer) {
        geometry();
        since=performance.now();
        sample();
        timer=setInterval(sample,50);
      } else if (!active && timer) {
        elapsed+=performance.now()-since;
        clearInterval(timer);
        timer=0;
      }
    }
    compact.addEventListener('change',geometry);
    function sync() {
      const locked = reduced.matches || root.matches('.spr-reduced,[data-spr-static]');
      const enabled = !locked;
      const blocked = document.hidden || root.matches('.spr-locked,.spr-drawer-open') ||
        root.querySelector('dialog[open],.spr-head [aria-expanded=true]');
      run(enabled && visible && !blocked);
    }
    const observer = new MutationObserver(sync);
    observer.observe(root, {attributes:true,attributeFilter:['class','data-spr-static']});
    root.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(e =>
      observer.observe(e, {attributes:true,attributeFilter:['open','aria-expanded']}));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin:'-70px 0px 0px'}).observe(word);
    sync();
})();
