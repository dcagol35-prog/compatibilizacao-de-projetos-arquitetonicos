// Modelo 3D em camadas: arquitetura + projetos complementares de uma mesma casa.
// Medidas em metros. x = largura, y = altura, z = profundidade (frente em z = 12).
{
  const palco = document.getElementById('palco');
  const sep = document.getElementById('separar');
  const raio = document.getElementById('raiox');
  const caixas = [...document.querySelectorAll('[data-camada]')];
  const etiquetas = [...document.querySelectorAll('.etq')];
  const PASSO = 7.4;

  function iniciar() {
    const T = THREE;
    const render = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    palco.prepend(render.domElement);
    palco.classList.add('ativo');

    const cena = new T.Scene();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, -200, 400);
    cena.add(new T.HemisphereLight(0xffffff, 0x7a6455, 0.78));
    const sol = new T.DirectionalLight(0xffe3c2, 0.62);
    sol.position.set(-6, 14, 18);
    cena.add(sol);

    const mat = (c, o = 1) => new T.MeshLambertMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
    const grupos = ['estrutura', 'hidro', 'eletrica', 'clima', 'arquitetura'].map(n => {
      const g = new T.Group();
      g.name = n;
      cena.add(g);
      return g;
    });
    const [est, hid, ele, cli, arq] = grupos;

    // Bloco pelo canto inferior; contorno opcional para leitura de desenho técnico
    const bloco = (g, x, y, z, w, h, d, m, linha) => {
      const geo = new T.BoxGeometry(w, h, d);
      const b = new T.Mesh(geo, m);
      b.position.set(x + w / 2, y + h / 2, z + d / 2);
      g.add(b);
      if (linha !== undefined) {
        const l = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: linha, transparent: true, opacity: .55 }));
        l.position.copy(b.position);
        g.add(l);
      }
      return b;
    };
    const eixo = new T.Vector3(0, 1, 0);
    const tubo = (g, pts, r, m) => {
      const v = pts.map(p => new T.Vector3(...p));
      v.forEach((p, i) => {
        const s = new T.Mesh(new T.SphereGeometry(r * 1.25, 10, 8), m);
        s.position.copy(p);
        g.add(s);
        if (!i) return;
        const a = v[i - 1], dir = p.clone().sub(a), n = dir.length();
        const c = new T.Mesh(new T.CylinderGeometry(r, r, n, 10), m);
        c.position.copy(a).add(p).multiplyScalar(.5);
        c.quaternion.setFromUnitVectors(eixo, dir.normalize());
        g.add(c);
      });
    };

    // Estrutura
    const conc = mat(0xd8d2c8), laje = mat(0xd8d2c8, .42), fund = mat(0xa99f93);
    const PX = [.2, 4.6, 9.3], PZ = [.2, 5.8, 11.4];
    PX.forEach(x => PZ.forEach(z => {
      bloco(est, x - .5, -1.3, z - .5, 1.3, .4, 1.3, fund, 0x3a2e27);
      bloco(est, x, -.9, z, .3, 7.1, .3, conc, 0x3a2e27);
    }));
    [-.35, 2.5, 5.75].forEach(y => {
      PZ.forEach(z => bloco(est, .2, y, z, 9.4, .4, .28, conc, 0x3a2e27));
      PX.forEach(x => bloco(est, x, y, .2, .28, .4, 11.5, conc, 0x3a2e27));
    });
    bloco(est, .2, 2.9, .2, 9.4, .14, 12.4, laje, 0xffffff);
    bloco(est, .2, 6.15, .2, 9.4, .14, 12.4, laje, 0xffffff);

    // Hidrossanitário: água fria (azul) e esgoto (azul-claro)
    const agua = mat(0x2f8dff), esg = mat(0x9fd3ff), louca = mat(0xffffff);
    bloco(hid, 6.2, 6.5, 1.2, 1.9, 1.3, 1.9, agua, 0xffffff);
    tubo(hid, [[7.1, 6.5, 2], [7.1, 6.2, 2], [7.1, 6.2, 4.2], [7.1, .6, 4.2]], .09, agua);
    tubo(hid, [[7.1, 3.6, 4.2], [2, 3.6, 4.2], [2, 3.6, 8]], .07, agua);
    tubo(hid, [[7.1, .6, 4.2], [1.4, .6, 4.2], [1.4, .6, 1.4]], .07, agua);
    tubo(hid, [[7.1, .6, 4.2], [9, .6, 4.2], [9, .6, 10.6]], .07, agua);
    [[2, 3.6, 8], [4.2, 3.6, 4.2], [5.6, 3.6, 4.2]].forEach(p => tubo(hid, [p, [p[0], 4.2, p[2]]], .06, agua));
    tubo(hid, [[2, 3.1, 7.4], [2, 3.1, 3.4], [6.5, 2.85, 3.4], [6.5, -.55, 3.4], [6.5, -.7, 14.4]], .15, esg);
    tubo(hid, [[1.2, -.4, 1.8], [6.5, -.55, 1.8], [6.5, -.55, 3.4]], .13, esg);
    [[1.6, 3.15, 7.4], [4, 3.15, 3], [5.4, 3.15, 3]].forEach(p => bloco(hid, p[0], p[1], p[2], .5, .45, .7, louca, 0x2f8dff));
    bloco(hid, 6.05, -1.2, 9, .9, .7, .9, esg, 0xffffff);
    bloco(hid, 6.05, -1.2, 13.6, .9, .7, .9, esg, 0xffffff);

    // Elétrica e luminotécnica
    const fio = mat(0xffc21a), luz = new T.MeshBasicMaterial({ color: 0xfff2b8 });
    bloco(ele, 5.6, .9, 7.8, .2, 1.1, .8, fio, 0xffffff);
    tubo(ele, [[5.7, 2, 8.2], [5.7, 5.6, 8.2]], .07, fio);
    tubo(ele, [[5.7, .9, 8.2], [5.7, -.4, 8.2], [5.7, -.4, 14.2]], .07, fio);
    [2.35, 5.6].forEach((y, k) => {
      [2.4, 5.6, 8.2, 10.6].forEach(z => {
        tubo(ele, [[1.8, y, z], [8.2, y, z]], .045, fio);
        [1.8, 5, 8.2].forEach(x => {
          const d = new T.Mesh(new T.CylinderGeometry(.3, .38, .12, 18), luz);
          d.position.set(x, y - .14, z);
          ele.add(d);
        });
        tubo(ele, [[k ? 1.8 : 8.2, y, z], [k ? .5 : 9.2, y, z], [k ? .5 : 9.2, y - 1.7, z]], .04, fio);
      });
      tubo(ele, [[5.7, y, 2.4], [5.7, y, 10.6]], .06, fio);
    });

    // Climatização
    const frio = mat(0xff5d4a), maq = mat(0xffffff);
    [[.5, 4.9, 9], [.5, 4.9, 5], [8.6, 4.9, 9.4], [.5, 1.9, 9]].forEach(([x, y, z]) => {
      bloco(cli, x, y, z, .35, .4, 1.4, maq, 0xff5d4a);
      const dreno = x < 4 ? 3.4 : 5;
      tubo(cli, [[x + .2, y + .2, z], [x + .2, 5.45, z], [dreno, 5.45, z], [dreno, 5.45, 3], [dreno, 6.7, 3]], .08, frio);
    });
    [2.8, 4.5].forEach(x => {
      bloco(cli, x, 6.6, 2, 1.2, 1.1, .6, maq, 0xff5d4a);
      const v = new T.Mesh(new T.TorusGeometry(.36, .06, 8, 24), frio);
      v.position.set(x + .6, 7.15, 2.64);
      cli.add(v);
    });
    bloco(cli, 3.2, 2.05, 5.4, 4.6, .34, .6, frio, 0xffffff);

    // Arquitetura: volume em concreto, madeira, vidro e pedra
    const M = {
      concreto: mat(0xbfae97), reboco: mat(0xefe6d8), madeira: mat(0xb4551c), madeira2: mat(0x8f3f12),
      vidro: mat(0xffd89a, .72), preto: mat(0x1f1a18), pedra: mat(0xc98a45), pedra2: mat(0xa96f35),
      grama: mat(0x5d8c3a), folha: mat(0x3f7a35), folha2: mat(0x86ad45), piso: mat(0xcbbfae), carro: mat(0x2b2523)
    };
    bloco(arq, -2, -.25, -.6, 14, .2, 17, M.grama);
    bloco(arq, 5.9, -.1, 11, 4, .1, 5.4, M.piso);
    [0, 1, 2, 3, 4].forEach(i => bloco(arq, 4, -.04, 12.5 + i * .8, 1.6, .1, .5, M.piso));
    bloco(arq, 0, 0, 0, .15, 2.9, 12, M.reboco);
    bloco(arq, 0, 0, 0, 9.8, 6, .15, M.reboco);
    bloco(arq, 9.8, 0, 0, .15, 3.3, 12.6, M.reboco, 0x6b5a4a);
    bloco(arq, 5.8, 0, 7, 4, 2.9, .15, M.vidro, 0x1f1a18);
    bloco(arq, 5.8, 0, 7, .15, 2.9, 5, M.madeira);
    bloco(arq, .15, 0, 11.7, 3.4, 2.9, .1, M.vidro, 0x1f1a18);
    [0, 1.7, 3.4].forEach(x => bloco(arq, x + .05, 0, 11.75, .12, 2.9, .14, M.preto));
    bloco(arq, 3.55, 0, 11.6, 2.4, 2.9, .2, M.madeira);
    for (let i = 0; i < 6; i++) bloco(arq, 3.7 + i * .38, 0, 11.8, .06, 2.7, .06, M.madeira2);
    bloco(arq, 6.4, .25, 8.6, 1.5, .55, 3.2, M.carro);
    bloco(arq, 6.5, .8, 9.2, 1.3, .45, 1.7, M.vidro, 0x1f1a18);
    bloco(arq, -1, 2.9, 1.4, 10.8, .65, 12, M.concreto, 0x5c4d3f);
    bloco(arq, -1, 6.2, 1.4, 10.8, .65, 12, M.concreto, 0x5c4d3f);
    bloco(arq, 9.25, 3.5, 1.4, .55, 2.7, 12, M.concreto, 0x5c4d3f);
    bloco(arq, 0, 3.5, 1.4, .15, 2.7, 10.3, M.reboco);
    bloco(arq, .15, 3.5, 11.6, 3.4, 2.7, .1, M.vidro, 0x1f1a18);
    [0, 1.7, 3.4].forEach(x => bloco(arq, x + .05, 3.5, 11.65, .12, 2.7, .14, M.preto));
    bloco(arq, 3.55, 3.5, 11.5, 2.6, 2.7, .2, M.madeira);
    for (let i = 0; i < 7; i++) bloco(arq, 3.65 + i * .38, 3.5, 11.7, .06, 2.7, .06, M.madeira2);
    bloco(arq, 6.15, 3.5, 11.4, 3.1, 2.4, .1, M.vidro, 0x1f1a18);
    [6.15, 7.2, 8.2].forEach(x => bloco(arq, x, 3.5, 11.45, .1, 2.4, .12, M.preto));
    for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++)
      bloco(arq, 9.8 + i * .5, j * .95, 7, .5, .95, 2, (i + j) % 2 ? M.pedra : M.pedra2);
    // Vegetação com variação fixa, sem sorteio
    const moita = (x, y, z, r, m) => {
      const s = new T.Mesh(new T.IcosahedronGeometry(r, 1), m);
      s.position.set(x, y, z);
      arq.add(s);
    };
    for (let i = 0; i < 19; i++) {
      moita(-.6 + i * .53, 3.72, 13.05, .3 + (i * 7 % 5) * .04, i % 3 ? M.folha : M.folha2);
      if (i % 4 === 1) bloco(arq, -.75 + i * .53, 2.5, 13.4, .32, 1, .1, M.folha2);
    }
    for (let i = 0; i < 8; i++) moita(-1.3 + (i % 4) * 1.2, .25, 12.9 + (i > 3 ? 1.6 : 0), .42 + (i % 3) * .1, i % 2 ? M.folha : M.folha2);

    // Câmera orbital simples
    let ang = -.62, alvo = 1, t = 1, pedido = 0;
    const centro = new T.Vector3(4.9, 0, 6.5), p = new T.Vector3();
    const lerp = (a, b, k) => a + (b - a) * k;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)');

    function desenhar() {
      pedido = 0;
      if (Math.abs(alvo - t) > .002 && !quieto.matches) { t += (alvo - t) * .16; agendar(); } else t = alvo;
      const w = palco.clientWidth, h = palco.clientHeight;
      if (!w || !h) return;
      render.setSize(w, h, false);
      grupos.forEach((g, i) => { g.position.y = i * PASSO * t; });
      const alto = lerp(16, 9 + 4 * PASSO + 5, t), largo = 19;
      const k = Math.max(alto / h, largo / w);
      cam.left = -w * k / 2; cam.right = w * k / 2; cam.top = h * k / 2; cam.bottom = -h * k / 2;
      cam.updateProjectionMatrix();
      centro.y = lerp(2.6, 2.6 + 2 * PASSO, t);
      cam.position.set(centro.x + Math.sin(ang) * 40, centro.y + 19, centro.z + Math.cos(ang) * 40);
      cam.lookAt(centro);
      cam.updateMatrixWorld();
      render.render(cena, cam);
      etiquetas.forEach((e, i) => {
        p.set(centro.x, grupos[i].position.y + 3, centro.z).project(cam);
        e.style.top = (1 - p.y) / 2 * h + 'px';
        e.style.opacity = t > .45 && grupos[i].visible ? 1 : 0;
      });
    }
    function agendar() { if (!pedido) pedido = requestAnimationFrame(desenhar); }

    sep.addEventListener('input', () => { alvo = sep.value / 100; agendar(); });
    caixas.forEach(c => c.addEventListener('change', () => {
      grupos.find(g => g.name === c.dataset.camada).visible = c.checked;
      agendar();
    }));
    raio.addEventListener('change', () => {
      Object.values(M).forEach(m => {
        m.userData.o ??= m.opacity;
        m.opacity = raio.checked ? .16 : m.userData.o;
        m.transparent = m.opacity < 1;
        m.depthWrite = m.opacity >= 1;
        m.needsUpdate = true;
      });
      agendar();
    });
    document.querySelectorAll('[data-sep]').forEach(b => b.addEventListener('click', () => {
      sep.value = b.dataset.sep;
      alvo = b.dataset.sep / 100;
      agendar();
    }));
    let x0 = null;
    palco.addEventListener('pointerdown', e => { x0 = e.clientX; palco.setPointerCapture(e.pointerId); });
    palco.addEventListener('pointermove', e => {
      if (x0 === null) return;
      ang -= (e.clientX - x0) * .008;
      x0 = e.clientX;
      agendar();
    });
    ['pointerup', 'pointercancel'].forEach(n => palco.addEventListener(n, () => { x0 = null; }));
    const obs = new ResizeObserver(agendar);
    obs.observe(palco);
    alvo = t = sep.value / 100;
    caixas.forEach(c => { grupos.find(g => g.name === c.dataset.camada).visible = c.checked; });
    agendar();
  }

  try { iniciar(); } catch (erro) { palco.classList.remove('ativo'); console.warn('3D indisponível', erro); }
}
