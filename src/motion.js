// The whole animation, exactly as in the approved design.
// THREE, gsap and ScrollTrigger come from public/vendor (loaded in index.html).
import insideUrl from "./assets/inside.jpg";
import lightsUrl from "./assets/lights.jpg";

export default function startMotion() {
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Phone button: shown once the opening shot is over, hidden while the last button is in view
  const stage = $('.stage'), lastBtn = $('.last .btn'), bar = $('#bar');
  const checkBar = () => {
    const r = lastBtn.getBoundingClientRect();
    bar.classList.toggle('show', stage.getBoundingClientRect().bottom < innerHeight * .5 && !(r.top < innerHeight && r.bottom > 0));
  };
  addEventListener('scroll', checkBar, { passive: true });
  checkBar();

  const phone = () => matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches;

  // ---------- The doors: a real 3D set. S holds everything the scroll changes. ----------
  const S = { open: still ? 1.1 : 0, walk: 0, lit: still ? 1 : 0, beam: still ? 0 : 1, inside: still ? 1 : 0, led: 0, mx: 0, my: 0 };
  let draw = () => {};
  if (window.THREE) try {
    const T = THREE, W = phone() ? 2.3 : Math.min(3, 1.88 * innerWidth / innerHeight), HT = 8, box = $('.set');
    const gl = new T.WebGLRenderer({ canvas: $('.gl'), antialias: true });
    gl.outputEncoding = T.sRGBEncoding;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(); scene.background = new T.Color('#080102'); scene.fog = new T.Fog('#080102', 9, 24);
    const cam = new T.PerspectiveCamera(36, 1, .05, 60);
    const mat = (color, roughness = .5, metalness = .05) => new T.MeshStandardMaterial({ color, roughness, metalness });
    const add = (geo, m, x, y, z, to = scene) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
    const red = mat('#d3000f', .6), metal = mat('#ffb3a6', .3, .6), wood = mat('#857a6e', .85);

    // red panels either side, floor, and the space behind the doors
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) add(new T.BoxGeometry(W / 2 - .014, HT, .08), red, d * (W / 2 + W / 4 + i * W / 2), HT / 2, 0);
    const floor = add(new T.PlaneGeometry(40, 30), mat('#26120f', .7, .05), 0, 0, 14); floor.rotation.x = -Math.PI / 2;
    for (const d of [-1, 1]) add(new T.BoxGeometry(.05, HT, 1.1), wood, d * (W / 2 + .025), HT / 2, -.58);
    add(new T.BoxGeometry(W, .05, 1.1), wood, 0, -.02, -.58);
    // the room picture, and a second picture of only its shelf lights so they can switch on by themselves
    const pic = name => { const p = new T.TextureLoader().load(name, () => draw(true)); p.encoding = T.sRGBEncoding; p.repeat.x = W / 3; p.offset.x = (1 - W / 3) / 2; return p; };
    const back = new T.MeshBasicMaterial({ map: pic(insideUrl), fog: false });
    const leds = new T.MeshBasicMaterial({ map: pic(lightsUrl), fog: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    for (const [m, z] of [[back, -1.1], [leds, -1.09]]) { const o = add(new T.PlaneGeometry(W, 6), m, 0, 3, z); o.castShadow = o.receiveShadow = false; }

    // two doors on hinges, with thickness and handles
    const doors = [-1, 1].map(d => {
      const h = new T.Group(); h.position.set(d * W / 2, 0, 0); scene.add(h);
      add(new T.BoxGeometry(W / 2 - .03, HT, .08), red, -d * (W / 4 - .015), HT / 2, 0, h);
      add(new T.BoxGeometry(.022, .95, .05), metal, -d * (W / 2 - .15), 1.75, .085, h);
      return h;
    });

    // the line of light, and its glow
    const line = new T.MeshBasicMaterial({ color: '#ff2430', transparent: true, fog: false });
    add(new T.PlaneGeometry(W, HT), line, 0, HT / 2, -.07).castShadow = false;
    const g = document.createElement('canvas'); g.width = g.height = 256;
    const q = g.getContext('2d'), k = q.createRadialGradient(128, 128, 0, 128, 128, 128);
    [[0, '#c01018'], [.2, '#6d080e'], [.45, '#2a0306'], [.7, '#0c0102'], [1, '#000']].forEach(a => k.addColorStop(...a)); q.fillStyle = k; q.fillRect(0, 0, 256, 256);
    const glow = new T.MeshBasicMaterial({ map: new T.CanvasTexture(g), blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
    const halo = add(new T.PlaneGeometry(1, 1), glow, 0, 2.2, .16); halo.castShadow = halo.receiveShadow = false;

    // the lamp stands inside, so opening the doors is what lets the light out
    const lamp = new T.SpotLight('#ffbe8c', 0, 22, 1.25, .6, 1); lamp.position.set(0, 2.9, -.95); lamp.target.position.set(0, .2, 4); lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = .1; lamp.shadow.bias = -.002; lamp.shadow.radius = 5; scene.add(lamp, lamp.target);
    const front = new T.PointLight('#ff4a4a', 0, 20, 1); front.position.set(0, 3.2, 5); scene.add(front);
    const low = new T.AmbientLight('#ff5a5a', 0); scene.add(low);

    const dim = new T.Color('#0d0505'), warm = new T.Color('#ffffff');
    let far = 7.2, w0 = 0, h0 = 0;
    draw = force => {
      const w = box.clientWidth, h = box.clientHeight;
      if (w !== w0 || h !== h0) {
        w0 = w; h0 = h; gl.setPixelRatio(Math.min(devicePixelRatio, 1.75)); gl.setSize(w, h, false);
        cam.aspect = w / h; cam.updateProjectionMatrix(); far = (1.5 / (phone() ? .4 : .64)) / Math.tan(Math.PI / 10);
      }
      doors[0].rotation.y = -S.open; doors[1].rotation.y = S.open;
      cam.position.set(S.mx * .22, 1.5 + S.my * .1 + S.walk * .55, far + (-.15 - far) * S.walk); cam.rotation.y = S.mx * .03;
      line.opacity = S.beam; line.visible = S.beam > .01;
      glow.opacity = .18 * (1 - S.inside) + .5 * S.beam; halo.scale.set(6 + S.open * 2, 9, 1);
      lamp.intensity = Math.min(1, S.open * 2.4) * (.9 + S.inside * .7); leds.opacity = S.led; front.intensity = .04 + S.lit * .3; low.intensity = .03 + S.lit * .09;
      back.color.lerpColors(dim, warm, S.inside);
      gl.render(scene, cam);
    };
    addEventListener('resize', () => draw());
    draw();
  } catch (e) { $('.gl').remove(); draw = () => {}; }

  if (window.gsap && window.ScrollTrigger && !still) {
    document.documentElement.classList.add('motion');
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Where the red light stands in the photo, so the camera can walk straight to it
    const img = $('.room img');
    const light = () => {
      const W = innerWidth, H = $('.pin').offsetHeight, ph = phone();
      const s = ph ? .62 * H / 1500 : Math.max(W / 2400, H / 1500);
      const x = ph ? img.offsetLeft + 1690 * s : .7 * (W - 2400 * s) + 1690 * s;
      const y = ph ? 1208 * s : H - 292 * s;
      return { x, y, dx: W / 2 - x, dy: H * (ph ? .7 : .82) - y };
    };

    // Opening moment, once, on load
    gsap.from('.room', { opacity: 0, duration: 2.2, ease: 'power2.inOut' });
    gsap.from('.hero .ln>span', { yPercent: 110, duration: 1.2, stagger: .14, delay: .5, ease: 'power4.out' });
    gsap.from('.hero .claim,.hero>.btn,.cue', { opacity: 0, duration: 1, stagger: .15, delay: 1.2 });

        // The shot. Positions are out of 100.
    const t = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true }
    });
    // Start and end values are both written out, so a resize never loses them.
    const inn = (sel, from, dur, at, ease = 'power2.out') => t.fromTo(sel, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, duration: dur, ease }, at);
    // 1. Walk to the light
    t.fromTo('.hero', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -70, duration: 9 }, 2)
     .fromTo(img, { x: 0, y: 0, scale: 1 }, {
        x: () => light().dx, y: () => light().dy, scale: 3, duration: 25, ease: 'power1.inOut',
        transformOrigin: () => { const l = light(); return (l.x - (phone() ? img.offsetLeft : 0)) + 'px ' + l.y + 'px'; }
      }, 3)
    // 2. The light becomes the gap between two doors
     .fromTo('.set', { autoAlpha: 0 }, { autoAlpha: 1, duration: 6 }, 25)
     .fromTo(S, { lit: 0 }, { lit: .45, duration: 9 }, 27)
     .set('.guess', { autoAlpha: 1 }, 29);
    inn('.guess h2', { x: -40 }, 5, 29);
    // 3. A small crack first, then they swing
    t.fromTo(S, { open: 0 }, { open: .2, duration: 7, ease: 'power2.out' }, 35);
    inn('.guess p', { x: 40 }, 5, 40);
    t.fromTo(S, { open: .2 }, { open: 1.92, duration: 22, ease: 'power2.inOut', immediateRender: false }, 45)
     .fromTo(S, { beam: 1 }, { beam: 0, duration: 6 }, 43)
     .to(S, { led: .7, duration: .8 }, 49).to(S, { led: .2, duration: .5 }, 49.8).to(S, { led: 1, duration: 2 }, 50.6)
     .fromTo(S, { inside: 0 }, { inside: 1, duration: 12, ease: 'power1.inOut' }, 54).to(S, { led: .25, duration: 12 }, 54)
     .fromTo(S, { lit: .45 }, { lit: 1, duration: 18, immediateRender: false }, 46)
     .to('.guess', { autoAlpha: 0, duration: 4 }, 52)
    // 4. Walk through, into the light
     .fromTo(S, { walk: 0 }, { walk: 1, duration: 24, ease: 'power2.in' }, 60)
     .fromTo('.glare', { autoAlpha: 0 }, { autoAlpha: 1, duration: 8, ease: 'power1.in' }, 74)
     .fromTo('.redroom', { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, 82)
     .set('.reveal', { autoAlpha: 1 }, 83)
     .fromTo('.reveal .ln>span', { yPercent: 115 }, { yPercent: 0, duration: 5, stagger: 1.2, ease: 'power3.out' }, 83);
    inn('.reveal .by', { y: 30 }, 3, 86); inn('.reveal .txt', { y: 24 }, 3, 88); inn('.reveal .btn', { y: 24 }, 3, 89);
    t.to({}, { duration: 8 }, 92);

    // The room leans a little with the mouse
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e =>
      gsap.to(S, { mx: e.clientX / innerWidth - .5, my: .5 - e.clientY / innerHeight, duration: .9, overwrite: 'auto' }));

    // Dust in the light, drawn only while the doors are on screen
    const cv = $('.dust'), c = cv.getContext('2d');
    const size = () => { cv.width = innerWidth; cv.height = $('.pin').offsetHeight; };
    size(); addEventListener('resize', size);
    const bits = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .2 + Math.random(), o: Math.random() * 6 }));
    gsap.ticker.add(time => {
      const p = t.progress();
      if (p < .24 || p > .87) return;
      draw();
      c.clearRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#ffc9b8';
      for (const b of bits) {
        const y = (b.y - time * .012 * b.s) % 1;
        c.globalAlpha = .12 + .4 * Math.abs(Math.sin(time * .5 * b.s + b.o));
        c.beginPath();
        c.arc((.28 + b.x * .44 + Math.sin(time * .2 + b.o) * .02) * cv.width, (y < 0 ? y + 1 : y) * cv.height, b.r, 0, 7);
        c.fill();
      }
    });

    // Each step sits behind its own small door
    document.querySelectorAll('.flap').forEach((f, i) => {
      const lag = phone() ? 0 : i * 9;
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: f.parentNode, start: `top ${84 - lag}%`, end: `top ${46 - lag}%`, scrub: .6 } })
        .to(f, { rotateY: -86, duration: 10, ease: 'power1.inOut' }).to(f, { autoAlpha: 0, duration: 3 }, 7);
    });

    // The sentence lights up as you read
    const who = $('#who');
    who.innerHTML = who.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
    gsap.from('#who span', { opacity: .2, stagger: .1, ease: 'none', scrollTrigger: { trigger: who, start: 'top 82%', end: 'bottom 55%', scrub: .4 } });

    // The last red room opens from a line, like the first
    gsap.fromTo('.last', { clipPath: 'inset(0% 49.6% 0% 49.6%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut', scrollTrigger: { trigger: '.last', start: 'top 88%', end: 'top 30%', scrub: .5 } });
    gsap.fromTo('.last>*', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: .15, scrollTrigger: { trigger: '.last', start: 'top 45%', end: 'top 15%', scrub: .5 } });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
