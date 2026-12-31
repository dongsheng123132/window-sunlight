import { example, valid, ranges, seasons, estimate, minutesAtSpot } from './solar.mjs';

export function result(p, zh) {
  const r = estimate(p);
  const t = (en,cn) => zh ? cn : en;
  const span = r.state === 'patch' ? r.near.toFixed(2)+'–'+r.far.toFixed(2)+' m' : '';
  const summary = {
    night:t('Sun at or below the horizon','太阳尚未升起或已落下'),
    behind:t('Sun behind or parallel to the window','太阳在窗背面或与窗面平行'),
    outside:t('Rays miss the floor inside this room','直射光没有落在房间地板上'),
    patch:t('Sunlit floor depth ','地板光斑进深 ')+span
  }[r.state];
  const total = minutesAtSpot(p);
  const time = String(Math.floor(p.hour)).padStart(2,'0')+':'+String(Math.round(p.hour%1*60)).padStart(2,'0');
  // Window at the bottom of the plan. Facing out, right is screen left.
  const points = (r.polygon || []).map(([x,y]) => (270-x*90).toFixed(2)+','+(398-y*90).toFixed(2)).join(' ');
  const status = r.hit ? t('In direct sun','此处有直射') : t('Out of direct sun','此处无直射');
  return `<div class="sun-status"><strong>${status}</strong><span>${time} · ${t('Solar time','太阳时')}</span></div>
  <svg viewBox="0 0 540 456" role="img" aria-label="${summary} · ${status}">
    <defs>
      <pattern id="grid" width="90" height="90" x="45" y="38" patternUnits="userSpaceOnUse"><path d="M0 90V0H90" stroke="#becbc5" opacity=".36" fill="none"/></pattern>
      <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#eba64b"/><stop offset="1" stop-color="#ffe3a2"/></linearGradient>
      <clipPath id="floor"><rect x="45" y="38" width="450" height="360"/></clipPath>
    </defs>
    <g fill="#d3ded9" text-anchor="middle" font-size="17">
      <text x="270" y="24">5 m</text>
      ${[1,2,3,4].map(n=>`<text x="20" y="${404-90*n}">${n} m</text>`).join('')}
      <text x="270" y="435">${t('Window','窗户')} · ${p.width} m</text>
    </g>
    <rect x="45" y="38" width="450" height="360" fill="#24473e" stroke="#c8d4cd" stroke-width="3"/>
    <polygon clip-path="url(#floor)" points="${points}" fill="url(#beam)"/>
    <rect x="45" y="38" width="450" height="360" fill="url(#grid)"/>
    <path d="M${270-p.width*45} 398h${p.width*90}" stroke="#ffcc75" stroke-width="10"/>
    <path d="M270 398v-${90*p.depth}" stroke="#fff" stroke-width="2" stroke-dasharray="5 6"/>
    <g transform="translate(270 ${398-p.depth*90})">
      <circle r="10" fill="#142c26" stroke="#fff" stroke-width="3"/>
      <rect x="17" y="-15" width="72" height="30" rx="5" fill="#102821"/>
      <text x="53" y="6" font-size="18" text-anchor="middle" fill="#fff">${p.depth} m</text>
    </g>
  </svg>
  <p>${summary}</p><p>${t('Direct sun at the dot over the day','该点全天直射')} ≈ ${total} ${t('min','分钟')} · ${t('Sun altitude','太阳高度角')} ${r.altitude.toFixed(1)}°</p>`;
}

export function widget(p,zh) {
  const t = (en,cn) => zh ? cn : en;
  const input = (key,label,type='number') => {
    const [min,max,step] = ranges[key];
    return `<label>${label}<input name="${key}" type="${type}" value="${p[key]}" min="${min}" max="${max}" step="${step}" required></label>`;
  };
  const choices = (name, label, values, selected) => `<label>${label}<select name="${name}">${values.map(([v,s])=>`<option value="${v}" ${v===selected?'selected':''}>${s}</option>`).join('')}</select></label>`;
  return `<section class="sun-lab" aria-label="${t('Window sunlight calculator','窗户日照计算器')}">
    <div class="sun-board" aria-live="polite" aria-atomic="true">${result(p,zh)}</div>
    <form class="sun-inputs" hidden>
      ${choices('city',t('Example location','城市示例'),[[22.54,t('Shenzhen','深圳')],[31.23,t('Shanghai','上海')],[39.9,t('Beijing','北京')],[40.71,t('New York','纽约')],[51.51,t('London','伦敦')],[-33.87,t('Sydney','悉尼')],['',t('Custom','自定义')]],p.lat)}
      ${input('lat',t('Latitude (°N, − for S)','纬度（南纬填负数）'))}
      ${choices('direction',t('Window faces','窗户朝外方向'),(zh?['北','东北','东','东南','南','西南','西','西北']:['North','NE','East','SE','South','SW','West','NW']).map((s,i)=>[45*i,s]).concat([['',t('Custom','自定义')]]),p.facing)}
      ${input('facing',t('Bearing (° from N)','真北顺时针角度 °'))}
      ${choices('season',t('Season','节气'),Object.keys(seasons).map((s,i)=>[s,(zh?['12 月至日','春分 / 秋分','6 月至日']:['Dec solstice','Equinox','Jun solstice'])[i]]),p.season)}
      ${input('depth',t('Dot from wall (m)','圆点距窗墙（米）'))}
      ${input('hour',t('Solar time · noon is 12:00','太阳时 · 12 点为当地太阳最高时刻'),'range')}
      <details><summary>${t('Window dimensions','调整窗户尺寸')}</summary><div>
       ${input('width',t('Width (m)','窗宽（米）'))}
       ${input('sill',t('Sill above floor (m)','窗台离地（米）'))}
       ${input('top',t('Top above floor (m)','窗顶离地（米）'))}
      </div></details>
      <button type="reset">${t('Reset example','恢复示例')}</button>
      <button type="button" id="sun-copy">${t('Copy link','复制结果链接')}</button>
      <small role="status"></small>
    </form>
    <noscript>${t('This is a worked example. Enable JavaScript to change the inputs.','当前为示例，开启 JavaScript 可调整参数。')}</noscript>
  </section>`;
}

export function mount() {
  const form = document.querySelector('.sun-inputs');
  const board = document.querySelector('.sun-board');
  const copy = form.querySelector('#sun-copy');
  const message = form.querySelector('small');
  const zh = document.documentElement.lang.startsWith('zh');
  const fields = form.elements;
  const get = () => Object.fromEntries(Object.keys(example).map(k=>[k,k==='season'?fields[k].value:fields[k].valueAsNumber]));
  function preset(key,value) {
    const select = fields[key];
    select.value = String(value);
    if (select.selectedIndex < 0) select.value = '';
  }
  function refresh() {
    const p = get();
    preset('city',p.lat);
    preset('direction',p.facing);
    message.textContent = '';
    copy.disabled = !valid(p);
    if (copy.disabled) {
      board.textContent = zh ? '请在允许范围内填写数字，窗顶需高于窗台。' : 'Check input ranges. The top must be higher than the sill.';
      return;
    }
    board.innerHTML = result(p,zh);
    fields.hour.setAttribute('aria-valuetext',board.querySelector('.sun-status span').textContent);
    const params = new URLSearchParams(p);
    const other = document.querySelector('.lang-switch');
    if (other) other.hash = params.toString();
  }
  function restore() {
    const query = new URLSearchParams(location.hash.slice(1));
    const p = {};
    for (const key of Object.keys(example)) {
      const s = query.get(key);
      p[key] = key==='season' ? s : s?.trim() ? Number(s) : NaN;
    }
    if (valid(p)) {
      for (const key of Object.keys(example)) fields[key].value = p[key];
    }
    refresh();
  }
  form.hidden = false;
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{
    const target = e.target;
    if (target.name==='city' || target.name==='direction') {
      const field = fields[target.name==='city'?'lat':'facing'];
      if (!target.value) { field.select(); field.focus(); return; }
      field.value = target.value;
    }
    refresh();
  });
  form.addEventListener('reset',()=>setTimeout(refresh,0));
  copy.addEventListener('click',async()=>{
    const url = new URL(location.href);
    url.hash = new URLSearchParams(get()).toString();
    try {
      await navigator.clipboard.writeText(url.href);
      message.textContent = zh ? '链接已复制，含以上参数。' : 'Link copied with these settings.';
    } catch { window.prompt(zh?'复制链接':'Copy link',url.href); }
  });
  if (location.protocol==='file:') copy.hidden = true;
  window.addEventListener('hashchange',()=>{ if (location.hash.includes('=')) restore(); });
  restore();
}
