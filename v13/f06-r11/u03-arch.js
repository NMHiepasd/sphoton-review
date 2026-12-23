/* sPhoton v1.4 · U03 Services Interactive Architecture Split (Click + Scroll ONLY, zero hover-jump) */
(function () {
  var DIAGRAMS = {
    'web-booking': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="44" y="28" width="432" height="244" rx="12" fill="#131310" stroke="#fff" stroke-opacity=".2"/><line x1="44" y1="58" x2="476" y2="58" stroke="#fff" stroke-opacity=".12"/><circle cx="64" cy="43" r="3.5" fill="#e8bd51"/><circle cx="78" cy="43" r="3.5" fill="#fff" fill-opacity=".24"/><circle cx="92" cy="43" r="3.5" fill="#fff" fill-opacity=".24"/><rect x="116" y="37" width="140" height="12" rx="4" fill="#1d1c17" stroke="#fff" stroke-opacity=".12"/><rect x="64" y="76" width="112" height="176" rx="8" fill="#171612" stroke="#fff" stroke-opacity=".14"/><line x1="80" y1="102" x2="152" y2="102" stroke="#e8bd51" stroke-width="2"/><circle cx="128" cy="102" r="4.5" fill="#e8bd51"/><line x1="80" y1="136" x2="152" y2="136" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><circle cx="104" cy="136" r="4.5" fill="#e8bd51"/><line x1="80" y1="170" x2="152" y2="170" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><circle cx="140" cy="170" r="4.5" fill="#e8bd51"/><rect x="80" y="206" width="80" height="26" rx="5" fill="#e8bd51" fill-opacity=".16" stroke="#e8bd51"/><path d="M176 164H212" stroke="#e8bd51" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="194" cy="164" r="4" fill="#e8bd51" class="spr-bp-pulse"/><rect x="212" y="76" width="244" height="176" rx="8" fill="#171612" stroke="#e8bd51" stroke-opacity=".45"/><g stroke="#fff" stroke-opacity=".16" fill="#1c1b16"><rect x="230" y="96" width="44" height="36" rx="5"/><rect x="284" y="96" width="44" height="36" rx="5"/><rect x="338" y="96" width="44" height="36" rx="5"/><rect x="392" y="96" width="44" height="36" rx="5"/><rect x="230" y="144" width="44" height="36" rx="5"/><rect x="392" y="144" width="44" height="36" rx="5"/><rect x="230" y="192" width="44" height="36" rx="5"/><rect x="284" y="192" width="44" height="36" rx="5"/><rect x="338" y="192" width="44" height="36" rx="5"/><rect x="392" y="192" width="44" height="36" rx="5"/></g><rect x="284" y="144" width="98" height="36" rx="6" fill="#e8bd51" fill-opacity=".18" stroke="#e8bd51" stroke-width="1.6"/><circle cx="304" cy="162" r="4.5" fill="#e8bd51" class="spr-bp-pulse"/><line x1="316" y1="162" x2="366" y2="162" stroke="#e8bd51" stroke-width="2" stroke-linecap="round"/></svg>',
    'web-shop': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="44" y="28" width="432" height="244" rx="12" fill="#131310" stroke="#fff" stroke-opacity=".2"/><line x1="44" y1="58" x2="476" y2="58" stroke="#fff" stroke-opacity=".12"/><circle cx="64" cy="43" r="3.5" fill="#e8bd51"/><circle cx="78" cy="43" r="3.5" fill="#fff" fill-opacity=".24"/><circle cx="92" cy="43" r="3.5" fill="#fff" fill-opacity=".24"/><g transform="translate(118,162)"><polygon points="0,-42 38,-22 38,22 0,42 -38,22 -38,-22" fill="#1a1813" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.5"/><path d="M-38,-22 L0,0 L38,-22 M0,0 V42" stroke="#e8bd51" stroke-opacity=".55" stroke-width="1.3"/><circle cx="0" cy="-42" r="4" fill="#e8bd51" class="spr-bp-pulse"/></g><path d="M164 162H220" stroke="#e8bd51" stroke-width="1.8"/><circle cx="260" cy="162" r="38" fill="#1a1812" stroke="#e8bd51" stroke-width="1.6"/><circle cx="260" cy="162" r="24" stroke="#e8bd51" stroke-opacity=".35" stroke-dasharray="4 4"/><circle cx="260" cy="162" r="6" fill="#e8bd51" class="spr-bp-pulse"/><path d="M298 162H334L356 118H382 M334 162L356 206H382" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.6"/><rect x="382" y="92" width="70" height="52" rx="8" fill="#171612" stroke="#fff" stroke-opacity=".26"/><path d="M402 120h26m-8-8 8 8-8 8" stroke="#e8bd51" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="382" y="180" width="70" height="52" rx="8" fill="#171612" stroke="#fff" stroke-opacity=".26"/><path d="M404 206l9 9 16-18" stroke="#e8bd51" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'web-console': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="44" y="24" width="432" height="252" rx="12" fill="#131310" stroke="#fff" stroke-opacity=".2"/><line x1="44" y1="54" x2="476" y2="54" stroke="#fff" stroke-opacity=".12"/><circle cx="64" cy="39" r="3.5" fill="#e8bd51"/><circle cx="78" cy="39" r="3.5" fill="#fff" fill-opacity=".24"/><circle cx="92" cy="39" r="3.5" fill="#fff" fill-opacity=".24"/><circle cx="260" cy="146" r="76" stroke="#fff" stroke-opacity=".09" stroke-dasharray="3 5"/><circle cx="260" cy="146" r="46" stroke="#e8bd51" stroke-opacity=".28"/><path d="M126 98L232 136 M394 98L288 136 M126 194L232 156 M394 194L288 156" stroke="#e8bd51" stroke-opacity=".65" stroke-width="1.5"/><g fill="#191813" stroke="#fff" stroke-opacity=".3"><rect x="88" y="80" width="44" height="34" rx="6"/><rect x="388" y="80" width="44" height="34" rx="6"/><rect x="88" y="178" width="44" height="34" rx="6"/><rect x="388" y="178" width="44" height="34" rx="6"/></g><circle cx="110" cy="97" r="3.5" fill="#e8bd51"/><circle cx="410" cy="97" r="3.5" fill="#e8bd51"/><circle cx="110" cy="195" r="3.5" fill="#e8bd51"/><circle cx="410" cy="195" r="3.5" fill="#e8bd51"/><polygon points="260,114 288,130 288,162 260,178 232,162 232,130" fill="#1e1b12" stroke="#e8bd51" stroke-width="1.8"/><circle cx="260" cy="146" r="7" fill="#e8bd51" class="spr-bp-pulse"/><path d="M84 244H178L192 230L206 254L222 238L236 244H436" stroke="#e8bd51" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'mob-app': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="260" cy="150" r="118" stroke="#e8bd51" stroke-opacity=".14" stroke-dasharray="4 6"/><circle cx="260" cy="150" r="86" stroke="#e8bd51" stroke-opacity=".28"/><rect x="206" y="34" width="108" height="232" rx="18" fill="#141411" stroke="#e8bd51" stroke-width="1.8"/><line x1="244" y1="48" x2="276" y2="48" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/><rect x="220" y="68" width="80" height="58" rx="8" fill="#1d1a12" stroke="#e8bd51" stroke-opacity=".6"/><circle cx="260" cy="97" r="10" fill="#e8bd51" fill-opacity=".22" stroke="#e8bd51"/><circle cx="260" cy="97" r="4" fill="#e8bd51" class="spr-bp-pulse"/><rect x="220" y="140" width="80" height="16" rx="4" fill="#1d1c17" stroke="#fff" stroke-opacity=".16"/><rect x="220" y="166" width="56" height="12" rx="4" fill="#1d1c17" stroke="#fff" stroke-opacity=".12"/><rect x="220" y="216" width="80" height="28" rx="6" fill="#e8bd51"/><circle cx="142" cy="150" r="5" fill="#e8bd51" class="spr-bp-pulse"/><circle cx="378" cy="150" r="5" fill="#e8bd51" class="spr-bp-pulse"/><path d="M148 150H206 M314 150H372" stroke="#e8bd51" stroke-opacity=".55" stroke-dasharray="3 4"/></svg>',
    'mob-omni': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="222" y="68" width="76" height="164" rx="14" fill="#181611" stroke="#e8bd51" stroke-width="1.8"/><circle cx="260" cy="150" r="7" fill="#e8bd51" class="spr-bp-pulse"/><path d="M222 118L116 86 M222 182L116 214 M298 118L404 86 M298 182L404 214" stroke="#e8bd51" stroke-opacity=".6" stroke-width="1.5"/><rect x="56" y="58" width="66" height="48" rx="7" fill="#141411" stroke="#fff" stroke-opacity=".28"/><line x1="56" y1="72" x2="122" y2="72" stroke="#fff" stroke-opacity=".15"/><rect x="56" y="190" width="66" height="48" rx="7" fill="#141411" stroke="#fff" stroke-opacity=".28"/><circle cx="89" cy="214" r="8" stroke="#e8bd51"/><circle cx="432" cy="82" r="26" fill="#141411" stroke="#fff" stroke-opacity=".28"/><ellipse cx="432" cy="82" rx="11" ry="26" stroke="#e8bd51" stroke-opacity=".6"/><line x1="406" y1="82" x2="458" y2="82" stroke="#e8bd51" stroke-opacity=".6"/><rect x="400" y="190" width="66" height="48" rx="7" fill="#141411" stroke="#fff" stroke-opacity=".28"/><path d="M416 220v-14m17 14v-20m17 20v-10" stroke="#e8bd51" stroke-width="2" stroke-linecap="round"/></svg>',
    'mob-team': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="260" cy="150" rx="176" ry="74" stroke="#e8bd51" stroke-opacity=".4" stroke-width="1.6" stroke-dasharray="5 5"/><ellipse cx="260" cy="150" rx="124" ry="48" stroke="#fff" stroke-opacity=".14"/><rect x="230" y="88" width="60" height="124" rx="11" fill="#191712" stroke="#e8bd51" stroke-width="1.8"/><path d="M248 150l8 8 16-18" stroke="#e8bd51" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="84" cy="150" r="14" fill="#151410" stroke="#e8bd51"/><circle cx="84" cy="150" r="4.5" fill="#e8bd51" class="spr-bp-pulse"/><circle cx="436" cy="150" r="14" fill="#151410" stroke="#e8bd51"/><circle cx="436" cy="150" r="4.5" fill="#e8bd51" class="spr-bp-pulse"/><circle cx="260" cy="76" r="10" fill="#151410" stroke="#fff" stroke-opacity=".4"/><circle cx="260" cy="224" r="10" fill="#151410" stroke="#fff" stroke-opacity=".4"/></svg>',
    'dig-01': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="260,36 406,84 260,132 114,84" fill="#141411" fill-opacity=".45" stroke="#fff" stroke-opacity=".18" stroke-dasharray="4 4"/><polygon points="260,96 406,144 260,192 114,144" fill="#141411" fill-opacity=".55" stroke="#fff" stroke-opacity=".22"/><polygon points="260,156 418,208 260,260 102,208" fill="#211c11" stroke="#e8bd51" stroke-width="2"/><path d="M180,182 L338,234 M180,234 L338,182" stroke="#e8bd51" stroke-opacity=".35"/><circle cx="260" cy="208" r="7" fill="#e8bd51" class="spr-bp-pulse"/><text x="434" y="212" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">01</text><text x="424" y="148" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">02</text><text x="424" y="88" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">03</text></svg>',
    'dig-02': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="260,156 406,204 260,252 114,204" fill="#161511" stroke="#e8bd51" stroke-opacity=".4"/><path d="M260 204V144" stroke="#e8bd51" stroke-width="2"/><polygon points="260,92 418,144 260,196 102,144" fill="#211c11" stroke="#e8bd51" stroke-width="2"/><circle cx="186" cy="144" r="4" fill="#e8bd51"/><circle cx="334" cy="144" r="4" fill="#e8bd51"/><line x1="186" y1="144" x2="334" y2="144" stroke="#e8bd51" stroke-opacity=".7"/><circle cx="260" cy="144" r="7" fill="#e8bd51" class="spr-bp-pulse"/><polygon points="260,36 406,84 260,132 114,84" fill="#141411" fill-opacity=".45" stroke="#fff" stroke-opacity=".2" stroke-dasharray="4 4"/><text x="424" y="208" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">01</text><text x="434" y="148" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">02</text><text x="424" y="88" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">03</text></svg>',
    'dig-03': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="260,156 406,204 260,252 114,204" fill="#161511" stroke="#e8bd51" stroke-opacity=".35"/><polygon points="260,96 406,144 260,192 114,144" fill="#181611" stroke="#e8bd51" stroke-opacity=".55"/><path d="M260 204V84" stroke="#e8bd51" stroke-width="2"/><polygon points="260,32 418,84 260,136 102,84" fill="#231d10" stroke="#e8bd51" stroke-width="2"/><circle cx="260" cy="84" r="18" stroke="#e8bd51" stroke-opacity=".5" stroke-dasharray="3 3"/><circle cx="260" cy="84" r="7" fill="#e8bd51" class="spr-bp-pulse"/><text x="424" y="208" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">01</text><text x="424" y="148" fill="#b6afa1" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">02</text><text x="434" y="88" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">03</text></svg>',
    'ai-sales': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="#e8bd51" stroke-opacity=".55" stroke-width="1.5"><path d="M96 86H172L216 150 M96 150H216 M96 214H172L216 150"/><path d="M304 150H356L408 106 M356 150L408 194"/></g><circle cx="80" cy="86" r="12" fill="#151410" stroke="#fff" stroke-opacity=".3"/><circle cx="80" cy="150" r="12" fill="#151410" stroke="#fff" stroke-opacity=".3"/><circle cx="80" cy="214" r="12" fill="#151410" stroke="#fff" stroke-opacity=".3"/><polygon points="260,104 304,128 304,172 260,196 216,172 216,128" fill="#1e1a10" stroke="#e8bd51" stroke-width="1.8"/><circle cx="260" cy="150" r="8" fill="#e8bd51" class="spr-bp-pulse"/><rect x="408" y="86" width="52" height="40" rx="7" fill="#171612" stroke="#e8bd51" stroke-opacity=".6"/><rect x="408" y="174" width="52" height="40" rx="7" fill="#171612" stroke="#e8bd51" stroke-opacity=".6"/></svg>',
    'ai-rag': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="58" y="74" width="84" height="114" rx="7" fill="#151410" stroke="#fff" stroke-opacity=".2"/><rect x="70" y="86" width="84" height="114" rx="7" fill="#191813" stroke="#fff" stroke-opacity=".32"/><line x1="86" y1="112" x2="138" y2="112" stroke="#e8bd51" stroke-width="1.6"/><line x1="86" y1="132" x2="130" y2="132" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/><line x1="86" y1="152" x2="136" y2="152" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/><path d="M154 144H212" stroke="#e8bd51" stroke-dasharray="4 4"/><g stroke="#e8bd51" stroke-opacity=".45"><line x1="230" y1="100" x2="290" y2="144"/><line x1="230" y1="144" x2="290" y2="144"/><line x1="230" y1="188" x2="290" y2="144"/><line x1="290" y1="144" x2="346" y2="108"/><line x1="290" y1="144" x2="346" y2="180"/></g><circle cx="230" cy="100" r="5" fill="#e8bd51"/><circle cx="230" cy="144" r="5" fill="#e8bd51"/><circle cx="230" cy="188" r="5" fill="#e8bd51"/><circle cx="290" cy="144" r="7" fill="#e8bd51" class="spr-bp-pulse"/><rect x="346" y="92" width="112" height="104" rx="10" fill="#1c1911" stroke="#e8bd51" stroke-width="1.6"/><text x="402" y="149" text-anchor="middle" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="14" font-weight="700" letter-spacing="1.5">LLM · RAG</text></svg>',
    'ai-ocr': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="82" y="42" width="144" height="216" rx="10" fill="#141411" stroke="#fff" stroke-opacity=".28"/><g stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"><line x1="106" y1="80" x2="196" y2="80"/><line x1="106" y1="104" x2="178" y2="104"/><line x1="106" y1="186" x2="192" y2="186"/><line x1="106" y1="210" x2="162" y2="210"/></g><rect x="70" y="132" width="168" height="28" rx="4" fill="#e8bd51" fill-opacity=".16" stroke="#e8bd51" stroke-width="1.6"/><line x1="70" y1="146" x2="238" y2="146" stroke="#e8bd51" stroke-width="2"/><path d="M238 146H306" stroke="#e8bd51" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="272" cy="146" r="4.5" fill="#e8bd51" class="spr-bp-pulse"/><rect x="306" y="68" width="140" height="44" rx="7" fill="#181611" stroke="#e8bd51" stroke-opacity=".6"/><rect x="306" y="124" width="140" height="44" rx="7" fill="#181611" stroke="#e8bd51" stroke-opacity=".4"/><rect x="306" y="180" width="140" height="44" rx="7" fill="#181611" stroke="#fff" stroke-opacity=".2"/><text x="324" y="95" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">OCR · FIELD 01</text><text x="324" y="151" fill="#e5dfd3" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="600">OCR · FIELD 02</text><text x="324" y="207" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11">JSON / ERP SYNC</text></svg>',
    'ai-forecast': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="60" y1="244" x2="464" y2="244" stroke="#fff" stroke-opacity=".24"/><line x1="60" y1="52" x2="60" y2="244" stroke="#fff" stroke-opacity=".24"/><line x1="274" y1="52" x2="274" y2="244" stroke="#e8bd51" stroke-opacity=".35" stroke-dasharray="4 4"/><path d="M274 148 L452 72 L452 132 L274 148 Z" fill="#e8bd51" fill-opacity=".12"/><path d="M68 214 L128 190 L182 198 L230 162 L274 148" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M274 148 L338 124 L396 108 L452 96" stroke="#e8bd51" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/><circle cx="274" cy="148" r="6" fill="#e8bd51" class="spr-bp-pulse"/><circle cx="452" cy="96" r="5" fill="#e8bd51"/></svg>',
    'ai-vision': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="74" y="40" width="372" height="220" rx="10" fill="#131310" stroke="#fff" stroke-opacity=".2"/><path d="M168 96V76H188 M352 96V76H332 M168 204V224H188 M352 204V224H332" stroke="#e8bd51" stroke-width="2.2" stroke-linecap="round"/><circle cx="260" cy="150" r="46" stroke="#e8bd51" stroke-opacity=".65" stroke-width="1.5"/><circle cx="260" cy="150" r="22" stroke="#fff" stroke-opacity=".28" stroke-dasharray="3 4"/><line x1="260" y1="88" x2="260" y2="114" stroke="#e8bd51"/><line x1="260" y1="186" x2="260" y2="212" stroke="#e8bd51"/><line x1="198" y1="150" x2="224" y2="150" stroke="#e8bd51"/><line x1="296" y1="150" x2="322" y2="150" stroke="#e8bd51"/><circle cx="260" cy="150" r="5" fill="#e8bd51" class="spr-bp-pulse"/></svg>',
    'ai-iot': '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="260" cy="150" r="104" stroke="#fff" stroke-opacity=".1" stroke-dasharray="3 5"/><circle cx="260" cy="150" r="64" stroke="#e8bd51" stroke-opacity=".28"/><path d="M112 88L260 150 M408 88L260 150 M112 212L260 150 M408 212L260 150 M260 46V150" stroke="#e8bd51" stroke-opacity=".55" stroke-width="1.5"/><circle cx="112" cy="88" r="10" fill="#171612" stroke="#e8bd51"/><circle cx="408" cy="88" r="10" fill="#171612" stroke="#e8bd51"/><circle cx="112" cy="212" r="10" fill="#171612" stroke="#e8bd51"/><circle cx="408" cy="212" r="10" fill="#171612" stroke="#e8bd51"/><circle cx="260" cy="46" r="10" fill="#171612" stroke="#e8bd51"/><circle cx="260" cy="150" r="24" fill="#1e1a10" stroke="#e8bd51" stroke-width="2"/><circle cx="260" cy="150" r="6" fill="#e8bd51" class="spr-bp-pulse"/><text x="260" y="264" text-anchor="middle" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700" letter-spacing="1.6">IOT TELEMETRY STREAM</text></svg>'
  };

  var controllers = [];
  var desktopMq = window.matchMedia('(min-width: 54.01rem)');
  var scrollRaf = 0;

  document.querySelectorAll('.spr-cap[data-cap]').forEach(function (cap) {
    var items = Array.prototype.slice.call(cap.querySelectorAll('.spr-arch-item'));
    var canvas = cap.querySelector('.spr-blueprint__canvas');
    var labelEl = cap.querySelector('.spr-bp-label');
    var idxEl = cap.querySelector('.spr-bp-index');
    var captionEl = cap.querySelector('.spr-bp-caption');
    var pillsEl = cap.querySelector('.spr-bp-pills');
    var runway = cap.querySelector('.spr-pin-runway');
    var pinFill = cap.querySelector('.spr-pin-prog__fill');
    var pinLabel = cap.querySelector('.spr-pin-prog__label');
    var blueprint = cap.querySelector('.spr-blueprint');
    if (!items.length || !canvas) return;

    var state = { cap: cap, items: items, current: -1, clickLockUntil: 0 };

    function select(idx, animate) {
      if (idx < 0 || idx >= items.length || idx === state.current) return;
      state.current = idx;
      var btn = items[idx];
      var total = String(items.length).padStart(2, '0');
      var num = String(idx + 1).padStart(2, '0');
      items.forEach(function (b, i) { b.setAttribute('aria-selected', String(i === idx)); });
      if (labelEl) labelEl.textContent = btn.dataset.bpLabel || '';
      if (idxEl) idxEl.textContent = num + ' / ' + total;
      if (captionEl) captionEl.textContent = btn.dataset.bpCaption || '';
      if (pillsEl) {
        var pills = (btn.dataset.bpPills || '').split('|').filter(Boolean);
        pillsEl.innerHTML = pills.map(function (p) { return '<span class="spr-blueprint__pill">' + p + '</span>'; }).join('');
      }
      if (pinLabel) pinLabel.textContent = 'TIẾN ĐỘ · ' + num + ' / ' + total;
      var svgKey = btn.dataset.bpSvg;
      canvas.innerHTML = DIAGRAMS[svgKey] || '';
      if (animate) {
        canvas.classList.remove('spr-panel-enter');
        void canvas.offsetWidth;
        canvas.classList.add('spr-panel-enter');
      }
    }

    // Click & Keyboard ONLY (no hover-jump!)
    items.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        state.clickLockUntil = Date.now() + 900;
        select(i, true);
        if (pinFill) pinFill.style.transform = 'scaleX(' + ((i + 1) / items.length) + ')';
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var next = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          state.clickLockUntil = Date.now() + 900;
          items[next].focus();
          select(next, true);
        }
      });
    });

    state.reset = function () {
      state.clickLockUntil = 0;
      state.current = -1;
      select(0, false);
      if (pinFill) pinFill.style.transform = 'scaleX(0.12)';
    };

    state.onScroll = function () {
      if (!desktopMq.matches) return;
      var section = cap.closest('section.spr-capabilities');
      if (section && section.hidden) return;
      if (Date.now() < state.clickLockUntil) return;

      var mode = cap.dataset.mode;
      if (mode === 'pinned' && runway) {
        var stage = cap.querySelector('.spr-pin-stage');
        var stickyTop = stage ? (parseFloat(getComputedStyle(stage).top) || 76) : 76;
        var rect = runway.getBoundingClientRect();
        var stageH = stage ? stage.offsetHeight : window.innerHeight;
        var maxScroll = Math.max(1, runway.offsetHeight - stageH);
        var scrolled = stickyTop - rect.top;
        // Stay locked on 01 until the stage has cleanly settled into sticky position
        var progress = Math.max(0, Math.min(1, scrolled / maxScroll));
        if (pinFill) pinFill.style.transform = 'scaleX(' + Math.max(0.08, progress) + ')';
        var idx = 0;
        if (progress >= 0.66) idx = Math.min(items.length - 1, 2);
        else if (progress >= 0.30) idx = Math.min(items.length - 1, 1);
        select(idx, true);
        return;
      }

      if (mode === 'scrollspy') {
        var listEl = cap.querySelector('.spr-arch-list');
        if (listEl && listEl.getBoundingClientRect().top > 160) {
          select(0, false);
          return;
        }
        var bpRect = blueprint ? blueprint.getBoundingClientRect() : null;
        var anchorY = bpRect ? (bpRect.top + bpRect.height * 0.42) : (window.innerHeight * 0.4);
        var bestIdx = state.current < 0 ? 0 : state.current;
        var bestDist = Infinity;
        items.forEach(function (el, i) {
          var r = el.getBoundingClientRect();
          var d = Math.abs((r.top + r.height * 0.5) - anchorY);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        });
        select(bestIdx, true);
      }
    };

    select(0, false);
    controllers.push(state);
  });

  function handleScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      controllers.forEach(function (c) { c.onScroll(); });
    });
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll);

  // Reset active slide to 01 + animate active tab panel + ensure scroll top on every service tab switch
  var picker = document.querySelector('.spr-switch');
  if (picker) {
    var lastPanelId = '';
    var obs = new MutationObserver(function () {
      var activeTab = picker.querySelector('[aria-selected="true"]');
      if (!activeTab) return;
      var panelId = activeTab.getAttribute('aria-controls');
      if (!panelId || panelId === lastPanelId) return;
      var isSwitch = lastPanelId !== '';
      lastPanelId = panelId;
      var panel = document.getElementById(panelId);
      if (!panel) return;
      controllers.forEach(function (c) {
        if (panel.contains(c.cap)) c.reset();
      });
      if (isSwitch) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        panel.classList.remove('spr-panel-enter');
        void panel.offsetWidth;
        panel.classList.add('spr-panel-enter');
      }
      if (window.sprMotionV14) window.sprMotionV14.refresh(panel);
    });
    obs.observe(picker, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  }
})();
