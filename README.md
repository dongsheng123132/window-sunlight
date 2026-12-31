# Window sunlight calculator · 窗户日照计算器

Will winter sunlight reach a spot two metres from your window? Move the sun, change window dimensions, and compare the illuminated floor with a single marked spot. This calculator runs locally in a browser, without an account, GPS, or an API key.

[Try the web calculator](https://sunlanding.hequbing.com/tools/window-sunlight/?utm_source=github&utm_medium=referral&utm_campaign=window-sunlight&utm_content=readme) · [中文试算](https://sunlanding.hequbing.com/zh/tools/window-sunlight/?utm_source=github&utm_medium=referral&utm_campaign=window-sunlight&utm_content=readme) · [Sunlanding for iPhone](https://sunlanding.hequbing.com/?utm_source=github&utm_medium=referral&utm_campaign=window-sunlight&utm_content=product)

## Run locally

Open `offline/index.html` or `offline/zh.html` from the extracted folder. Each works without an internet connection. Keep both files together to switch languages. To rebuild and run the checks, use Node.js 22 or later.

```sh
node offline.mjs
node --test solar.test.mjs
```

## Three checks you can reproduce

Use a 5 × 4 m room, one centred 2.4 m window, sill at 0.8 m and top at 2.2 m above the floor. The dot is 2 m from the wall on the centreline.

| Latitude | Window bearing | Season | Solar time | Depth of sunlit floor | Dot |
|---|---|---|---|---|---|
| 22.54° N | 180° south | December solstice | 12:00 | 0.83–2.28 m | Sun |
| 40.71° N | 0° north | June solstice | 06:00 | 0.93–1.22 m | Shade |
| 22.54° N | 270° west | June solstice | 16:00 | 1.10–3.03 m | Sun |

The sun direction uses latitude, apparent solar time and idealised declinations of 0° and ±23.44°. See [NOAA solar position equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF). The calculation projects the window corners onto the floor. A side wall can cut the patch short. Depth alone does not tell you whether the marked dot gets direct sun. The daily estimate samples the midpoint of each five-minute interval.

Sunny sky only. There is no clock conversion, weather forecast, obstruction model, illuminance measurement or certified architectural assessment. To compare a room with your own dimensions at local clock time and explore a floor heatmap, see Sunlanding on iPhone. The app is a separate paid product.

## 中文

解压后直接打开 `offline/zh.html`。先选城市或填写纬度，再选朝向和节气，拖动太阳时滑杆。把圆点从两米改到半米，试试窗台挡住的范围。角度从真北顺时针计算，南纬填负数。网页分享链接包含你选择的参数。

只估算晴天无遮挡的地板直射。太阳时和手机钟表时间可能不同。需要按房间尺寸、当地时间查看热力图时，可了解 [追光位 iPhone 版](https://sunlanding.hequbing.com/zh/?utm_source=github&utm_medium=referral&utm_campaign=window-sunlight&utm_content=product)。单窗估算无需 LiDAR，扫描房间需要带 LiDAR 的 iPhone Pro。
