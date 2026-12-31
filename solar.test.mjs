import test from 'node:test';
import assert from 'node:assert/strict';
import { estimate, example, minutesAtSpot, valid } from './solar.mjs';
import { result } from './widget.mjs';

test('Perpendicular 45° noon rays map each metre of height to one metre on the floor',()=>{
  const p = {...example,lat:45,season:'equinox'};
  const r = estimate(p);
  assert.ok(Math.abs(r.near-p.sill)<1e-10 && Math.abs(r.far-p.top)<1e-10);
  assert.ok(r.hit);
  assert.equal(estimate({...p,depth:0.5}).hit,false);
  assert.equal(estimate({...p,depth:3}).hit,false);
});

test('Equinox at a south window, morning sun falls to the west (screen left)',()=>{
  const xs = hour => result({...example,lat:45,season:'equinox',hour},false)
    .match(/points="([^"]+)"/)[1].split(' ').map(pair=>Number(pair.split(',')[0]));
  const morning = xs(9), afternoon = xs(15);
  // The 2.4 m window straddles the centreline near the sill. Test both edge midpoints.
  for (const i of [0,2]) {
    assert.ok((morning[i]+morning[i+1])/2 < 270);
    assert.ok((afternoon[i]+afternoon[i+1])/2 > 270);
    assert.ok(Math.abs(morning[i]+afternoon[i+1]-540)<0.01);
  }
});

test('North window can admit sun in June but miss the centreline',()=>{
  const p = {...example,season:'jun',hour:6,facing:0};
  const r = estimate(p);
  assert.equal(r.state,'patch');
  assert.equal(r.hit,false);
  assert.ok(r.far<1.22 && r.far>1.21);
  assert.equal(minutesAtSpot(p),0);
  assert.equal(estimate({...p,hour:12}).state,'behind');
});

test('Solar noon and seasonal examples use the same geometry as the interactive pages',()=>{
  const p = {...example,lat:22.54};
  const r = estimate(p);
  assert.deepEqual([r.near.toFixed(2),r.far.toFixed(2),minutesAtSpot(p)],['0.83','2.28',210]);
  assert.equal(estimate({...p,season:'jun'}).state,'behind');
  assert.equal(estimate(example).far,4);
  const west = {...p,season:'jun',facing:270};
  assert.deepEqual([15,16,17].map(hour=>estimate({...west,hour}).hit),[false,true,true]);
  assert.equal(minutesAtSpot(west),120);
});

test('Mirrored hemispheres, grazing rays, horizon and polar night',()=>{
  assert.equal(minutesAtSpot(example),minutesAtSpot({...example,lat:-example.lat,season:'jun',facing:0}));
  assert.equal(estimate({...example,lat:90}).state,'night');
  assert.equal(estimate({...example,lat:0,season:'equinox'}).state,'behind');
  assert.equal(estimate({...example,season:'equinox',hour:6}).state,'night');
  assert.equal(estimate({...example,lat:51.51,season:'equinox',hour:17,facing:270}).state,'outside');
});

test('Reject invalid share settings',()=>{
  assert.ok(valid(example));
  for(const v of [{lat:91},{facing:-10},{width:NaN},{hour:12.01},{season:'constructor'},{sill:2.2},{depth:4.1}])
    assert.equal(valid({...example,...v}),false);
});
