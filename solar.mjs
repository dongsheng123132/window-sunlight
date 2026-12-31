// Local apparent solar time. x is right when looking out, y goes into the room.
// The model uses three standard declinations, no clock, longitude or time zone.
export const seasons = { dec: -23.44, equinox: 0, jun: 23.44 };
export const example = { lat: 40.71, facing: 180, season: 'dec', hour: 12, width: 2.4, sill: 0.8, top: 2.2, depth: 2 };
export const ranges = {
  lat: [-90,90,0.01], facing: [0,360,1], hour: [0,24,0.25],
  width: [0.2,5,0.1], sill: [0,3,0.1], top: [0.1,4,0.1], depth: [0.1,4,0.1]
};

export function valid(p) {
  return Object.hasOwn(seasons,p.season) && p.sill < p.top &&
    Object.entries(ranges).every(([key,[min,max,step]]) => {
      const value = p[key];
      return Number.isFinite(value) && value >= min && value <= max &&
        Math.abs(value/step - Math.round(value/step)) < 1e-7;
    });
}

export function estimate(p) {
  const rad = Math.PI/180;
  const phi = p.lat*rad, d = seasons[p.season]*rad;
  const h = (p.hour-12)*15*rad, a = p.facing*rad;
  const east = -Math.cos(d)*Math.sin(h);
  const north = Math.cos(phi)*Math.sin(d)-Math.sin(phi)*Math.cos(d)*Math.cos(h);
  const up = Math.sin(phi)*Math.sin(d)+Math.cos(phi)*Math.cos(d)*Math.cos(h);
  const front = north*Math.cos(a)+east*Math.sin(a);
  const altitude = Math.asin(Math.max(-1,Math.min(1,up)))/rad;
  if (up <= 1e-8 || front <= 1e-8)
    return { state: up <= 1e-8 ? 'night' : 'behind', altitude, hit: false };
  const dx = (north*Math.sin(a)-east*Math.cos(a))/up;
  const dy = front/up;
  const near = p.sill*dy, far = p.top*dy;
  const offset = p.depth*dx/dy;
  const hit = p.depth >= near-1e-9 && p.depth <= far+1e-9 && Math.abs(offset) <= p.width/2+1e-9;
  // Intersect the trapezoid with the 5 m wide, 4 m deep room before drawing.
  const end = Math.min(p.top, 4/dy, (2.5+p.width/2)/Math.abs(dx));
  if (end <= p.sill) return { state: 'outside', altitude, hit: false };
  const section = z => [[z*dx-p.width/2,z*dy],[z*dx+p.width/2,z*dy]];
  const polygon = [...section(p.sill), ...section(end).reverse()];
  return { state:'patch', altitude, hit, polygon, near, far: end*dy };
}

// Midpoint sampling, one day, intervals of five solar minutes.
export function minutesAtSpot(p) {
  let minutes = 0;
  for (let i=0; i<1440; i+=5) {
    if (estimate({...p, hour:(i+2.5)/60}).hit) minutes += 5;
  }
  return minutes;
}
