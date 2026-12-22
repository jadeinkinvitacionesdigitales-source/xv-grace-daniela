/* Fuegos fatuos: luces azules que flotan sobre toda la invitación */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lienzo = document.createElement('canvas');
  lienzo.className = 'luces';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.append(lienzo);
  const ctx = lienzo.getContext('2d');
  const azar = (a, b) => a + Math.random() * (b - a);

  // Resplandor azul, dibujado una vez y reutilizado
  const halo = document.createElement('canvas');
  halo.width = halo.height = 128;
  {
    const c = halo.getContext('2d');
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(190,240,255,.85)');
    g.addColorStop(.18, 'rgba(70,175,255,.55)');
    g.addColorStop(.5, 'rgba(30,100,255,.18)');
    g.addColorStop(1, 'rgba(20,60,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }

  let ancho = 0, alto = 0, fuegos = [], chispas = [], antes = 0;

  const nuevoFuego = (desdeAbajo, i) => {
    const cerca = i < 3;
    return {
      i, t: cerca ? azar(17, 24) : azar(8, 14),
      x: azar(ancho * .04, ancho * .96),
      y: desdeAbajo ? alto + azar(20, alto * .4) : azar(0, alto),
      v: cerca ? azar(20, 30) : azar(9, 18),
      o: cerca ? azar(.75, .9) : azar(.45, .7),
      fase: azar(0, 6.3)
    };
  };
  const nuevaChispa = () => ({
    x: azar(0, ancho), y: azar(0, alto), r: azar(.6, 1.8),
    v: azar(6, 18), fase: azar(0, 6.3), ritmo: azar(1.2, 3)
  });

  // Fuego fatuo: capas translúcidas y filamentos, sin contorno macizo
  function forma(t, punta, k) {
    ctx.beginPath();
    ctx.moveTo(punta * k, -t * 2 * k);
    ctx.bezierCurveTo(t * .1 * k, -t * k, t * .8 * k, -t * .4 * k, t * .6 * k, t * .2 * k);
    ctx.bezierCurveTo(t * .45 * k, t * .75 * k, -t * .45 * k, t * .75 * k, -t * .6 * k, t * .2 * k);
    ctx.bezierCurveTo(-t * .8 * k, -t * .4 * k, -t * .1 * k, -t * k, punta * k, -t * 2 * k);
  }
  function llama(t, s, fase) {
    const punta = Math.sin(s * 3 + fase) * t * .4;
    ctx.fillStyle = 'rgba(40,130,255,.22)';
    for (const k of [1.15, .85, .55]) { forma(t, punta, k); ctx.fill(); }
    const nucleo = ctx.createRadialGradient(0, t * .15, 0, 0, t * .15, t * .55);
    nucleo.addColorStop(0, 'rgba(230,250,255,.95)');
    nucleo.addColorStop(1, 'rgba(120,205,255,0)');
    ctx.fillStyle = nucleo;
    ctx.fillRect(-t, -t, t * 2, t * 2);
    ctx.strokeStyle = 'rgba(170,225,255,.45)';
    ctx.lineWidth = .8;
    for (let k = -2; k <= 2; k++) {
      const onda = Math.sin(s * 3 + fase + k) * t * .35;
      ctx.beginPath();
      ctx.moveTo(punta + onda * .3, -t * (1.7 - Math.abs(k) * .25));
      ctx.bezierCurveTo(k * t * .15 + onda, -t * .8, k * t * .35 - onda, t * .1, k * t * .12, t * .55);
      ctx.quadraticCurveTo(k * t * .3 + onda, t, k * t * .2 - onda, t * 1.5);
      ctx.stroke();
    }
  }

  // Luces extra girando alrededor del sobre mientras está cerrado
  function orbitar(s) {
    if (!document.body.classList.contains('bloqueado')) return;
    for (let i = 0; i < 7; i++) {
      const a = s * (.45 + (i % 3) * .12) + i * .9;
      const x = ancho / 2 + Math.cos(a) * ancho * (.3 + (i % 3) * .06);
      const y = alto * .5 + Math.sin(a) * alto * (.13 + (i % 2) * .06);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = .9;
      ctx.drawImage(halo, -40, -40, 80, 80);
      llama(10 + (i % 3) * 3, s, i);
      ctx.restore();
    }
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const a = lienzo.clientWidth, h = lienzo.clientHeight;
    lienzo.width = a * dpr;
    lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // En el teléfono la barra del navegador cambia solo el alto: no reiniciar las luces
    const reiniciar = a !== ancho;
    ancho = a; alto = h;
    if (reiniciar) {
      fuegos = Array.from({ length: 10 }, (_, i) => nuevoFuego(false, i));
      chispas = Array.from({ length: 30 }, nuevaChispa);
    }
  }

  function dibujar(ahora) {
    const dt = Math.min((ahora - antes) / 1000 || 0, .05), s = ahora / 1000;
    antes = ahora;
    ctx.clearRect(0, 0, ancho, alto);
    ctx.globalCompositeOperation = 'lighter';

    ctx.fillStyle = '#a8e6ff';
    for (const c of chispas) {
      c.y -= c.v * dt;
      c.x += Math.sin(s + c.fase) * 8 * dt;
      if (c.y < -5) Object.assign(c, nuevaChispa(), { y: alto + 5 });
      ctx.globalAlpha = .1 + .7 * Math.abs(Math.sin(s * c.ritmo + c.fase));
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of fuegos) {
      f.y -= f.v * dt;
      if (f.y < -f.t * 4) Object.assign(f, nuevoFuego(true, f.i));
      const x = f.x + Math.sin(s * .6 + f.fase) * 22;
      const y = f.y + Math.sin(s * 1.6 + f.fase) * 6;
      const pulso = .85 + .15 * Math.sin(s * 4 + f.fase);
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = f.o * pulso;
      const d = f.t * 6 * pulso;
      ctx.drawImage(halo, -d / 2, -d / 2, d, d);
      llama(f.t, s, f.fase);
      ctx.restore();
    }
    orbitar(s);
    requestAnimationFrame(dibujar);
  }

  medir();
  addEventListener('resize', medir);
  requestAnimationFrame(dibujar);
})();
