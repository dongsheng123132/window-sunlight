// Rebuild both standalone tools with Node 22+. No network or bundler needed.
import fs from 'node:fs';
import path from 'node:path';
import { example } from './solar.mjs';
import { widget } from './widget.mjs';
const read = name => fs.readFileSync(new URL(name,import.meta.url),'utf8');
const out = path.resolve(process.argv[2] || 'offline');
fs.mkdirSync(out,{recursive:true});
const client = read('solar.mjs')+'\n'+read('widget.mjs').replace(/^import .*?;\n/,'')+'\nmount();';
const baseCss = `*{box-sizing:border-box} body{background:#f6f5f1;color:#202723;font:16px/1.6 -apple-system,BlinkMacSystemFont,Arial,sans-serif;margin:auto;width:min(1120px,92%)}a{color:#193e35}h1,p{margin:0}nav{display:flex;justify-content:space-between;align-items:center}`;
for (const zh of [true,false]) {
  const pick = (en,cn)=>zh?cn:en;
  const title = pick('Window sunlight calculator','窗户日照计算器');
  const desc = pick('Will a spot on your floor get direct sunlight? Start with a south window in Shenzhen. Change latitude, direction and season to try another room.',
    '离窗两米，地板能晒到太阳吗？从深圳的一扇南窗开始，换个城市、朝向或季节，看看光斑移到哪里。');
  const note = pick('The room is 5 m wide and 4 m deep. The dot sits on the centreline. Gold marks the sunlit floor. Solar noon is 12:00 here and can differ from your clock. Direct sun only, sampled every five minutes, with no buildings, trees, furniture, clouds or glazing. For comparisons only.',
    '房间宽 5 米、深 4 米。金色为地板直射区，圆点在窗户中线上。当地太阳最高时为太阳时 12 点，和钟表时间可能不同。按晴天、无遮挡、每 5 分钟取样估算，忽略楼房、树木、家具和玻璃。仅供比较。');
  const link = 'https://sunlanding.hequbing.com/'+(zh?'zh/':'')+'?utm_source=github&amp;utm_medium=referral&amp;utm_campaign=window-sunlight&amp;utm_content=offline';
  const html = `<!doctype html><html lang="${zh?'zh-Hans':'en'}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Sunlanding</title>
<style>${baseCss}\n${read('sun.css')}</style>
<main class="sun-page"><nav class="sun-kicker"><span>Sunlanding · ${pick('Offline','离线版')}</span><a class="lang-switch" href="${zh?'index':'zh'}.html">${zh?'English':'中文'}</a></nav>
<h1>${title}</h1><p class="sun-lead">${desc}</p>${widget({...example,lat:22.54},zh)}
<p>${note}</p><p><a href="${link}">${pick('Open Sunlanding for iPhone to compare a real room and its floor heatmap','在 iPhone 上用追光位查看自己房间的日照热力图')} ↗</a></p></main>
<script type="module">${client}</script></html>`;
  fs.writeFileSync(path.join(out,zh?'zh.html':'index.html'),html);
}
