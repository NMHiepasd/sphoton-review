/* sPhoton v1.4 · U03 Services Interactive Architecture Split (Click + Scroll ONLY, zero hover-jump) */
(function () {
  // Shared architectural space & photon backdrop injected into every SVG schematic (ambient glow + coordinate axes + fine photon stardust)
  var SPACE_BACKDROP =
    '<defs>' +
      '<radialGradient id="sprBpGlow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#fff6cf" stop-opacity=".26"/>' +
        '<stop offset="44%" stop-color="#e8bd51" stop-opacity=".11"/>' +
        '<stop offset="100%" stop-color="#080808" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="sprBpNode" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#fff9db" stop-opacity="1"/>' +
        '<stop offset="32%" stop-color="#f2ca63" stop-opacity=".68"/>' +
        '<stop offset="100%" stop-color="#e8bd51" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +
    '<ellipse cx="260" cy="150" rx="228" ry="126" fill="url(#sprBpGlow)"/>' +
    '<line x1="18" y1="150" x2="502" y2="150" stroke="#e8bd51" stroke-opacity=".08" stroke-dasharray="2 6"/>' +
    '<line x1="260" y1="12" x2="260" y2="288" stroke="#e8bd51" stroke-opacity=".08" stroke-dasharray="2 6"/>' +
    '<ellipse cx="260" cy="150" rx="206" ry="104" stroke="#e8bd51" stroke-opacity=".11" transform="rotate(-8 260 150)"/>' +
    '<g fill="#ffe8a2">' +
      '<circle cx="48" cy="46" r="1.1" opacity=".55"/><circle cx="96" cy="28" r="1.4" opacity=".4"/>' +
      '<circle cx="152" cy="54" r="1" opacity=".6"/><circle cx="218" cy="26" r="1.2" opacity=".45"/>' +
      '<circle cx="318" cy="34" r="1.5" opacity=".5"/><circle cx="394" cy="42" r="1" opacity=".6"/>' +
      '<circle cx="468" cy="58" r="1.3" opacity=".45"/><circle cx="482" cy="118" r="1" opacity=".5"/>' +
      '<circle cx="456" cy="212" r="1.4" opacity=".55"/><circle cx="412" cy="262" r="1.1" opacity=".45"/>' +
      '<circle cx="332" cy="272" r="1.3" opacity=".4"/><circle cx="204" cy="268" r="1.1" opacity=".55"/>' +
      '<circle cx="118" cy="254" r="1.5" opacity=".45"/><circle cx="58" cy="222" r="1" opacity=".6"/>' +
      '<circle cx="38" cy="126" r="1.3" opacity=".45"/><circle cx="176" cy="226" r=".9" opacity=".5"/>' +
      '<circle cx="364" cy="96" r="1" opacity=".55"/><circle cx="144" cy="108" r=".9" opacity=".45"/>' +
    '</g>';

  function spark(cls) {
    return '<g class="spr-bp-spark spr-bp-spark--' + cls + '"><circle r="11" fill="url(#sprBpNode)"/><circle r="2.4" fill="#fff9db"/></g>';
  }

  function wrapSpace(inner, sparks) {
    var sparkMarkup = (sparks || []).map(spark).join('');
    return '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg">' + SPACE_BACKDROP + inner + sparkMarkup + '</svg>';
  }

  var DIAGRAMS = {
    'web-booking': wrapSpace(
      '<g stroke="#fff" stroke-opacity=".16" fill="#13120e">' +
        '<rect x="54" y="66" width="114" height="168" rx="6" stroke="#e8bd51" stroke-opacity=".35"/>' +
        '<rect x="208" y="66" width="258" height="168" rx="6" stroke="#e8bd51" stroke-opacity=".5"/>' +
      '</g>' +
      '<line x1="72" y1="104" x2="150" y2="104" stroke="#e8bd51" stroke-width="1.8"/><circle cx="122" cy="104" r="4" fill="#fff6cf"/>' +
      '<line x1="72" y1="146" x2="150" y2="146" stroke="#fff" stroke-opacity=".28" stroke-width="1.6"/><circle cx="98" cy="146" r="4" fill="#e8bd51"/>' +
      '<line x1="72" y1="188" x2="150" y2="188" stroke="#fff" stroke-opacity=".28" stroke-width="1.6"/><circle cx="136" cy="188" r="4" fill="#e8bd51"/>' +
      '<path d="M168 150H208" stroke="#e8bd51" stroke-width="1.8" class="spr-bp-flow"/>' +
      '<g stroke="#fff" stroke-opacity=".14" fill="#171611">' +
        '<rect x="228" y="86" width="46" height="36" rx="4"/><rect x="286" y="86" width="46" height="36" rx="4"/><rect x="344" y="86" width="46" height="36" rx="4"/><rect x="402" y="86" width="46" height="36" rx="4"/>' +
        '<rect x="228" y="132" width="46" height="36" rx="4"/><rect x="402" y="132" width="46" height="36" rx="4"/>' +
        '<rect x="228" y="178" width="46" height="36" rx="4"/><rect x="286" y="178" width="46" height="36" rx="4"/><rect x="344" y="178" width="46" height="36" rx="4"/><rect x="402" y="178" width="46" height="36" rx="4"/>' +
      '</g>' +
      '<rect x="286" y="132" width="104" height="36" rx="5" fill="#e8bd51" fill-opacity=".2" stroke="#fff3c4" stroke-width="1.8" class="spr-bp-core"/>' +
      '<circle cx="308" cy="150" r="18" fill="url(#sprBpNode)" class="spr-bp-pulse"/>' +
      '<circle cx="308" cy="150" r="3" fill="#fff9db"/>' +
      '<line x1="320" y1="150" x2="374" y2="150" stroke="#ffe8a2" stroke-width="1.8" stroke-linecap="round"/>',
      ['hx']
    ),
    'web-shop': wrapSpace(
      '<g transform="translate(114,150)">' +
        '<polygon points="0,-46 42,-24 42,24 0,46 -42,24 -42,-24" fill="#16140f" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.5"/>' +
        '<path d="M-42,-24 L0,0 L42,-24 M0,0 V46" stroke="#e8bd51" stroke-opacity=".5" stroke-width="1.3"/>' +
        '<circle cx="0" cy="-46" r="14" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="0" cy="-46" r="2.5" fill="#fff9db"/>' +
      '</g>' +
      '<path d="M160 150H220" stroke="#e8bd51" stroke-width="1.8" class="spr-bp-flow"/>' +
      '<circle cx="260" cy="150" r="40" fill="#16140e" stroke="#fff3c4" stroke-width="1.8" class="spr-bp-core"/>' +
      '<circle cx="260" cy="150" r="25" stroke="#e8bd51" stroke-opacity=".35" stroke-dasharray="3 5"/>' +
      '<circle cx="260" cy="150" r="22" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="150" r="3.5" fill="#fff9db"/>' +
      '<path d="M300 150H336L362 104H396 M336 150L362 196H396" stroke="#e8bd51" stroke-width="1.7" class="spr-bp-flow"/>' +
      '<rect x="396" y="78" width="66" height="52" rx="6" fill="#151410" stroke="#e8bd51" stroke-opacity=".45"/>' +
      '<path d="M416 104h24m-7-7 7 7-7 7" stroke="#ffe8a2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="396" y="170" width="66" height="52" rx="6" fill="#151410" stroke="#e8bd51" stroke-opacity=".45"/>' +
      '<path d="M418 196l8 8 15-16" stroke="#ffe8a2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      ['hx', 'hx2']
    ),
    'web-console': wrapSpace(
      '<circle cx="260" cy="144" r="96" stroke="#e8bd51" stroke-opacity=".14" stroke-dasharray="3 6"/>' +
      '<circle cx="260" cy="144" r="54" stroke="#e8bd51" stroke-opacity=".3"/>' +
      '<path d="M114 88L230 132 M406 88L290 132 M114 200L230 156 M406 200L290 156" stroke="#e8bd51" stroke-opacity=".78" stroke-width="1.6" class="spr-bp-flow"/>' +
      '<g fill="#151410" stroke="#e8bd51" stroke-opacity=".42">' +
        '<rect x="74" y="70" width="44" height="34" rx="5"/><rect x="402" y="70" width="44" height="34" rx="5"/>' +
        '<rect x="74" y="184" width="44" height="34" rx="5"/><rect x="402" y="184" width="44" height="34" rx="5"/>' +
      '</g>' +
      '<circle cx="96" cy="87" r="3" fill="#ffe8a2"/><circle cx="424" cy="87" r="3" fill="#ffe8a2"/>' +
      '<circle cx="96" cy="201" r="3" fill="#ffe8a2"/><circle cx="424" cy="201" r="3" fill="#ffe8a2"/>' +
      '<polygon points="260,108 292,126 292,162 260,180 228,162 228,126" fill="#1b170e" stroke="#fff3c4" stroke-width="1.9" class="spr-bp-core"/>' +
      '<circle cx="260" cy="144" r="24" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="144" r="4" fill="#fff9db"/>' +
      '<path d="M72 252H180L196 238L212 262L228 246L244 252H448" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      ['diag1', 'diag2']
    ),
    'mob-app': wrapSpace(
      '<circle cx="260" cy="150" r="122" stroke="#e8bd51" stroke-opacity=".14" stroke-dasharray="4 7"/>' +
      '<circle cx="260" cy="150" r="88" stroke="#e8bd51" stroke-opacity=".28"/>' +
      '<rect x="206" y="34" width="108" height="232" rx="18" fill="#14130f" stroke="#fff3c4" stroke-width="1.8" class="spr-bp-core"/>' +
      '<line x1="244" y1="48" x2="276" y2="48" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="220" y="68" width="80" height="58" rx="7" fill="#1c180f" stroke="#e8bd51" stroke-opacity=".55"/>' +
      '<circle cx="260" cy="97" r="20" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="97" r="3.5" fill="#fff9db"/>' +
      '<rect x="220" y="140" width="80" height="16" rx="4" fill="#1c1b15" stroke="#fff" stroke-opacity=".16"/>' +
      '<rect x="220" y="166" width="56" height="12" rx="4" fill="#1c1b15" stroke="#fff" stroke-opacity=".12"/>' +
      '<rect x="220" y="216" width="80" height="28" rx="6" fill="#e8bd51" fill-opacity=".2" stroke="#e8bd51"/>' +
      '<path d="M126 150H206 M314 150H394" stroke="#e8bd51" stroke-width="1.6" class="spr-bp-flow"/>' +
      '<circle cx="126" cy="150" r="14" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="126" cy="150" r="3" fill="#fff9db"/>' +
      '<circle cx="394" cy="150" r="14" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="394" cy="150" r="3" fill="#fff9db"/>',
      ['hx', 'hx2']
    ),
    'mob-omni': wrapSpace(
      '<rect x="222" y="68" width="76" height="164" rx="14" fill="#17150f" stroke="#fff3c4" stroke-width="1.9" class="spr-bp-core"/>' +
      '<circle cx="260" cy="150" r="22" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="150" r="3.5" fill="#fff9db"/>' +
      '<path d="M222 118L116 86 M222 182L116 214 M298 118L404 86 M298 182L404 214" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.6" class="spr-bp-flow"/>' +
      '<rect x="54" y="58" width="66" height="48" rx="6" fill="#14130f" stroke="#e8bd51" stroke-opacity=".35"/><line x1="54" y1="72" x2="120" y2="72" stroke="#fff" stroke-opacity=".15"/>' +
      '<rect x="54" y="190" width="66" height="48" rx="6" fill="#14130f" stroke="#e8bd51" stroke-opacity=".35"/><circle cx="87" cy="214" r="8" stroke="#e8bd51"/>' +
      '<circle cx="432" cy="82" r="26" fill="#14130f" stroke="#e8bd51" stroke-opacity=".35"/><ellipse cx="432" cy="82" rx="11" ry="26" stroke="#e8bd51" stroke-opacity=".6"/><line x1="406" y1="82" x2="458" y2="82" stroke="#e8bd51" stroke-opacity=".6"/>' +
      '<rect x="400" y="190" width="66" height="48" rx="6" fill="#14130f" stroke="#e8bd51" stroke-opacity=".35"/><path d="M416 220v-14m17 14v-20m17 20v-10" stroke="#e8bd51" stroke-width="2" stroke-linecap="round"/>',
      ['diag1', 'diag2']
    ),
    'mob-team': wrapSpace(
      '<ellipse cx="260" cy="150" rx="184" ry="78" stroke="#e8bd51" stroke-opacity=".55" stroke-width="1.6" class="spr-bp-flow"/>' +
      '<ellipse cx="260" cy="150" rx="126" ry="48" stroke="#fff" stroke-opacity=".14"/>' +
      '<rect x="230" y="88" width="60" height="124" rx="11" fill="#18160f" stroke="#fff3c4" stroke-width="1.9" class="spr-bp-core"/>' +
      '<path d="M248 150l8 8 16-18" stroke="#ffe8a2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="76" cy="150" r="16" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="76" cy="150" r="3" fill="#fff9db"/>' +
      '<circle cx="444" cy="150" r="16" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="444" cy="150" r="3" fill="#fff9db"/>' +
      '<circle cx="260" cy="72" r="7" fill="#151410" stroke="#e8bd51"/><circle cx="260" cy="228" r="7" fill="#151410" stroke="#e8bd51"/>',
      ['hx', 'hx2']
    ),
    'dig-01': wrapSpace(
      '<polygon points="260,36 406,84 260,132 114,84" fill="#14130f" fill-opacity=".4" stroke="#fff" stroke-opacity=".16" stroke-dasharray="4 5"/>' +
      '<polygon points="260,96 406,144 260,192 114,144" fill="#14130f" fill-opacity=".52" stroke="#fff" stroke-opacity=".22"/>' +
      '<polygon points="260,156 420,208 260,260 100,208" fill="#211b0f" stroke="#fff3c4" stroke-width="2" class="spr-bp-core"/>' +
      '<path d="M180,182 L340,234 M180,234 L340,182" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<circle cx="260" cy="208" r="24" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="208" r="4" fill="#fff9db"/>' +
      '<text x="436" y="212" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">01</text>' +
      '<text x="424" y="148" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">02</text>' +
      '<text x="424" y="88" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">03</text>',
      ['vy']
    ),
    'dig-02': wrapSpace(
      '<polygon points="260,156 406,204 260,252 114,204" fill="#16140f" stroke="#e8bd51" stroke-opacity=".42"/>' +
      '<path d="M260 204V144" stroke="#e8bd51" stroke-width="2" class="spr-bp-flow"/>' +
      '<polygon points="260,92 420,144 260,196 100,144" fill="#211b0f" stroke="#fff3c4" stroke-width="2" class="spr-bp-core"/>' +
      '<line x1="176" y1="144" x2="344" y2="144" stroke="#e8bd51" stroke-opacity=".75" class="spr-bp-flow"/>' +
      '<circle cx="176" cy="144" r="3.5" fill="#ffe8a2"/><circle cx="344" cy="144" r="3.5" fill="#ffe8a2"/>' +
      '<circle cx="260" cy="144" r="24" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="144" r="4" fill="#fff9db"/>' +
      '<polygon points="260,36 406,84 260,132 114,84" fill="#14130f" fill-opacity=".4" stroke="#fff" stroke-opacity=".18" stroke-dasharray="4 5"/>' +
      '<text x="424" y="208" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">01</text>' +
      '<text x="436" y="148" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">02</text>' +
      '<text x="424" y="88" fill="#6f6a5e" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">03</text>',
      ['vy', 'hx']
    ),
    'dig-03': wrapSpace(
      '<polygon points="260,156 406,204 260,252 114,204" fill="#16140f" stroke="#e8bd51" stroke-opacity=".35"/>' +
      '<polygon points="260,96 406,144 260,192 114,144" fill="#18160f" stroke="#e8bd51" stroke-opacity=".55"/>' +
      '<path d="M260 204V84" stroke="#e8bd51" stroke-width="2" class="spr-bp-flow"/>' +
      '<polygon points="260,32 420,84 260,136 100,84" fill="#231c0e" stroke="#fff3c4" stroke-width="2" class="spr-bp-core"/>' +
      '<circle cx="260" cy="84" r="26" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="84" r="4" fill="#fff9db"/>' +
      '<text x="424" y="208" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">01</text>' +
      '<text x="424" y="148" fill="#b6afa1" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">02</text>' +
      '<text x="436" y="88" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="13" font-weight="700">03</text>',
      ['vy']
    ),
    'ai-sales': wrapSpace(
      '<g stroke="#e8bd51" stroke-opacity=".7" stroke-width="1.6" class="spr-bp-flow">' +
        '<path d="M96 86H172L216 150 M96 150H216 M96 214H172L216 150"/>' +
        '<path d="M304 150H356L408 106 M356 150L408 194"/>' +
      '</g>' +
      '<circle cx="80" cy="86" r="11" fill="#151410" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<circle cx="80" cy="150" r="11" fill="#151410" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<circle cx="80" cy="214" r="11" fill="#151410" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<polygon points="260,104 304,128 304,172 260,196 216,172 216,128" fill="#1d180e" stroke="#fff3c4" stroke-width="1.9" class="spr-bp-core"/>' +
      '<circle cx="260" cy="150" r="24" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="150" r="4" fill="#fff9db"/>' +
      '<rect x="408" y="86" width="52" height="40" rx="6" fill="#16140f" stroke="#e8bd51" stroke-opacity=".6"/>' +
      '<rect x="408" y="174" width="52" height="40" rx="6" fill="#16140f" stroke="#e8bd51" stroke-opacity=".6"/>',
      ['hx', 'hx2']
    ),
    'ai-rag': wrapSpace(
      '<rect x="58" y="74" width="84" height="114" rx="6" fill="#151410" stroke="#fff" stroke-opacity=".2"/>' +
      '<rect x="70" y="86" width="84" height="114" rx="6" fill="#181610" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<line x1="86" y1="112" x2="138" y2="112" stroke="#e8bd51" stroke-width="1.6"/>' +
      '<line x1="86" y1="132" x2="130" y2="132" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/>' +
      '<line x1="86" y1="152" x2="136" y2="152" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/>' +
      '<path d="M154 144H218" stroke="#e8bd51" stroke-width="1.6" class="spr-bp-flow"/>' +
      '<g stroke="#e8bd51" stroke-opacity=".55" stroke-width="1.4">' +
        '<line x1="230" y1="100" x2="290" y2="144"/><line x1="230" y1="144" x2="290" y2="144"/><line x1="230" y1="188" x2="290" y2="144"/>' +
        '<line x1="290" y1="144" x2="346" y2="108"/><line x1="290" y1="144" x2="346" y2="180"/>' +
      '</g>' +
      '<circle cx="230" cy="100" r="4" fill="#ffe8a2"/><circle cx="230" cy="144" r="4" fill="#ffe8a2"/><circle cx="230" cy="188" r="4" fill="#ffe8a2"/>' +
      '<circle cx="290" cy="144" r="20" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="290" cy="144" r="3.5" fill="#fff9db"/>' +
      '<rect x="346" y="92" width="112" height="104" rx="8" fill="#1b170e" stroke="#fff3c4" stroke-width="1.8" class="spr-bp-core"/>' +
      '<text x="402" y="149" text-anchor="middle" fill="#ffe8a2" font-family="IBM Plex Sans,sans-serif" font-size="14" font-weight="700" letter-spacing="1.5">LLM · RAG</text>',
      ['hx']
    ),
    'ai-ocr': wrapSpace(
      '<rect x="82" y="42" width="144" height="216" rx="8" fill="#14130f" stroke="#fff" stroke-opacity=".26"/>' +
      '<g stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"><line x1="106" y1="80" x2="196" y2="80"/><line x1="106" y1="104" x2="178" y2="104"/><line x1="106" y1="186" x2="192" y2="186"/><line x1="106" y1="210" x2="162" y2="210"/></g>' +
      '<rect x="70" y="132" width="168" height="28" rx="4" fill="#e8bd51" fill-opacity=".22" stroke="#fff3c4" stroke-width="1.8" class="spr-bp-core"/>' +
      '<line x1="70" y1="146" x2="238" y2="146" stroke="#fff4c4" stroke-width="1.8"/>' +
      '<path d="M238 146H306" stroke="#e8bd51" stroke-width="1.8" class="spr-bp-flow"/>' +
      '<circle cx="272" cy="146" r="16" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="272" cy="146" r="3" fill="#fff9db"/>' +
      '<rect x="306" y="68" width="140" height="44" rx="6" fill="#18160f" stroke="#e8bd51" stroke-opacity=".6"/>' +
      '<rect x="306" y="124" width="140" height="44" rx="6" fill="#18160f" stroke="#e8bd51" stroke-opacity=".4"/>' +
      '<rect x="306" y="180" width="140" height="44" rx="6" fill="#18160f" stroke="#fff" stroke-opacity=".2"/>' +
      '<text x="324" y="95" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700">OCR · FIELD 01</text>' +
      '<text x="324" y="151" fill="#e5dfd3" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="600">OCR · FIELD 02</text>' +
      '<text x="324" y="207" fill="#8f887b" font-family="IBM Plex Sans,sans-serif" font-size="11">JSON / ERP SYNC</text>',
      ['hx']
    ),
    'ai-forecast': wrapSpace(
      '<line x1="60" y1="244" x2="464" y2="244" stroke="#fff" stroke-opacity=".24"/>' +
      '<line x1="60" y1="52" x2="60" y2="244" stroke="#fff" stroke-opacity=".24"/>' +
      '<line x1="274" y1="52" x2="274" y2="244" stroke="#e8bd51" stroke-opacity=".35" stroke-dasharray="4 4"/>' +
      '<path d="M274 148 L452 72 L452 132 L274 148 Z" fill="#e8bd51" fill-opacity=".14"/>' +
      '<path d="M68 214 L128 190 L182 198 L230 162 L274 148" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M274 148 L338 124 L396 108 L452 96" stroke="#e8bd51" stroke-width="2.4" class="spr-bp-flow" stroke-linecap="round"/>' +
      '<circle cx="274" cy="148" r="20" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="274" cy="148" r="3.5" fill="#fff9db"/>' +
      '<circle cx="452" cy="96" r="14" fill="url(#sprBpNode)"/><circle cx="452" cy="96" r="3" fill="#fff9db"/>',
      ['slope']
    ),
    'ai-vision': wrapSpace(
      '<path d="M168 96V76H188 M352 96V76H332 M168 204V224H188 M352 204V224H332" stroke="#e8bd51" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="260" cy="150" r="62" stroke="#e8bd51" stroke-opacity=".3" stroke-dasharray="4 6"/>' +
      '<circle cx="260" cy="150" r="38" stroke="#fff3c4" stroke-opacity=".9" stroke-width="1.8" class="spr-bp-core"/>' +
      '<line x1="260" y1="74" x2="260" y2="112" stroke="#e8bd51"/><line x1="260" y1="188" x2="260" y2="226" stroke="#e8bd51"/>' +
      '<line x1="184" y1="150" x2="222" y2="150" stroke="#e8bd51"/><line x1="298" y1="150" x2="336" y2="150" stroke="#e8bd51"/>' +
      '<circle cx="260" cy="150" r="22" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="150" r="3.5" fill="#fff9db"/>',
      ['diag1', 'diag2']
    ),
    'ai-iot': wrapSpace(
      '<circle cx="260" cy="150" r="108" stroke="#e8bd51" stroke-opacity=".14" stroke-dasharray="3 6"/>' +
      '<circle cx="260" cy="150" r="64" stroke="#e8bd51" stroke-opacity=".3"/>' +
      '<path d="M112 88L260 150 M408 88L260 150 M112 212L260 150 M408 212L260 150 M260 46V150" stroke="#e8bd51" stroke-opacity=".75" stroke-width="1.5" class="spr-bp-flow"/>' +
      '<circle cx="112" cy="88" r="8" fill="#17150f" stroke="#e8bd51"/><circle cx="408" cy="88" r="8" fill="#17150f" stroke="#e8bd51"/>' +
      '<circle cx="112" cy="212" r="8" fill="#17150f" stroke="#e8bd51"/><circle cx="408" cy="212" r="8" fill="#17150f" stroke="#e8bd51"/>' +
      '<circle cx="260" cy="46" r="8" fill="#17150f" stroke="#e8bd51"/>' +
      '<circle cx="260" cy="150" r="24" fill="#1d180e" stroke="#fff3c4" stroke-width="1.9" class="spr-bp-core"/>' +
      '<circle cx="260" cy="150" r="22" fill="url(#sprBpNode)" class="spr-bp-pulse"/><circle cx="260" cy="150" r="4" fill="#fff9db"/>' +
      '<text x="260" y="268" text-anchor="middle" fill="#e8bd51" font-family="IBM Plex Sans,sans-serif" font-size="11" font-weight="700" letter-spacing="1.6">IOT TELEMETRY STREAM</text>',
      ['diag1', 'diag2']
    )
  };

  var controllers = [];
  var desktopMq = window.matchMedia('(min-width: 54.01rem)');
  var tallMq = window.matchMedia('(min-height: 741px)');
  var scrollRaf = 0;

  // Auto-pause GPU photon animations whenever a .spr-cap section is offscreen
  var pauseObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.target.dataset.paused = entry.isIntersecting ? 'false' : 'true';
    });
  }, { rootMargin: '120px 0px' }) : null;

  document.querySelectorAll('.spr-cap[data-cap]').forEach(function (cap) {
    var items = Array.prototype.slice.call(cap.querySelectorAll('.spr-arch-item'));
    var canvas = cap.querySelector('.spr-blueprint__canvas');
    var labelEl = cap.querySelector('.spr-bp-label');
    var idxEl = cap.querySelector('.spr-bp-index');
    var captionEl = cap.querySelector('.spr-bp-caption');
    var pillsEl = cap.querySelector('.spr-bp-pills');
    var runway = cap.querySelector('.spr-pin-runway');
    var stage = cap.querySelector('.spr-pin-stage');
    var listEl = cap.querySelector('.spr-arch-list');
    var pinFill = cap.querySelector('.spr-pin-prog__fill');
    var pinLabel = cap.querySelector('.spr-pin-prog__label');
    var blueprint = cap.querySelector('.spr-blueprint');
    var splitEl = cap.querySelector('.spr-arch-split');
    var section = cap.closest('section.spr-capabilities');
    if (!items.length || !canvas) return;

    function placeBlueprint(idx) {
      if (!blueprint || !splitEl) return;
      if (desktopMq.matches) {
        if (blueprint.parentElement !== splitEl) splitEl.appendChild(blueprint);
      } else {
        var btn = items[idx];
        if (btn && btn.nextElementSibling !== blueprint) {
          btn.insertAdjacentElement('afterend', blueprint);
        }
      }
    }

    if (pauseObserver) pauseObserver.observe(cap);

    var state = {
      cap: cap,
      items: items,
      current: -1,
      clickLockUntil: 0,
      stickyTop: 76,
      maxScroll: 1
    };

    state.measure = function () {
      placeBlueprint(state.current >= 0 ? state.current : 0);
      if (!desktopMq.matches || (section && section.hidden)) return;
      if (cap.dataset.mode === 'pinned' && runway && stage) {
        state.stickyTop = parseFloat(getComputedStyle(stage).top) || 76;
        var stageH = stage.offsetHeight || window.innerHeight;
        state.maxScroll = Math.max(1, runway.offsetHeight - stageH);
      }
    };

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
      if (pinLabel) pinLabel.textContent = (cap.dataset.progPrefix || 'TIẾN ĐỘ') + ' · ' + num + ' / ' + total;
      var svgKey = btn.dataset.bpSvg;
      var capKey = cap.dataset.cap || 'c';
      canvas.innerHTML = (DIAGRAMS[svgKey] || '').replace(/sprBpGlow/g, 'sprBpGlow-' + capKey).replace(/sprBpNode/g, 'sprBpNode-' + capKey);
      placeBlueprint(idx);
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
      requestAnimationFrame(state.measure);
    };

    state.onScroll = function () {
      if (!desktopMq.matches || !tallMq.matches) return;
      if (section && section.hidden) return;
      if (Date.now() < state.clickLockUntil) return;

      var mode = cap.dataset.mode;
      if (mode === 'pinned' && runway) {
        // Zero getComputedStyle / offsetHeight inside scroll loop (uses cached stickyTop & maxScroll)
        var rectTop = runway.getBoundingClientRect().top;
        var scrolled = state.stickyTop - rectTop;
        var progress = Math.max(0, Math.min(1, scrolled / state.maxScroll));
        if (pinFill) pinFill.style.transform = 'scaleX(' + Math.max(0.08, progress) + ')';
        var idx = 0;
        if (progress >= 0.66) idx = Math.min(items.length - 1, 2);
        else if (progress >= 0.30) idx = Math.min(items.length - 1, 1);
        select(idx, true);
        return;
      }

      if (mode === 'scrollspy') {
        if (listEl && listEl.getBoundingClientRect().top > 160) {
          select(0, false);
          return;
        }
        var bpRect = blueprint ? blueprint.getBoundingClientRect() : null;
        var anchorY = bpRect ? (bpRect.top + bpRect.height * 0.42) : (window.innerHeight * 0.4);
        var bestIdx = state.current < 0 ? 0 : state.current;
        var bestDist = Infinity;
        for (var i = 0; i < items.length; i++) {
          var r = items[i].getBoundingClientRect();
          var d = Math.abs((r.top + r.height * 0.5) - anchorY);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        select(bestIdx, true);
      }
    };

    select(0, false);
    state.measure();
    controllers.push(state);
  });

  function handleScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      controllers.forEach(function (c) { c.onScroll(); });
    });
  }
  function handleResize() {
    controllers.forEach(function (c) { c.measure(); });
    handleScroll();
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });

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
        if (window.sprMotionV14) {
          requestAnimationFrame(function () {
            window.sprMotionV14.replay();
          });
        }
      } else if (window.sprMotionV14) {
        window.sprMotionV14.refresh(panel);
      }
    });
    obs.observe(picker, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  }
})();
