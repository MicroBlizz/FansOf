// Fans Of Tapas · adaptador · INGREDIENTES DE VARIAS PIEZAS (los ocho que eligió Daniel): cada uno devuelve su color y sus piezas [forma, piel, interior], que se
// cortan cada una por su cuenta.
'use strict';
FT.creaEspeciales = ({ cv, rnd }, { liso, dentro, pon, lluvia, elip, mapa, manchas, forma, dado, palito, maderaM }) => {
  const { PI } = FT;
  return {
    churro() {
      const g = new THREE.CylinderGeometry(0.27, 0.27, 2.2, 48, 18),
        m = mapa((c, w, h) => {
          manchas('#c47a2a', ['rgba(150,82,20,.35)', 'rgba(232,168,84,.45)'], 160, 14, 9)(c, w, h);
          for (let i = 0; i < 900; i++) {
            c.fillStyle = 'rgba(255,255,255,.85)';
            c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
          }
        }, 0.7);
      forma(g, o => {
        const a = Math.atan2(o.z, o.x),
          r = Math.hypot(o.x, o.z) * (1 + 0.2 * Math.cos(a * 8)),
          k = 1 - Math.pow(Math.abs(o.y) / 1.1, 10) * 0.5;
        o.x = Math.cos(a) * r * k + 0.24 * (1 - Math.pow(o.y / 1.1, 2) * 2);
        o.z = Math.sin(a) * r * k;
      });
      g.rotateZ(PI / 2);
      return {
        c: '#e9b566',
        p: [
          [
            g,
            m,
            dentro(q => {
              pon(q, '#c98434', 0, 0, 140);
              pon(q, '#f7dfa6', 0, 0, 66);
              lluvia(q, 26, ['#e6c078', '#fff2cf'], 8, 60);
            }),
          ],
        ],
      };
    },
    empanadilla() {
      const m = mapa(manchas('#d99a48', ['rgba(170,96,28,.35)', 'rgba(250,208,130,.4)', 'rgba(196,120,44,.3)'], 90, 26, 18)),
        d = dentro(q => {
          pon(q, '#e8b667', 0, 0, 140);
          pon(q, '#b5452a', 0, 0, 70);
          lluvia(q, 40, ['#e9c9a0', '#8e2d1a', '#d9694a', '#6f8f34'], 9, 64);
        });
      const s = new THREE.Shape();
      for (let i = 0; i <= 40; i++) {
        const a = (PI * i) / 40,
          r = 1.06 + 0.05 * Math.cos(i * PI * 0.8);
        s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r - 0.42);
      }
      s.lineTo(1.06, -0.42);
      const b = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.04);
      const c = forma(new THREE.SphereGeometry(1, 28, 18), o => {
        const y = o.y < 0 ? o.y * 0.1 : o.y;
        o.set(o.x * 0.84, y * 0.8 - 0.36, o.z * 0.36);
      });
      return {
        c: '#d9694a',
        p: [
          [b, m, liso('#efc986')],
          [c, m, d],
        ],
      };
    },
    gamba() {
      const p = [],
        carne = mapa((g, w, h) => {
          g.fillStyle = '#f0855c';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 5; i++) {
            g.fillStyle = 'rgba(206,62,34,.6)';
            g.fillRect(i * 52, 0, 15, h);
          }
          manchas('rgba(0,0,0,0)', ['rgba(255,206,180,.45)'], 50, 14, 8)(g, w, h);
        }, 0.32),
        d = dentro(q => {
          pon(q, '#f29a78', 0, 0, 140);
          pon(q, '#fff1e6', 0, 0, 76);
          lluvia(q, 14, ['#ffd9c8'], 12, 60);
        }),
        R0 = 0.72;
      for (let i = 0; i < 7; i++) {
        const a = 2.75 - i * 0.44,
          r = 0.34 - i * 0.026,
          g = elip(0.27 - 0.01 * i, r, r * 0.86)
            .rotateZ(a + PI / 2)
            .translate(Math.cos(a) * R0, Math.sin(a) * R0 - 0.12, 0);
        p.push([g, carne, d]);
      }
      const cab = elip(0.42, 0.3, 0.27).rotateZ(1.15).translate(-0.86, -0.18, 0);
      p.push([
        cab,
        liso('#d9502c'),
        dentro(q => {
          pon(q, '#c8401f', 0, 0, 140);
          lluvia(q, 30, ['#7a2a12', '#f2a07a'], 12);
        }),
      ]);
      const a = -0.18;
      for (const k of [-0.5, 0, 0.5])
        p.push([
          elip(0.3, 0.1, 0.05)
            .translate(0.3, 0, 0)
            .rotateZ(-1.9 + k)
            .translate(Math.cos(a) * R0, Math.sin(a) * R0 - 0.12, 0),
          liso('#e0562f'),
          liso('#f2a07a'),
        ]);
      for (const l of [1, -1]) {
        p.push([new THREE.SphereGeometry(0.065, 10, 8).translate(-0.95, -0.32, 0.2 * l), liso('#120c0a'), liso('#120c0a')]);
        p.push([
          new THREE.CylinderGeometry(0.012, 0.012, 1.1, 5)
            .translate(0, -0.55, 0)
            .rotateZ(-0.45 - 0.25 * l)
            .translate(-0.98, -0.42, 0.05 * l),
          liso('#b93f20'),
          null,
        ]);
      }
      for (let i = 1; i < 6; i++) {
        const b = 2.75 - i * 0.44;
        p.push([
          new THREE.CylinderGeometry(0.018, 0.01, 0.24, 5)
            .translate(0, -0.12, 0)
            .rotateZ(b + PI / 2 + 0.3)
            .rotateZ(PI)
            .translate(Math.cos(b) * (R0 - 0.3), Math.sin(b) * (R0 - 0.3) - 0.12, 0),
          liso('#e0562f'),
          null,
        ]);
      }
      return { c: '#f29a78', p };
    },
    calamar() {
      const m = mapa(manchas('#dba047', ['rgba(182,112,30,.45)', 'rgba(255,222,140,.5)', 'rgba(140,78,20,.25)'], 220, 10, 8), 0.75),
        d = dentro(q => {
          pon(q, '#d29338', 0, 0, 140);
          pon(q, '#fdf8ef', 0, 0, 58);
          lluvia(q, 8, ['#eee3d2'], 8, 44);
        }),
        p = [];
      for (let i = 0; i < 14; i++) {
        const g = forma(new THREE.TorusGeometry(0.66, 0.27, 12, 3, (2 * PI) / 14 + 0.03), o => {
          const n = 0.03 * Math.sin(o.x * 23 + i) * Math.cos(o.y * 19) + 0.02 * Math.sin(o.z * 31);
          const l = 1 + n;
          o.multiplyScalar(l);
        });
        p.push([g.rotateZ((i * 2 * PI) / 14), m, d]);
      }
      return { c: '#f0c878', p };
    },
    brava() {
      const m = mapa(manchas('#e8b04a', ['rgba(188,116,30,.45)', 'rgba(255,226,146,.5)'], 110, 18, 12)),
        d = dentro(q => {
          pon(q, '#dda23e', 0, 0, 140);
          pon(q, '#fbeeb8', 0, 0, 82);
          lluvia(q, 18, ['#f3dc92'], 9, 70);
        }),
        sal = mapa(manchas('#c8351a', ['rgba(236,96,44,.6)', 'rgba(140,24,10,.4)'], 70, 14, 10), 0.22);
      const p = [[dado(0.56, 0.46, 0.5).rotateZ(0.18), m, d]];
      p.push([
        forma(new THREE.SphereGeometry(1, 26, 18), o => {
          const a = Math.atan2(o.z, o.x),
            r = 1 + 0.2 * Math.sin(a * 5 + 1);
          o.set(o.x * 0.5 * r, o.y * 0.13 + (o.y < 0 ? -0.22 * Math.max(0, Math.sin(a * 4)) * (1 - Math.abs(o.y)) : 0), o.z * 0.46 * r);
        })
          .translate(-0.07, 0.47, 0)
          .rotateZ(0.18),
        sal,
        liso('#d9482a'),
      ]);
      p.push([new THREE.CylinderGeometry(0.022, 0.022, 1.25, 6).translate(0.1, 0.85, 0), maderaM, null]);
      for (let i = 0; i < 9; i++)
        p.push([
          new THREE.SphereGeometry(0.035, 6, 5).scale(1.5, 0.5, 1).translate(-0.36 + rnd() * 0.6, 0.59 + rnd() * 0.03, -0.3 + rnd() * 0.6),
          liso('#3f8a2e'),
          null,
        ]);
      return { c: '#d9482a', p };
    },
    champinon() {
      const som = mapa(manchas('#e9d3ad', ['rgba(170,112,56,.4)', 'rgba(255,246,224,.5)', 'rgba(120,70,30,.2)'], 90, 20, 14), 0.4),
        d = dentro(q => {
          pon(q, '#cda873', 0, 0, 140);
          pon(q, '#fbf4e4', 0, 0, 82);
          for (let i = -7; i < 8; i++) {
            q.fillStyle = 'rgba(150,104,66,.35)';
            q.fillRect(i * 10, -8, 3, 40);
          }
        });
      const p = [
        [
          forma(new THREE.SphereGeometry(0.82, 32, 20), o => {
            if (o.y < 0) o.y *= 0.32;
            o.y = o.y * 0.92 + 0.1;
          }),
          som,
          d,
        ],
        [
          new THREE.CylinderGeometry(0.27, 0.33, 0.72, 22, 3).translate(0, -0.42, 0),
          liso('#f3e7d0'),
          dentro(q => {
            pon(q, '#fbf5e8', 0, 0, 140);
            lluvia(q, 10, ['#eadcc2'], 10);
          }),
        ],
      ];
      for (let i = 0; i < 22; i++) {
        const a = rnd() * 7,
          t = 0.2 + rnd() * 0.95,
          x = Math.sin(t) * Math.cos(a),
          y = Math.cos(t),
          z = Math.sin(t) * Math.sin(a),
          aj = i % 4 === 0;
        p.push([
          new THREE.SphereGeometry(aj ? 0.075 : 0.045, 7, 5).scale(1.3, 0.6, 1).translate(x * 0.83, y * 0.77 + 0.1, z * 0.83),
          liso(aj ? '#f6e7b0' : '#3f8a2e'),
          null,
        ]);
      }
      return { c: '#fbf0d8', p };
    },
    pincho() {
      const m = mapa(manchas('#8f4a22', ['rgba(60,26,10,.55)', 'rgba(196,104,44,.55)', 'rgba(222,140,40,.4)', 'rgba(40,16,8,.4)'], 150, 18, 11), 0.5),
        d = dentro(q => {
          pon(q, '#8a4320', 0, 0, 140);
          pon(q, '#d99a80', 0, 0, 80);
          lluvia(q, 26, ['#c47d62', '#efc0a8'], 12, 74);
        }),
        p = [[palito(3.3, 0.035), maderaM, null]];
      for (let i = 0; i < 4; i++)
        p.push([
          dado(0.27, 0.36 + rnd() * 0.05, 0.34, 0.5, 14)
            .rotateX(i * 0.6)
            .rotateZ((rnd() - 0.5) * 0.25)
            .translate(-0.9 + i * 0.6, 0, 0),
          m,
          d,
        ]);
      return { c: '#b5653a', p, r: 1.35 };
    },
    espeto() {
      const piel = mapa((g, w, h) => {
          const q = g.createLinearGradient(0, 0, 0, h);
          [
            [0, '#35505a'],
            [0.3, '#7d959b'],
            [0.5, '#dfe3dc'],
            [0.72, '#f1ede0'],
            [1, '#c9b48a'],
          ].forEach(([a, c]) => q.addColorStop(a, c));
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 34; i++) {
            g.fillStyle = 'rgba(74,34,10,.4)';
            g.beginPath();
            g.ellipse(rnd() * w, rnd() * h, 5 + rnd() * 20, 3 + rnd() * 7, 0, 0, 7);
            g.fill();
          }
        }, 0.35),
        d = dentro(q => {
          pon(q, '#8d7a5a', 0, 0, 140);
          pon(q, '#f8efdf', 0, 0, 84);
          pon(q, '#a8543c', 0, 14, 16);
        }),
        p = [[palito(3.3, 0.055), liso('#c9a45c'), null]];
      for (let i = 0; i < 3; i++) {
        const x = -0.85 + i * 0.85,
          g = forma(new THREE.SphereGeometry(1, 24, 16).rotateZ(PI / 2), o => {
            const k = o.y;
            const w = k > 0 ? 1 - 0.35 * k * k : 1 - 0.62 * k * k;
            o.set(o.x * 0.27 * w, k * 0.95, o.z * 0.2 * w);
          });
        p.push([g.rotateZ(0.12).translate(x, 0, 0), piel, d]);
        const s = new THREE.Shape();
        s.moveTo(0, 0.12);
        s.lineTo(0.27, -0.32);
        s.lineTo(0, -0.2);
        s.lineTo(-0.27, -0.32);
        p.push([
          new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0, -0.95, -0.02).rotateZ(0.12).translate(x, 0, 0),
          liso('#6d7f80'),
          liso('#c9b48a'),
        ]);
        for (const l of [1, -1])
          p.push([
            new THREE.SphereGeometry(0.05, 8, 6)
              .translate(-0.03, 0.72, 0.13 * l)
              .rotateZ(0.12)
              .translate(x, 0, 0),
            liso('#1a1410'),
            null,
          ]);
      }
      return { c: '#e8d9bd', p, r: 1.4 };
    },
  };
};
