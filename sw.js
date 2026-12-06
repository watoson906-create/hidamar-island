const CACHE = 'hidamari-3d-v166-ginzan-inns';
const ASSETS = ['./', './index.html', './journal.css?v=180', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './js/math.js?v=180', './js/engine.js?v=180', './js/architecture.js?v=180',
  './js/master_main_castle.js?v=180',
  './js/master_main_pagoda.js?v=180',
  './js/master_main_shrine.js?v=180',
  './js/master_main_palace.js?v=180',
  './js/master_main_lighthouse.js?v=180',
  './js/master_main_observatory.js?v=180',
  './js/master_main_onsen_ryokan.js?v=180',
  './js/master_main_honjin_ryokan.js?v=180',
  './js/master_main_grand_theater.js?v=180',
  './js/master_main_festival_yagura.js?v=180',
  './js/master_main_moon_palace.js?v=180',
  './js/master_main_sakura_teahouse.js?v=180',
  './js/master_main_imperial_sentou.js?v=180',
  './js/master_main_imperial_brewery.js?v=180',
  './js/master_main_amber_brewery.js?v=180',
  './js/master_main_dream_kabuki.js?v=180',
  './js/master_main_daimyo_estate.js?v=180',
  './js/master_main_emerald_watermill.js?v=180',
  './js/master_main_fantasy_funaya.js?v=180',
  './js/master_main_silk_palace.js?v=180',
  './js/master_main_lantern_palace.js?v=180',
  './js/master_main_forge_palace.js?v=180',
  './js/master_main_tofu_palace.js?v=180',
  './js/master_main_temple_romon.js?v=180',
  './js/master_main_temple_bell.js?v=180',
  './js/master_main_corner_yagura.js?v=180',
  './js/master_main_footbath_palace.js?v=180',
  './js/master_main_grand_gassho.js?v=180',
  './js/master_main_furin_palace.js?v=180',
  './js/master_main_book_palace.js?v=180',
  './js/master_main_soba_palace.js?v=180',
  './js/master_main_izakaya_palace.js?v=180',
  './js/master_main_dango_palace.js?v=180',
  './js/master_main_sukiya_palace.js?v=180',
  './js/master_main_pottery_palace.js?v=180',
  './js/master_main_gofuku_palace.js?v=180',
  './js/master_main_lattice_palace.js?v=180',
  './js/master_main_onsen_garden.js?v=180',
  './js/master_main_canal_palaces.js?v=180',
  './js/master_main_town_landmarks.js?v=180',
  './js/master_main_machiya_elegance.js?v=180', './js/master_pagoda.js?v=180', './js/master_kiyomizu.js?v=180', './js/master_kinkaku.js?v=180', './js/master_romon_tahoto.js?v=180', './js/master_machiya.js?v=180', './js/master_sakura_nature.js?v=180', './js/master_kyoto_landscape.js?v=180', './js/master_kyoto_west.js?v=180', './js/master_kyoto_east.js?v=180', './js/master_byodoin_north.js?v=180', './js/master_aburaya.js?v=180', './js/master_snow_architecture.js?v=180',
  './js/master_snow_machiya.js?v=180',
  './js/snow_village_master.js?v=180', './js/kyoto_sakura_island.js?v=180', './js/scenic-districts.js?v=180', './js/archipelago-atmosphere.js?v=180', './js/sky-simulation.js?v=180', './js/sky-festival.js?v=180', './js/sky-life.js?v=180', './js/world.js?v=180', './js/life-navigation.js?v=180', './js/life.js?v=180', './js/creatures.js?v=180', './js/interior_castle.js?v=180',
  './js/interior_aburaya.js?v=180',
  './js/interior_clockhotel.js?v=180',
  './js/interior_ginzan.js?v=180',
  './js/interior_kinkaku.js?v=180',
  './js/interior_kiyomizu.js?v=180',
  './js/interior_pagoda.js?v=180',
  './js/interior_gassho.js?v=180',
  './js/interior_gion.js?v=180',
  './js/interior_brewery.js?v=180',
  './js/interior_ryotei.js?v=180',
  './js/interior_cafe.js?v=180',
  './js/interior_rotenburo.js?v=180',
  './js/interior_romon.js?v=180',
  './js/interior_shrine.js?v=180',
  './js/interior_boathouse.js?v=180',
  './js/interior_kimono.js?v=180',
  './js/interior_wagasa.js?v=180',
  './js/interior_shateki.js?v=180',
  './js/interior_wagashi.js?v=180',
  './js/interior_blacksmith.js?v=180',
  './js/interior_manju.js?v=180',
  './js/interior_kokeshi.js?v=180',
  './js/interior_amazake.js?v=180',
  './js/interior_kura.js?v=180',
  './js/interior_shukubo.js?v=180',
  './js/interior_yuya_annex.js?v=180',
  './js/interior_flat_inn.js?v=180',
  './js/interior_footbath.js?v=180',
  './js/interior_emado.js?v=180',
  './js/interior_bell_tower.js?v=180',
  './js/master_interiors.js?v=180',
  './js/interiors.js?v=180', './js/audio.js?v=180', './js/app.js?v=180', './js/world-worker.js?v=180'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hidamari-3d-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200 && e.request.method === 'GET') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
