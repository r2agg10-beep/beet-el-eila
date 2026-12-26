/* =========================================================================
   بيت العيلة ومزرعة العياط — العالم الكامل المفتوح Mobile-Smart 3D + 8D 11.0
   13 Living 3D Districts (Market, Train Station, Club/Clinic), Townspeople,
   Multi-Hero Switcher, Anatomically Realistic Natural Faces (Zero Makeup),
   Live Blinking, Mobile-Balanced Adaptive Shadows & Pixel Ratio
   ========================================================================= */

'use strict';

const Engine3D = (function () {
    let renderer = null, scene = null, camera = null, worldGroup = null;
    let sunLight = null, rimLight = null, hemiLight = null, ambLight = null;
    let skyDome = null, skyUniforms = null, cloudsGroup = null;
    let starsMesh = null, rainMesh = null, autumnLeavesMesh = null;
    let waterBumpTex = null;

    let currentBuiltKey = '';
    let animatedHumans = [];
    let animatedPalms = [];
    let animatedObjects = [];
    let clickableObjects = [];
    let raycaster = null;

    // Mobile-Smart Adaptive Quality ('mobile' balanced by default on phones, 'high' on desktop)
    const isPhoneScreen = (typeof window !== 'undefined') && (window.innerWidth <= 820 || (navigator && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)));
    let qualityMode = isPhoneScreen ? 'balanced' : 'high';

    let camTargetPos = new THREE.Vector3(0, 6, 16);
    let camTargetLook = new THREE.Vector3(0, 2.2, 0);
    let camCurrentLook = new THREE.Vector3(0, 2.2, 0);
    let zoomChar = null;
    let orbitYaw = 0, orbitPitch = 0;
    let isDragging = false, dragStartX = 0, dragStartY = 0, dragMoved = false;

    const texCache = {};

    const EMOTION_LABELS_AR = {
        happy:   'مبسوطة ومبتسمة 😊',
        joy:     'طايرة من الفرحة 😄',
        love:    'مودة وحب ❤️',
        angry:   'متعصب شوية 😠',
        sad:     'حزينة شوية 😔',
        annoyed: 'متضايقة شوية 😒',
        bored:   'زهقان وملل 🥱',
        scared:  'مرعوبة 😱',
        focused: 'تركيز عالي 🧐'
    };

    /* =====================================================================
       1. PROCEDURAL PBR TEXTURE & BUMP MAP GENERATOR (PHOTOREALISTIC 10.0)
       ===================================================================== */
    function getProceduralTex(key, w, h, drawFn, repeatX = 1, repeatY = 1, isLinear = false) {
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        drawFn(c.getContext('2d'), w, h);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = isLinear ? THREE.LinearEncoding : THREE.sRGBEncoding;
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        texCache[key] = tex;
        return tex;
    }

    function texPlaster(base = '#fbf3e4', repeatX = 2, repeatY = 2) {
        return getProceduralTex(`plaster_${base}_${repeatX}_${repeatY}`, 256, 256, (g, w, h) => {
            g.fillStyle = base; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 850; i++) {
                g.fillStyle = i % 2 === 0 ? 'rgba(160,115,70,0.07)' : 'rgba(255,255,255,0.10)';
                g.fillRect((i * 73) % w, (i * 137) % h, 5, 3);
            }
            g.strokeStyle = 'rgba(110, 75, 38, 0.09)'; g.lineWidth = 2;
            for (let y = 64; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        }, repeatX, repeatY);
    }

    function texPlasterBump(rx = 2, ry = 2) {
        return getProceduralTex(`plaster_bump_${rx}_${ry}`, 256, 256, (g, w, h) => {
            g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 1200; i++) {
                const v = 105 + ((i * 37) % 48);
                g.fillStyle = `rgb(${v},${v},${v})`;
                g.fillRect((i * 73) % w, (i * 137) % h, 4, 3);
            }
            g.strokeStyle = '#555555'; g.lineWidth = 2;
            for (let y = 64; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        }, rx, ry, true);
    }

    function texBrick(base = '#a83226', mortar = '#d6c7b2', rx = 3, ry = 2) {
        return getProceduralTex(`brick_${base}_${rx}_${ry}`, 256, 256, (g, w, h) => {
            g.fillStyle = mortar; g.fillRect(0, 0, w, h);
            const rows = 8, cols = 4, bh = h / rows, bw = w / cols;
            for (let r = 0; r < rows; r++) {
                const off = (r % 2) * (bw / 2);
                for (let c = -1; c <= cols; c++) {
                    g.fillStyle = (r + c) % 3 === 0 ? '#962b20' : base;
                    g.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
                }
            }
        }, rx, ry);
    }

    function texBrickBump(rx = 3, ry = 2) {
        return getProceduralTex(`brick_bump_${rx}_${ry}`, 256, 256, (g, w, h) => {
            g.fillStyle = '#383838'; g.fillRect(0, 0, w, h);
            const rows = 8, cols = 4, bh = h / rows, bw = w / cols;
            for (let r = 0; r < rows; r++) {
                const off = (r % 2) * (bw / 2);
                for (let c = -1; c <= cols; c++) {
                    g.fillStyle = '#dadada';
                    g.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
                }
            }
        }, rx, ry, true);
    }

    function texRoad() {
        return getProceduralTex('road_asphalt', 512, 256, (g, w, h) => {
            g.fillStyle = '#334155'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 1200; i++) {
                g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
                g.fillRect((i * 89) % w, (i * 53) % h, 3, 2);
            }
            g.fillStyle = '#facc15';
            for (let x = 20; x < w; x += 96) g.fillRect(x, h / 2 - 5, 52, 10);
            g.fillStyle = 'rgba(255,255,255,0.48)';
            g.fillRect(0, 12, w, 5); g.fillRect(0, h - 17, w, 5);
        }, 6, 1);
    }

    function texRoadBump() {
        return getProceduralTex('road_bump', 256, 256, (g, w, h) => {
            g.fillStyle = '#787878'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 1600; i++) {
                const v = 90 + ((i * 43) % 75);
                g.fillStyle = `rgb(${v},${v},${v})`;
                g.fillRect((i * 61) % w, (i * 97) % h, 2, 2);
            }
        }, 10, 2, true);
    }

    function texGrassBump() {
        return getProceduralTex('grass_bump', 256, 256, (g, w, h) => {
            g.fillStyle = '#707070'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 1800; i++) {
                const v = 85 + ((i * 29) % 90);
                g.fillStyle = `rgb(${v},${v},${v})`;
                g.fillRect((i * 47) % w, (i * 113) % h, 2, 5);
            }
        }, 14, 10, true);
    }

    function texMosqueCarpet() {
        return getProceduralTex('mosque_carpet', 256, 256, (g, w, h) => {
            g.fillStyle = '#065f46'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#fbbf24'; g.lineWidth = 4;
            g.strokeRect(8, 8, w - 16, h - 16);
            g.strokeStyle = 'rgba(251,191,36,0.55)'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(40, h - 20); g.lineTo(40, 88); g.quadraticCurveTo(w / 2, 16, w - 40, 88); g.lineTo(w - 40, h - 20); g.stroke();
        }, 10, 6);
    }

    function texWoodFloor() {
        return getProceduralTex('wood_floor', 256, 256, (g, w, h) => {
            g.fillStyle = '#d6b48a'; g.fillRect(0, 0, w, h);
            for (let y = 0; y < h; y += 32) {
                g.fillStyle = (y / 32) % 2 === 0 ? 'rgba(120,60,20,0.09)' : 'rgba(255,255,255,0.06)';
                g.fillRect(0, y, w, 30);
                g.fillStyle = 'rgba(90,45,15,0.20)'; g.fillRect(0, y + 30, w, 2);
            }
        }, 4, 3);
    }

    function texWoodBump() {
        return getProceduralTex('wood_bump', 256, 256, (g, w, h) => {
            g.fillStyle = '#969696'; g.fillRect(0, 0, w, h);
            for (let y = 0; y < h; y += 32) {
                g.fillStyle = '#404040'; g.fillRect(0, y + 30, w, 2);
                for (let s = 0; s < 6; s++) {
                    g.fillStyle = 'rgba(180,180,180,0.28)'; g.fillRect(0, y + 4 + s * 4, w, 1);
                }
            }
        }, 4, 3, true);
    }

    function texFabricBump() {
        return getProceduralTex('fabric_bump', 128, 128, (g, w, h) => {
            g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#9a9a9a';
            for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
            for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
        }, 6, 6, true);
    }

    function texWaterBump() {
        if (waterBumpTex) return waterBumpTex;
        waterBumpTex = getProceduralTex('water_bump', 256, 256, (g, w, h) => {
            g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
            for (let y = 0; y < h; y += 6) {
                for (let x = 0; x < w; x += 16) {
                    const wave = Math.sin((x / w) * Math.PI * 4 + (y / h) * Math.PI * 2) * 38;
                    const v = Math.max(40, Math.min(220, Math.round(128 + wave)));
                    g.fillStyle = `rgb(${v},${v},${v})`;
                    g.fillRect(x, y, 16, 4);
                }
            }
        }, 8, 5, true);
        return waterBumpTex;
    }

    function texContactAO() {
        return getProceduralTex('contact_ao', 128, 128, (g, w, h) => {
            const grad = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
            grad.addColorStop(0, 'rgba(0,0,0,0.44)');
            grad.addColorStop(0.55, 'rgba(0,0,0,0.18)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = grad; g.fillRect(0, 0, w, h);
        }, 1, 1);
    }

    function addContactShadow(parent, radiusX = 0.65, radiusZ = 0.65, yOffset = 0.02) {
        const ao = new THREE.Mesh(
            new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
            new THREE.MeshBasicMaterial({ map: texContactAO(), transparent: true, depthWrite: false, opacity: 0.85 })
        );
        ao.rotation.x = -Math.PI / 2;
        ao.position.y = yOffset;
        parent.add(ao);
    }

    function buildIBL(r) {
        try {
            const pmrem = new THREE.PMREMGenerator(r);
            pmrem.compileEquirectangularShader();
            const envScene = new THREE.Scene();
            const c = document.createElement('canvas'); c.width = 256; c.height = 128;
            const g = c.getContext('2d');
            const grad = g.createLinearGradient(0, 0, 0, 128);
            grad.addColorStop(0.0, '#38bdf8');
            grad.addColorStop(0.42, '#bae6fd');
            grad.addColorStop(0.52, '#fef3c7');
            grad.addColorStop(0.60, '#a89984');
            grad.addColorStop(1.0, '#44403c');
            g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
            const envTex = new THREE.CanvasTexture(c); envTex.encoding = THREE.sRGBEncoding;
            const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide }));
            envScene.add(dome);
            const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 12), new THREE.MeshBasicMaterial({ color: '#fffbeb' }));
            sunOrb.position.set(10, 11, 8); envScene.add(sunOrb);
            const rt = pmrem.fromScene(envScene, 0.04);
            pmrem.dispose();
            return rt.texture;
        } catch (e) { return null; }
    }

    function createAtmosphericSky() {
        skyUniforms = {
            uTopColor:     { value: new THREE.Color('#0284c7') },
            uMidColor:     { value: new THREE.Color('#7dd3fc') },
            uHorizonColor: { value: new THREE.Color('#fef3c7') },
            uGroundColor:  { value: new THREE.Color('#cbd5e1') },
            uSunDir:       { value: new THREE.Vector3(0.4, 0.7, 0.4).normalize() },
            uSunColor:     { value: new THREE.Color('#fffbeb') },
            uSunStrength:  { value: 1.0 }
        };
        const mat = new THREE.ShaderMaterial({
            uniforms: skyUniforms,
            side: THREE.BackSide,
            depthWrite: false,
            vertexShader: [
                'varying vec3 vWorldPos;',
                'void main() {',
                '  vec4 wp = modelMatrix * vec4(position, 1.0);',
                '  vWorldPos = wp.xyz;',
                '  gl_Position = projectionMatrix * viewMatrix * wp;',
                '}'
            ].join('\n'),
            fragmentShader: [
                'uniform vec3 uTopColor;',
                'uniform vec3 uMidColor;',
                'uniform vec3 uHorizonColor;',
                'uniform vec3 uGroundColor;',
                'uniform vec3 uSunDir;',
                'uniform vec3 uSunColor;',
                'uniform float uSunStrength;',
                'varying vec3 vWorldPos;',
                'void main() {',
                '  vec3 dir = normalize(vWorldPos);',
                '  float h = dir.y;',
                '  vec3 col = mix(uGroundColor, uHorizonColor, smoothstep(-0.18, 0.02, h));',
                '  col = mix(col, uMidColor, smoothstep(0.0, 0.28, h));',
                '  col = mix(col, uTopColor, smoothstep(0.25, 0.85, h));',
                '  float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);',
                '  col += uSunColor * pow(sunAmt, 14.0) * 0.28 * uSunStrength;',
                '  col += uSunColor * pow(sunAmt, 220.0) * 1.15 * uSunStrength;',
                '  gl_FragColor = vec4(col, 1.0);',
                '}'
            ].join('\n')
        });
        skyDome = new THREE.Mesh(new THREE.SphereGeometry(115, 32, 20), mat);
        scene.add(skyDome);

        cloudsGroup = new THREE.Group();
        const cMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.88 });
        for (let i = 0; i < 11; i++) {
            const cl = new THREE.Group();
            const puffs = 3 + (i % 3);
            for (let p = 0; p < puffs; p++) {
                const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + (p % 2) * 0.7, 10, 8), cMat);
                puff.scale.set(1.6, 0.65, 1.0);
                puff.position.set((p - 1) * 1.8, (p % 2) * 0.45, (p % 2) * 0.4);
                cl.add(puff);
            }
            cl.position.set(-50 + i * 10, 21 + (i % 3) * 3.5, -36 - (i % 4) * 9);
            cl.userData = { speed: 0.35 + (i % 4) * 0.14 };
            cloudsGroup.add(cl);
        }
        scene.add(cloudsGroup);
    }

    function makeSignTexture(text, bg, fg, subText = '') {
        const key = `sign_${text}_${bg}_${fg}_${subText}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas'); c.width = 640; c.height = 180;
        const g = c.getContext('2d');
        g.fillStyle = bg; g.fillRect(0, 0, 640, 180);
        g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 624, 164);
        g.fillStyle = fg; g.font = 'bold 42px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(text, 320, subText ? 66 : 92);
        if (subText) { g.font = 'bold 28px Cairo, sans-serif'; g.fillText(subText, 320, 128); }
        const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex; return tex;
    }

    function makeChalkboardTexture(lesson) {
        const key = `chalk_${lesson.title}_${lesson.eq1}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas'); c.width = 768; c.height = 384;
        const g = c.getContext('2d');
        g.fillStyle = '#14532d'; g.fillRect(0, 0, 768, 384);
        g.strokeStyle = '#92400e'; g.lineWidth = 18; g.strokeRect(9, 9, 750, 366);
        g.fillStyle = '#fde047'; g.font = 'bold 34px Cairo, sans-serif'; g.textAlign = 'center';
        g.fillText(`درس اليوم (مستر مجدي شعبان): ${lesson.title}`, 430, 88);
        g.fillStyle = '#ffffff'; g.font = 'bold 34px Cairo, sans-serif';
        g.fillText(lesson.eq1, 430, 190);
        g.fillStyle = '#bbf7d0'; g.font = 'bold 26px Cairo, sans-serif';
        g.fillText(lesson.eq2, 430, 275);
        g.strokeStyle = '#fde047'; g.lineWidth = 5;
        if (lesson.fig === 'triangle') { g.beginPath(); g.moveTo(65, 300); g.lineTo(135, 130); g.lineTo(205, 300); g.closePath(); g.stroke(); }
        else if (lesson.fig === 'circle') { g.beginPath(); g.arc(135, 220, 68, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(135, 220); g.lineTo(203, 220); g.stroke(); }
        else { g.beginPath(); g.moveTo(60, 295); g.quadraticCurveTo(135, 90, 210, 295); g.stroke(); }
        const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex; return tex;
    }

    function makeNameSprite(name) {
        const key = `lbl_${name}`;
        let tex = texCache[key];
        if (!tex) {
            const c = document.createElement('canvas'); c.width = 280; c.height = 68;
            const g = c.getContext('2d');
            g.fillStyle = 'rgba(16, 11, 8, 0.86)'; g.beginPath(); g.roundRect(12, 10, 256, 48, 18); g.fill();
            g.strokeStyle = 'rgba(251, 191, 36, 0.85)'; g.lineWidth = 3; g.stroke();
            g.fillStyle = '#fffbeb'; g.font = 'bold 24px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(name, 140, 35);
            tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; texCache[key] = tex;
        }
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sp.scale.set(1.95, 0.48, 1);
        return sp;
    }

    /* =====================================================================
       2. ANATOMICALLY REALISTIC 512px NATURAL FACE TEXTURE (ZERO MAKEUP!)
       ===================================================================== */
    function makeExpressiveFaceTexture(opts) {
        const emo = opts.emotion || (opts.scared ? 'scared' : 'happy');
        const isFemale = !!(opts.isHeroine || opts.hijabColor || opts.isDress);
        const key = `f11_${isFemale ? 'f' : 'm'}_${opts.isHeroine ? 'h' : 'n'}_${opts.beard ? 'b' : '0'}_${opts.glasses ? 'g' : '0'}_${emo}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const g = c.getContext('2d');

        // Realistic warm Egyptian natural skin tone with subsurface cheek/jaw warmth (ZERO makeup/blush/lipstick!)
        const skin = g.createRadialGradient(256, 224, 28, 256, 260, 275);
        skin.addColorStop(0, isFemale ? '#fbe2cb' : '#f1caa2');
        skin.addColorStop(0.58, isFemale ? '#eec39d' : '#dfb184');
        skin.addColorStop(1, isFemale ? '#cf986e' : '#c0885c');
        g.fillStyle = skin; g.fillRect(0, 0, 512, 512);

        // Subtle anatomical plane shadows (temples, jawline, under cheekbones, eye sockets)
        const shadowSocket = (ex, ey) => {
            const sg = g.createRadialGradient(ex, ey, 8, ex, ey, 58);
            sg.addColorStop(0, 'rgba(135, 86, 54, 0.22)');
            sg.addColorStop(1, 'rgba(135, 86, 54, 0)');
            g.fillStyle = sg; g.beginPath(); g.arc(ex, ey, 58, 0, Math.PI * 2); g.fill();
        };
        shadowSocket(188, 244); shadowSocket(324, 244);

        // Soft temple & jawline contouring
        const jawL = g.createRadialGradient(90, 340, 12, 110, 340, 125);
        jawL.addColorStop(0, 'rgba(120, 74, 44, 0.22)'); jawL.addColorStop(1, 'rgba(120, 74, 44, 0)');
        g.fillStyle = jawL; g.fillRect(0, 0, 260, 512);
        const jawR = g.createRadialGradient(422, 340, 12, 402, 340, 125);
        jawR.addColorStop(0, 'rgba(120, 74, 44, 0.22)'); jawR.addColorStop(1, 'rgba(120, 74, 44, 0)');
        g.fillStyle = jawR; g.fillRect(252, 0, 260, 512);

        // Forehead & nose-bridge natural light
        const hl = g.createRadialGradient(256, 168, 6, 256, 168, 92);
        hl.addColorStop(0, 'rgba(255,250,242,0.28)'); hl.addColorStop(1, 'rgba(255,250,242,0)');
        g.fillStyle = hl; g.fillRect(0, 0, 512, 512);
        const bridgeHL = g.createLinearGradient(246, 232, 266, 232);
        bridgeHL.addColorStop(0, 'rgba(140,90,56,0.16)'); bridgeHL.addColorStop(0.5, 'rgba(255,248,236,0.34)'); bridgeHL.addColorStop(1, 'rgba(140,90,56,0.16)');
        g.fillStyle = bridgeHL; g.fillRect(244, 232, 24, 62);

        // Subtle nostril & philtrum shadows
        g.fillStyle = 'rgba(115, 68, 42, 0.42)';
        g.beginPath(); g.ellipse(244, 300, 6.5, 4.2, 0.25, 0, Math.PI * 2); g.ellipse(268, 300, 6.5, 4.2, -0.25, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(138, 86, 54, 0.25)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(251, 309); g.lineTo(251, 326); g.moveTo(261, 309); g.lineTo(261, 326); g.stroke();

        // Fine hair-stroke eyebrows
        const drawBrow = (x1, y1, cx, cy, x2, y2, side) => {
            g.strokeStyle = isFemale ? '#3b2214' : '#231710';
            g.lineCap = 'round';
            g.lineWidth = isFemale ? 6.2 : 9.8;
            g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke();
            g.strokeStyle = isFemale ? 'rgba(59,34,20,0.55)' : 'rgba(28,18,12,0.55)';
            g.lineWidth = 1.8;
            for (let i = 0; i <= 10; i++) {
                const t = i / 10;
                const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
                const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
                g.beginPath(); g.moveTo(px, py + 2.5); g.lineTo(px + side * 4.5, py - 4.5); g.stroke();
            }
        };
        if (emo === 'angry') { drawBrow(144, 184, 186, 196, 228, 214, 1); drawBrow(368, 184, 326, 196, 284, 214, -1); }
        else if (emo === 'sad') { drawBrow(144, 214, 186, 198, 226, 186, 1); drawBrow(368, 214, 326, 198, 286, 186, -1); }
        else if (emo === 'annoyed') { drawBrow(144, 200, 186, 202, 226, 207, 1); drawBrow(286, 200, 326, 179, 368, 196, -1); }
        else if (emo === 'scared') { drawBrow(144, 188, 186, 160, 228, 184, 1); drawBrow(284, 184, 326, 160, 368, 188, -1); }
        else if (emo === 'bored') { drawBrow(146, 206, 186, 207, 226, 206, 1); drawBrow(286, 206, 326, 207, 366, 206, -1); }
        else { drawBrow(142, 203, 186, 181, 228, 199, 1); drawBrow(284, 199, 326, 181, 370, 203, -1); }

        // Deep Realistic Eyes with Sclera Shading, Layered Honey-Brown Iris, Radial Fibers, Tear Ducts & Natural Lashes
        const drawEye = (ex, side) => {
            const eyeH = emo === 'scared' ? 27 : (emo === 'bored' ? 11.5 : (emo === 'annoyed' ? 15.5 : 21));
            // Upper crease fold
            g.strokeStyle = 'rgba(110, 66, 40, 0.35)'; g.lineWidth = 2.6;
            g.beginPath(); g.ellipse(ex, 240, 34, eyeH + 6, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
            // Sclera with natural soft top shadow
            g.save();
            g.beginPath(); g.ellipse(ex, 248, 32, eyeH, 0, 0, Math.PI * 2); g.clip();
            const scGrad = g.createLinearGradient(ex, 248 - eyeH, ex, 248 + eyeH);
            scGrad.addColorStop(0, '#d8d2cc'); scGrad.addColorStop(0.28, '#ffffff'); scGrad.addColorStop(1, '#f4efe9');
            g.fillStyle = scGrad; g.fillRect(ex - 36, 215, 72, 66);
            // Tear duct
            g.fillStyle = 'rgba(195, 130, 118, 0.55)';
            g.beginPath(); g.arc(ex + (side > 0 ? 29 : -29), 251, 5.2, 0, Math.PI * 2); g.fill();
            // Iris with warm Egyptian honey-brown depth
            const irR = Math.min(18, eyeH * 0.88);
            const iris = g.createRadialGradient(ex, 248, 2, ex, 248, irR);
            iris.addColorStop(0, '#140b06');
            iris.addColorStop(0.42, opts.isHeroine ? '#5e3116' : '#3d2211');
            iris.addColorStop(0.84, opts.isHeroine ? '#3e1e0e' : '#261409');
            iris.addColorStop(1, '#120a05');
            g.fillStyle = iris; g.beginPath(); g.arc(ex, 248, irR, 0, Math.PI * 2); g.fill();
            // Subtle iris fiber striations
            g.strokeStyle = 'rgba(170, 115, 65, 0.28)'; g.lineWidth = 1.1;
            for (let a = 0; a < 14; a++) {
                const ang = (a / 14) * Math.PI * 2;
                g.beginPath(); g.moveTo(ex + Math.cos(ang) * 7, 248 + Math.sin(ang) * 7);
                g.lineTo(ex + Math.cos(ang) * (irR - 1), 248 + Math.sin(ang) * (irR - 1)); g.stroke();
            }
            // Pupil + Dual Sky Catchlights
            g.fillStyle = '#07090e'; g.beginPath(); g.arc(ex, 248, Math.min(8.4, eyeH * 0.42), 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(ex - 6, 241, 5.2, 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.arc(ex + 6, 254, 2.4, 0, Math.PI * 2); g.fill();
            g.restore();
            // Natural upper lash line (soft natural thickness — ZERO eyeliner!)
            g.strokeStyle = 'rgba(54, 30, 16, 0.72)'; g.lineWidth = 3.6;
            g.beginPath(); g.ellipse(ex, 247, 32, eyeH + 1, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
            // Subtle lower rim shadow
            g.strokeStyle = 'rgba(145, 96, 68, 0.28)'; g.lineWidth = 2.0;
            g.beginPath(); g.ellipse(ex, 249, 29, eyeH, 0, Math.PI * 0.14, Math.PI * 0.86); g.stroke();
        };
        drawEye(188, 1); drawEye(324, -1);

        // Realistic Natural Mouth (soft skin-toned lip curve, ZERO lipstick!)
        if (emo === 'joy') {
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(256, 336, 34, 0.08 * Math.PI, 0.92 * Math.PI); g.closePath(); g.fill();
            g.strokeStyle = '#995c48'; g.lineWidth = 5; g.stroke();
        } else if (emo === 'happy' || emo === 'love') {
            g.fillStyle = 'rgba(176, 108, 92, 0.22)';
            g.beginPath(); g.ellipse(256, 353, 30, 9, 0, 0, Math.PI * 2); g.fill();
            g.strokeStyle = '#965a47'; g.lineWidth = 5.4; g.lineCap = 'round';
            g.beginPath(); g.arc(256, 330, 35, 0.20 * Math.PI, 0.80 * Math.PI); g.stroke();
            // Soft chin dimple shadow
            g.strokeStyle = 'rgba(120,74,46,0.22)'; g.lineWidth = 3;
            g.beginPath(); g.arc(256, 382, 18, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();
        } else if (emo === 'angry' || emo === 'sad') {
            g.strokeStyle = '#965a47'; g.lineWidth = 5.5; g.lineCap = 'round';
            g.beginPath(); g.arc(256, 384, 30, 1.18 * Math.PI, 1.82 * Math.PI); g.stroke();
        } else if (emo === 'annoyed') {
            g.strokeStyle = '#965a47'; g.lineWidth = 5.5; g.lineCap = 'round';
            g.beginPath(); g.moveTo(226, 357); g.quadraticCurveTo(256, 346, 288, 359); g.stroke();
        } else if (emo === 'bored') {
            g.strokeStyle = '#965a47'; g.lineWidth = 5; g.lineCap = 'round';
            g.beginPath(); g.moveTo(230, 354); g.lineTo(282, 354); g.stroke();
        } else if (emo === 'scared') {
            g.fillStyle = 'rgba(110, 56, 46, 0.55)';
            g.beginPath(); g.ellipse(256, 358, 19, 21, 0, 0, Math.PI * 2); g.fill();
            g.strokeStyle = '#8b513e'; g.lineWidth = 4; g.stroke();
        } else {
            g.strokeStyle = '#965a47'; g.lineWidth = 5; g.lineCap = 'round';
            g.beginPath(); g.arc(256, 336, 26, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
        }

        // Sleek Handsome Glasses with Subtle Reflection (Yusuf)
        if (opts.glasses) {
            g.fillStyle = 'rgba(186, 230, 253, 0.14)';
            g.beginPath(); g.roundRect(142, 220, 92, 56, 12); g.roundRect(278, 220, 92, 56, 12); g.fill();
            g.strokeStyle = '#0f172a'; g.lineWidth = 6.2;
            g.beginPath(); g.roundRect(142, 220, 92, 56, 12); g.roundRect(278, 220, 92, 56, 12); g.stroke();
            g.beginPath(); g.moveTo(234, 246); g.lineTo(278, 246); g.stroke();
        }
        // Well-Groomed Beard & Mustache (Baba Magdy / Townspeople)
        if (opts.beard) {
            const bGrad = g.createLinearGradient(256, 326, 256, 450);
            bGrad.addColorStop(0, '#64748b'); bGrad.addColorStop(1, '#334155');
            g.fillStyle = bGrad;
            g.beginPath(); g.arc(256, 354, 88, 0.04 * Math.PI, 0.96 * Math.PI); g.fill();
            g.strokeStyle = '#965a47'; g.lineWidth = 5.5;
            g.beginPath(); g.arc(256, 340, 24, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
        } else if (!isFemale && opts.glasses) {
            g.fillStyle = 'rgba(30, 24, 20, 0.12)';
            g.beginPath(); g.arc(256, 354, 84, 0.08 * Math.PI, 0.92 * Math.PI); g.fill();
        }

        const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex; return tex;
    }

    /* =====================================================================
       3. SCULPTED HANDSOME & GRACEFUL 3D CHARACTERS
       ===================================================================== */
    function create3DHuman(opts = {}) {
        const root = new THREE.Group(), body = new THREE.Group();
        root.add(body);

        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        let hijabCol = opts.hijabColor || null, undercapCol = opts.undercap || '#475569';
        let topCol = opts.shirtColor || '#2563eb', botCol = opts.pantsColor || '#334155';
        let isKhimar = !!opts.khimar, isWidePants = false, isDress = !!opts.isDress;
        const isFemale = !!(opts.isHeroine || hijabCol || isDress);

        if (opts.isHeroine && typeof getOutfit === 'function') {
            const o = getOutfit();
            hijabCol = o.hijab; undercapCol = o.undercap || '#78350f';
            topCol = o.top; botCol = o.bottom;
            isKhimar = o.cat === 'khimar'; isWidePants = o.cat === 'pants'; isDress = o.cat === 'dress' || o.cat === 'khimar';
        }

        const fBump = texFabricBump();
        const matTop = new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.66, bumpMap: fBump, bumpScale: 0.014, envMapIntensity: 0.65 });
        const matBot = new THREE.MeshStandardMaterial({ color: botCol, roughness: 0.74, bumpMap: fBump, bumpScale: 0.012, envMapIntensity: 0.55 });
        const matSkin = new THREE.MeshStandardMaterial({ color: isFemale ? '#f5cfb0' : '#ebc098', roughness: 0.54, envMapIntensity: 0.45 });
        const matShoe = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.15, envMapIntensity: 0.9 });

        // Grounding Contact Shadow AO Disc
        addContactShadow(root, 0.52, 0.52, 0.015);

        // Articulated Legs + Sculpted Shoes
        const legL = new THREE.Group(), legR = new THREE.Group();
        legL.position.set(-0.15, 0.86, 0); legR.position.set(0.15, 0.86, 0);
        const legRad = isWidePants ? 0.145 : 0.105;
        const legGeo = new THREE.CylinderGeometry(legRad * 0.88, legRad, 0.82, 14);
        const mLegL = new THREE.Mesh(legGeo, matBot); mLegL.position.y = -0.41; mLegL.castShadow = true;
        const mLegR = new THREE.Mesh(legGeo, matBot); mLegR.position.y = -0.41; mLegR.castShadow = true;
        const shoeGeo = new THREE.BoxGeometry(0.18, 0.11, 0.32);
        const sL = new THREE.Mesh(shoeGeo, matShoe); sL.position.set(0, -0.82, 0.06);
        const sR = new THREE.Mesh(shoeGeo, matShoe); sR.position.set(0, -0.82, 0.06);
        legL.add(mLegL, sL); legR.add(mLegR, sR);
        body.add(legL, legR);

        // Contoured Upper Torso Group
        const upper = new THREE.Group(); upper.position.set(0, 0.88, 0); body.add(upper);

        if (isDress || opts.isGalabeya) {
            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 1.48, 20), matTop);
            skirt.position.y = 0.05; skirt.castShadow = true; skirt.receiveShadow = true; upper.add(skirt);
            if (isFemale && !isKhimar) {
                const belt = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.032, 8, 18), new THREE.MeshStandardMaterial({ color: opts.isHeroine ? getOutfit().accent : '#fde68a', roughness: 0.42, metalness: 0.25 }));
                belt.rotation.x = Math.PI / 2; belt.position.y = 0.25; upper.add(belt);
            }
        } else if (isWidePants) {
            const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.04, 20), matTop);
            tunic.position.y = 0.28; tunic.castShadow = true; upper.add(tunic);
        } else {
            // Handsome athletic tapered male torso + crisp collar!
            const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.80, 18), matTop);
            torso.position.y = 0.42; torso.castShadow = true; upper.add(torso);
            const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 14), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }));
            collar.rotation.x = Math.PI / 2; collar.position.y = 0.82; upper.add(collar);
        }

        // Rounded Shoulders & Tapered Neck
        const shGeo = new THREE.SphereGeometry(isFemale ? 0.11 : 0.135, 12, 12);
        const shL = new THREE.Mesh(shGeo, matTop); shL.position.set(isFemale ? -0.26 : -0.31, 0.74, 0);
        const shR = new THREE.Mesh(shGeo, matTop); shR.position.set(isFemale ? 0.26 : 0.31, 0.74, 0);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.18, 12), matSkin); neck.position.y = 0.88;
        upper.add(shL, shR, neck);

        // Seasonal Outerwear / Academic White Coat
        if (opts.whiteCoat) {
            const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.38, 1.12, 18, 1, true, 0.35, Math.PI * 1.78), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, bumpMap: fBump, bumpScale: 0.01 }));
            coat.position.y = 0.32; coat.castShadow = true; upper.add(coat);
        } else if (season === 'winter') {
            const wCol = opts.isHeroine ? '#5c4033' : '#1e293b';
            const wCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.36, 0.98, 18, 1, true, 0.3, Math.PI * 1.8), new THREE.MeshStandardMaterial({ color: wCol, roughness: 0.84, bumpMap: fBump, bumpScale: 0.02 }));
            wCoat.position.y = 0.36; wCoat.castShadow = true; upper.add(wCoat);
            const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: opts.isHeroine ? '#9f1239' : '#b45309', roughness: 0.9, bumpMap: fBump, bumpScale: 0.025 }));
            scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.82; upper.add(scarf);
        } else if (season === 'autumn' && opts.isHeroine) {
            const shawl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16), new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.85, bumpMap: fBump, bumpScale: 0.018 }));
            shawl.rotation.x = Math.PI / 2; shawl.position.y = 0.80; upper.add(shawl);
        }

        // Arms
        const armL = new THREE.Group(), armR = new THREE.Group();
        armL.position.set(isFemale ? -0.28 : -0.34, 0.74, 0); armR.position.set(isFemale ? 0.28 : 0.34, 0.74, 0);
        const armMat = opts.whiteCoat ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }) : (season === 'winter' ? new THREE.MeshStandardMaterial({ color: opts.isHeroine ? '#5c4033' : '#1e293b', roughness: 0.82 }) : matTop);
        const armGeo = new THREE.CylinderGeometry(0.082, 0.07, 0.66, 12);
        const mArmL = new THREE.Mesh(armGeo, armMat); mArmL.position.y = -0.32; mArmL.castShadow = true;
        const mArmR = new THREE.Mesh(armGeo, armMat); mArmR.position.y = -0.32; mArmR.castShadow = true;
        const handGeo = new THREE.SphereGeometry(0.076, 10, 10);
        const hL = new THREE.Mesh(handGeo, matSkin); hL.position.y = -0.66;
        const hR = new THREE.Mesh(handGeo, matSkin); hR.position.y = -0.66;
        armL.add(mArmL, hL); armR.add(mArmR, hR);
        upper.add(armL, armR);

        if (opts.pose === 'coffee') {
            const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), new THREE.MeshStandardMaterial({ color: '#92400e', metalness: 0.55, roughness: 0.3 })); tray.position.set(0, -0.65, 0.22);
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 10), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 0.8 })); cup.position.set(0, -0.58, 0.22);
            armR.add(tray, cup);
        } else if (opts.pose === 'reconcile') {
            const stem = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 10), new THREE.MeshStandardMaterial({ color: '#15803d' })); stem.rotation.x = Math.PI; stem.position.set(0, -0.52, 0.24);
            const rMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.38 });
            const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), rMat); r1.position.set(-0.07, -0.36, 0.24);
            const r2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), rMat); r2.position.set(0.07, -0.34, 0.26);
            const r3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), rMat); r3.position.set(0, -0.32, 0.18);
            const choc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.22), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 })); choc.position.set(0, -0.62, 0.2);
            armR.add(stem, r1, r2, r3); armL.add(choc);
        }

        // Sculpted 3D Head + 3D Nose + Blinking Eyelids + Ears + Styled Hair / Layered Modest Hijab (ZERO Makeup!)
        const headGroup = new THREE.Group(); headGroup.position.set(0, 1.12, 0); upper.add(headGroup);
        const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.275, 24, 24), new THREE.MeshStandardMaterial({ map: makeExpressiveFaceTexture(opts), roughness: 0.54, envMapIntensity: 0.45 }));
        headMesh.scale.set(0.96, 1.04, 0.98);
        headMesh.rotation.y = -Math.PI / 2; headMesh.castShadow = true; headGroup.add(headMesh);

        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), matSkin);
        nose.scale.set(0.75, 1.32, 1.25); nose.position.set(0, -0.02, 0.268); headGroup.add(nose);

        // Live Blinking Eyelid Strips (natural skin color)
        const lidGeo = new THREE.PlaneGeometry(0.072, 0.044);
        const lidMat = new THREE.MeshStandardMaterial({ color: isFemale ? '#eec39d' : '#dfb184', roughness: 0.58 });
        const lidL = new THREE.Mesh(lidGeo, lidMat); lidL.position.set(-0.078, 0.015, 0.256); lidL.rotation.y = -0.22; lidL.scale.y = 0.05;
        const lidR = new THREE.Mesh(lidGeo, lidMat); lidR.position.set(0.078, 0.015, 0.256); lidR.rotation.y = 0.22; lidR.scale.y = 0.05;
        headGroup.add(lidL, lidR);

        if (hijabCol) {
            const hMat = new THREE.MeshStandardMaterial({ color: hijabCol, roughness: 0.72, bumpMap: fBump, bumpScale: 0.012, envMapIntensity: 0.55 });
            const hood = new THREE.Mesh(new THREE.SphereGeometry(0.312, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.78), hMat);
            hood.position.set(0, 0.02, -0.04); hood.rotation.x = -0.22; hood.castShadow = true; headGroup.add(hood);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), new THREE.MeshStandardMaterial({ color: undercapCol, roughness: 0.78 }));
            cap.position.set(0, 0.03, 0.01); cap.rotation.x = -0.35; headGroup.add(cap);
            const drape = new THREE.Mesh(new THREE.ConeGeometry(isKhimar ? 0.52 : 0.36, isKhimar ? 1.08 : 0.50, 18), hMat);
            drape.position.set(0, isKhimar ? -0.49 : -0.29, -0.04); drape.castShadow = true; headGroup.add(drape);
            const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), hMat);
            wrap.rotation.x = Math.PI / 2; wrap.position.set(0, -0.23, 0.02); headGroup.add(wrap);
        } else {
            // Sculpted 3D Ears on male characters
            const earGeo = new THREE.SphereGeometry(0.045, 8, 8);
            const earL = new THREE.Mesh(earGeo, matSkin); earL.scale.set(0.45, 1.15, 0.75); earL.position.set(-0.265, -0.01, -0.01);
            const earR = new THREE.Mesh(earGeo, matSkin); earR.scale.set(0.45, 1.15, 0.75); earR.position.set(0.265, -0.01, -0.01);
            headGroup.add(earL, earR);

            const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor || '#1c1917', roughness: 0.76, envMapIntensity: 0.5 });
            const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.285, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
            hairBase.position.set(0, 0.045, -0.02); hairBase.castShadow = true; headGroup.add(hairBase);
            const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.38), hairMat);
            hairTop.position.set(0, 0.25, 0.02); hairTop.rotation.x = -0.14; hairTop.castShadow = true; headGroup.add(hairTop);
        }

        if (opts.name) { const lbl = makeNameSprite(opts.name); lbl.position.set(0, 2.72, 0); root.add(lbl); }

        const sc = opts.scale || 1; root.scale.set(sc, sc, sc);
        if (opts.pos) root.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
        if (opts.rotY) root.rotation.y = opts.rotY;

        if (opts.name) {
            root.userData = { clickAction: 'zoomChar', name: opts.name, emotion: opts.emotion || (opts.scared ? 'scared' : 'happy'), quote: opts.quote || '' };
            clickableObjects.push(root);
        }

        animatedHumans.push({ root, body, upper, legL, legR, armL, armR, headGroup, lidL, lidR, pose: opts.pose || 'idle', seed: opts.seed || Math.random() * 6, walkPath: opts.walkPath || null });
        return root;
    }

    function animate3DHumans(t) {
        animatedHumans.forEach(h => {
            const pose = h.pose, s = t * 4.2 + h.seed;
            h.body.position.y = Math.sin(t * 2.2 + h.seed) * 0.02;
            h.upper.rotation.x = 0; h.body.rotation.x = 0; h.legL.rotation.x = 0; h.legR.rotation.x = 0;
            h.armL.rotation.x = 0; h.armR.rotation.x = 0; h.armL.rotation.z = 0.08; h.armR.rotation.z = -0.08;
            // Subtle lifelike head glance + natural blinking every ~3.8s
            h.headGroup.rotation.y = Math.sin(t * 0.85 + h.seed) * 0.08;
            h.headGroup.rotation.x = Math.sin(t * 1.1 + h.seed * 0.7) * 0.03;
            if (h.lidL && h.lidR) {
                const blinkCycle = (t + h.seed * 1.3) % 3.8;
                const blinkVal = blinkCycle > 3.64 ? 1.0 : 0.04;
                h.lidL.scale.y = blinkVal; h.lidR.scale.y = blinkVal;
            }
            if (pose === 'walk') {
                h.legL.rotation.x = Math.sin(s) * 0.55; h.legR.rotation.x = -Math.sin(s) * 0.55;
                h.armL.rotation.x = -Math.sin(s) * 0.45; h.armR.rotation.x = Math.sin(s) * 0.45;
                h.body.position.y = Math.abs(Math.cos(s)) * 0.06;
                if (h.walkPath && (!zoomChar || zoomChar.root !== h.root)) {
                    const p = h.walkPath; h.root.position.x = p.x0 + Math.sin(t * p.speed + h.seed) * p.range;
                    h.root.rotation.y = Math.cos(t * p.speed + h.seed) > 0 ? Math.PI / 2 : -Math.PI / 2;
                }
            } else if (pose === 'sit' || pose === 'study' || pose === 'laptop') {
                h.body.position.y = -0.35; h.legL.rotation.x = -Math.PI / 2.2; h.legR.rotation.x = -Math.PI / 2.2;
                h.armL.rotation.x = -0.75 + Math.sin(t * 9) * (pose === 'laptop' ? 0.08 : 0.02);
                h.armR.rotation.x = -0.75 + Math.cos(t * 9) * (pose === 'laptop' ? 0.08 : 0.04);
            } else if (pose === 'pray_qiyam') { h.armL.rotation.x = -0.85; h.armL.rotation.z = -0.45; h.armR.rotation.x = -0.85; h.armR.rotation.z = 0.45; }
            else if (pose === 'pray_ruku') { h.upper.rotation.x = 1.38; h.armL.rotation.x = -0.4; h.armR.rotation.x = -0.4; }
            else if (pose === 'pray_sujud') { h.body.position.y = -0.72; h.upper.rotation.x = 1.9; h.legL.rotation.x = 1.2; h.legR.rotation.x = 1.2; }
            else if (pose === 'scared') { h.armL.rotation.x = -2.4; h.armR.rotation.x = -2.4; h.body.position.x = Math.sin(t * 32) * 0.05; }
            else if (pose === 'cook' || pose === 'paint' || pose === 'teach') { h.armR.rotation.x = -1.2 + Math.sin(t * 5) * 0.25; h.armL.rotation.x = -0.5; }
            else if (pose === 'massage') { h.armL.rotation.x = -1.1 + Math.sin(t * 6) * 0.2; h.armR.rotation.x = -1.1 - Math.sin(t * 6) * 0.2; }
            else if (pose === 'coffee' || pose === 'reconcile') { h.armR.rotation.x = -0.85; h.armL.rotation.x = pose === 'reconcile' ? -0.75 : -0.1; }
            else if (pose === 'skincare') { h.armL.rotation.x = -1.9 + Math.sin(t * 5) * 0.15; h.armR.rotation.x = -1.9 - Math.sin(t * 5) * 0.15; }
            else if (pose === 'tidy') { h.armL.rotation.x = -0.8; h.armR.rotation.x = -0.8; h.upper.rotation.y = Math.sin(t * 4) * 0.35; }
        });
    }

    /* =====================================================================
       4. ARCHITECTURAL 3D BUILDING HELPERS (VILLA, BALCONIES, LAMP, PALM)
       ===================================================================== */
    function buildEgyptianFamilyVilla(floors, hasFence, isNight) {
        const g = new THREE.Group();
        const plasterMat = new THREE.MeshStandardMaterial({ map: texPlaster('#fbf2df', 2, 2), bumpMap: texPlasterBump(2, 2), bumpScale: 0.045, roughness: 0.78 });
        const trimMat = new THREE.MeshStandardMaterial({ color: '#d6bfa0', bumpMap: texPlasterBump(1, 1), bumpScale: 0.025, roughness: 0.62 });
        const woodMat = new THREE.MeshStandardMaterial({ color: '#6b3a19', bumpMap: texWoodBump(), bumpScale: 0.03, roughness: 0.58 });
        const shutterMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.65 });
        const winMat = new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', emissive: '#fde047', emissiveIntensity: isNight ? 1.05 : 0.05, roughness: 0.06, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.05, reflectivity: 1.0, envMapIntensity: 1.55 });

        // Stone Foundation Plinth
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 5.6), new THREE.MeshStandardMaterial({ color: '#a89984', bumpMap: texPlasterBump(3, 1), bumpScale: 0.06, roughness: 0.9 }));
        plinth.position.set(0, 0.22, 0); plinth.receiveShadow = true; g.add(plinth);

        for (let f = 0; f < floors; f++) {
            const fy = 0.45 + f * 2.75;
            const block = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.65, 5.2), plasterMat);
            block.position.set(0, fy + 1.32, 0); block.castShadow = true; block.receiveShadow = true; g.add(block);

            const cornice = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.20, 5.55), trimMat);
            cornice.position.set(0, fy + 2.68, 0); cornice.castShadow = true; g.add(cornice);

            [-3.62, 3.62].forEach(qx => {
                const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.65, 0.24), trimMat);
                pil.position.set(qx, fy + 1.32, 2.62); g.add(pil);
            });

            [-2.25, 2.25].forEach(wx => {
                const sill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.28), trimMat); sill.position.set(wx, fy + 0.85, 2.65); g.add(sill);
                const glass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.15, 0.08), winMat); glass.position.set(wx, fy + 1.48, 2.60); g.add(glass);
                const shL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.18, 0.1), shutterMat); shL.position.set(wx - 0.72, fy + 1.48, 2.64);
                const shR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.18, 0.1), shutterMat); shR.position.set(wx + 0.72, fy + 1.48, 2.64);
                g.add(shL, shR);
            });

            if (f > 0) {
                const balBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 0.95), trimMat); balBase.position.set(0, fy + 0.1, 2.95); balBase.castShadow = true; g.add(balBase);
                const balTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.10, 0.14), trimMat); balTop.position.set(0, fy + 0.95, 3.35); g.add(balTop);
                for (let bx = -1.1; bx <= 1.1; bx += 0.36) {
                    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.82, 8), trimMat);
                    col.position.set(bx, fy + 0.52, 3.35); g.add(col);
                }
                const bDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.08), winMat); bDoor.position.set(0, fy + 1.05, 2.60); g.add(bDoor);
            }
        }

        const topY = 0.45 + floors * 2.75;
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.55, 5.35), plasterMat); parapet.position.set(0, topY + 0.28, 0); g.add(parapet);

        const steps = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.28, 0.9), trimMat); steps.position.set(0, 0.14, 2.95); g.add(steps);
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.15, 0.22), trimMat); doorFrame.position.set(0, 1.35, 2.62); g.add(doorFrame);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.95, 0.26), woodMat); door.position.set(0, 1.25, 2.64); g.add(door);
        const lampMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#fde047', emissiveIntensity: isNight ? 1.2 : 0.2, metalness: 0.6, roughness: 0.2 });
        [-1.05, 1.05].forEach(lx => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), lampMat); s.position.set(lx, 2.05, 2.76); g.add(s); });

        if (hasFence) {
            const ironMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.28, envMapIntensity: 1.3 });
            const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.88, roughness: 0.16, envMapIntensity: 1.5 });
            const rail = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.08), ironMat); rail.position.set(0, 1.15, 3.65); g.add(rail);
            for (let x = -4.2; x <= 4.2; x += 0.52) {
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 6), ironMat); bar.position.set(x, 0.65, 3.65); bar.castShadow = true; g.add(bar);
                const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), goldMat); tip.position.set(x, 1.36, 3.65); g.add(tip);
            }
        }
        return g;
    }

    function create3DStreetLamp(x, z, isNight) {
        const g = new THREE.Group(); g.position.set(x, 0, z);
        const poleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.32, envMapIntensity: 1.2 });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.4, 8), poleMat); pole.position.y = 2.2; pole.castShadow = true; g.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), poleMat); arm.position.set(0.4, 4.35, 0); g.add(arm);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: isNight ? 1.5 : 0.1 }));
        bulb.position.set(0.8, 4.22, 0); g.add(bulb);
        if (isNight) { const pt = new THREE.PointLight('#fde047', 1.4, 12); pt.position.set(0.8, 4.0, 0); g.add(pt); }
        return g;
    }

    function create3DPalm(x, y, z, scale = 1, season = 'summer') {
        const g = new THREE.Group(); g.position.set(x, y, z);
        const tMat = new THREE.MeshStandardMaterial({ color: '#78350f', bumpMap: texBrickBump(1, 2), bumpScale: 0.08, roughness: 0.92 });
        for (let s = 0; s < 5; s++) {
            const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - s * 0.022, 0.27 - s * 0.022, 0.82, 8), tMat);
            seg.position.set(Math.sin(s * 0.25) * 0.12, 0.4 + s * 0.78, 0); seg.castShadow = true; g.add(seg);
        }
        const crown = new THREE.Group(); crown.position.set(0.1, 4.15, 0);
        const leafCol = season === 'autumn' ? '#b45309' : (season === 'winter' ? '#166534' : '#15803d');
        const leafMat = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.62, side: THREE.DoubleSide });
        for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.4, 5), leafMat);
            frond.position.set(Math.cos(ang) * 1.05, -0.05, Math.sin(ang) * 1.05);
            frond.rotation.z = -Math.cos(ang) * 1.18; frond.rotation.x = Math.sin(ang) * 1.18; frond.castShadow = true;
            crown.add(frond);
        }
        const dates = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.45 }));
        dates.position.set(0, -0.25, 0.18); crown.add(dates);
        g.add(crown); g.scale.set(scale, scale, scale);
        animatedPalms.push({ crown, seed: x * 0.5 + z }); return g;
    }

    function create3DAnimal(type, x, y, z) {
        const g = new THREE.Group(); g.position.set(x, y, z);
        addContactShadow(g, type === 'cow' ? 0.95 : (type === 'sheep' ? 0.62 : 0.42), type === 'cow' ? 0.65 : 0.42, 0.015);
        if (type === 'cow') {
            const wMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }), bMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.8), wMat); body.position.y = 0.9; body.castShadow = true;
            const spot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.82), bMat); spot.position.set(-0.2, 1.0, 0);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), wMat); head.position.set(0.95, 1.15, 0);
            [[-0.5, 0.25], [-0.5, -0.25], [0.5, 0.25], [0.5, -0.25]].forEach(([lx, lz]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8), wMat); l.position.set(lx, 0.32, lz); g.add(l); });
            g.add(body, spot, head);
        } else if (type === 'sheep') {
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 14), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 })); b.scale.set(1.3, 0.95, 0.95); b.position.y = 0.65; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: '#334155' })); h.position.set(0.68, 0.78, 0); g.add(b, h);
        } else if (type === 'chicken' || type === 'duck') {
            const m = new THREE.MeshStandardMaterial({ color: type === 'duck' ? '#f8fafc' : '#d97706', roughness: 0.7 });
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), m); b.scale.set(1.3, 0.9, 0.9); b.position.y = 0.28;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), m); h.position.set(0.28, 0.48, 0);
            const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), new THREE.MeshStandardMaterial({ color: '#f97316' })); bk.rotation.z = -Math.PI / 2; bk.position.set(0.42, 0.46, 0); g.add(b, h, bk);
        } else if (type === 'dog' || type === 'cat') {
            const m = new THREE.MeshStandardMaterial({ color: type === 'dog' ? '#92400e' : '#475569', roughness: 0.75 });
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.38), m); b.position.y = 0.45; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), m); h.position.set(0.55, 0.68, 0);
            const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), m); tl.position.set(-0.52, 0.68, 0); tl.rotation.z = 0.6;
            g.add(b, h, tl); if (type === 'cat') g.scale.set(0.72, 0.72, 0.72);
        }
        return g;
    }

    function create3DCar(color, x, y, z, isBus = false) {
        const g = new THREE.Group(); g.position.set(x, y, z);
        addContactShadow(g, isBus ? 2.4 : 1.45, isBus ? 1.15 : 0.85, 0.025);
        const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.38, clearcoat: 1.0, clearcoatRoughness: 0.10, envMapIntensity: 1.35 });
        const glassMat = new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', roughness: 0.05, metalness: 0.3, clearcoat: 1.0, clearcoatRoughness: 0.04, reflectivity: 1.0, envMapIntensity: 1.6 });
        const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
        if (isBus) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.7, 1.85), bodyMat); b.position.y = 1.12; b.castShadow = true;
            const st = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.34, 1.87), new THREE.MeshPhysicalMaterial({ color: '#0284c7', clearcoat: 1.0, roughness: 0.25 })); st.position.y = 0.88;
            const win = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.6, 1.89), glassMat); win.position.y = 1.48; g.add(b, st, win);
            [[-1.35, 0.92], [-1.35, -0.92], [1.35, 0.92], [1.35, -0.92]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 14), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w); });
        } else {
            const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 1.28), bodyMat); b.position.y = 0.55; b.castShadow = true;
            const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.16), glassMat); cab.position.set(-0.1, 1.05, 0); g.add(b, cab);
            [[-0.72, 0.64], [-0.72, -0.64], [0.72, 0.64], [0.72, -0.64]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.28, wz); g.add(w); });
        }
        return g;
    }

    function clearWorld() {
        while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
        animatedHumans = []; animatedPalms = []; animatedObjects = []; clickableObjects = [];
        resetZoom();
    }
    function resetZoom() { zoomChar = null; const zb = document.getElementById('zoom-banner'); if (zb) zb.classList.add('hidden'); }

    function getHeroineEmotion(st) {
        if (st.strayAnimal && !st.strayAnimal.fleeing) return 'scared';
        if (st.coupleQuarrel) return 'annoyed';
        if (st.energy < 25) return 'bored';
        if (st.happiness >= 92) return 'joy';
        if (st.happiness < 45) return 'sad';
        return 'happy';
    }

    /* =====================================================================
       5. FULL ARCHITECTURAL 3D SCENE BUILDER (ALL 10 SCENES)
       ===================================================================== */
    function buildScene(st, actType) {
        clearWorld();
        const sc = st.activeScene;
        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        const lesson = typeof getTodayMathLesson === 'function' ? getTodayMathLesson() : { title: 'الرياضيات', eq1: 'س² + 5س = 0', eq2: '' };
        const isNight = st.timeMinutes < 330 || st.timeMinutes >= 1140;
        const hEmo = getHeroineEmotion(st), yEmo = st.coupleQuarrel ? 'sad' : (actType === 'reconcile' ? 'love' : 'happy');

        if (sc === 'street') {
            camTargetPos.set(0, 5.4, 18.2); camTargetLook.set(0, 2.5, 0);
            const grassCol = season === 'autumn' ? '#84cc16' : (season === 'winter' ? '#15803d' : '#22c55e');
            const grass = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ color: grassCol, bumpMap: texGrassBump(), bumpScale: 0.08, roughness: 0.92 }));
            grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -8); grass.receiveShadow = true; worldGroup.add(grass);
            const sw = new THREE.Mesh(new THREE.BoxGeometry(70, 0.24, 4.4), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 12, 1), bumpMap: texPlasterBump(12, 1), bumpScale: 0.04, roughness: 0.85 }));
            sw.position.set(0, 0.08, 2.2); sw.receiveShadow = true; worldGroup.add(sw);
            const rd = new THREE.Mesh(new THREE.PlaneGeometry(70, 6.8), new THREE.MeshStandardMaterial({ map: texRoad(), bumpMap: texRoadBump(), bumpScale: 0.05, roughness: 0.86 }));
            rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.01, 7.6); rd.receiveShadow = true; worldGroup.add(rd);

            // Architectural Big Family Villa (Center)
            const floors = st.house.floor3 ? 3 : (st.house.floor2 ? 2 : 1);
            const villa = buildEgyptianFamilyVilla(floors, st.house.fence, isNight);
            villa.position.set(-0.4, 0, -2.2); worldGroup.add(villa);

            // Modern Architectural "شركة محراب" Photorealistic Glass HQ (Left of Big House)
            const mhq = new THREE.Group(); mhq.position.set(-8.0, 0, -2.0);
            const mCore = new THREE.Mesh(new THREE.BoxGeometry(5.0, 4.2, 4.4), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.25, envMapIntensity: 1.1 })); mCore.position.y = 2.1; mCore.castShadow = true; mhq.add(mCore);
            const mGlass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 0.12), new THREE.MeshPhysicalMaterial({ color: '#0ea5e9', emissive: '#38bdf8', emissiveIntensity: isNight ? 0.65 : 0.15, roughness: 0.05, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.04, reflectivity: 1.0, envMapIntensity: 1.7 })); mGlass.position.set(0, 1.8, 2.22); mhq.add(mGlass);
            const mCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 1.2), new THREE.MeshPhysicalMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.35, clearcoat: 1.0, roughness: 0.15 })); mCanopy.position.set(0, 3.2, 2.6); mhq.add(mCanopy);
            const mSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.15), new THREE.MeshBasicMaterial({ map: makeSignTexture('شركة محراب', '#0f172a', '#38bdf8', 'أدوات رقمية — يوسف') })); mSign.position.set(0, 3.85, 2.25); mhq.add(mSign);
            mhq.userData = { clickAction: 'goMihrab' }; worldGroup.add(mhq); clickableObjects.push(mhq);

            // Authentic Egyptian Grocery Store (Right) with Striped Awning & Fruit Crates
            const shop = new THREE.Group(); shop.position.set(7.6, 0, -1.8);
            const sBld = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 4.2), new THREE.MeshStandardMaterial({ map: texPlaster('#fed7aa', 2, 1), bumpMap: texPlasterBump(2, 1), bumpScale: 0.04, roughness: 0.8 })); sBld.position.y = 1.7; sBld.castShadow = true; shop.add(sBld);
            for (let a = 0; a < 6; a++) {
                const stp = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 1.2), new THREE.MeshStandardMaterial({ color: a % 2 === 0 ? '#dc2626' : '#ffffff' }));
                stp.position.set(-1.9 + a * 0.76, 2.35, 2.5); stp.rotation.x = 0.25; shop.add(stp);
            }
            const sSign = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('بقالة العياط', '#fffbeb', '#9a3412') })); sSign.position.set(0, 2.95, 2.15); shop.add(sSign);
            const crate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: '#92400e', bumpMap: texWoodBump(), bumpScale: 0.03 })); crate.position.set(-1.2, 0.25, 2.5); shop.add(crate);
            worldGroup.add(shop);

            worldGroup.add(create3DStreetLamp(-4.6, 3.8, isNight), create3DStreetLamp(4.6, 3.8, isNight));
            worldGroup.add(create3DPalm(-4.8, 0, -5.0, 1.2, season), create3DPalm(4.6, 0, -4.8, 1.3, season), create3DPalm(11.0, 0, -3.5, 1.1, season));

            const car = create3DCar('#0ea5e9', -14, 0, 7.4, false); worldGroup.add(car);
            animatedObjects.push({ obj: car, update: (t) => { car.position.x = ((t * 5.2) % 40) - 20; } });

            const isScared = !!(st.strayAnimal && !st.strayAnimal.fleeing);
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: isScared ? 'scared' : 'idle', quote: isScared ? 'يا لهوي! يا يوسف يا بابا الحقوني!' : 'الجو النهاردة في العياط يرد الروح والله!', pos: [-1.4, 0.2, 2.6], scale: 1.06 }));
            worldGroup.add(create3DHuman({ name: FAMILY.siblings, shirtColor: '#f59e0b', emotion: st.kidsDroppedAtSchoolToday ? 'happy' : 'bored', pose: 'walk', quote: st.kidsDroppedAtSchoolToday ? 'رجعنا من المدرسة وهنجيب الطلبات حالاً يا حبيبه!' : 'يا حبيبه مستر مجدي ويوسف هيودونا المدرسة إمتى؟', pos: [3.2, 0.2, 3.1], scale: 0.85, walkPath: { x0: 3.2, range: 3.0, speed: 0.55 } }));
            if (actType === 'rescue') worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'angry', pose: 'walk', quote: 'امشي من هنا! ما تخافيش يا حبيبه أنا جنبك أهو.', pos: [0.4, 0.2, 3.3], scale: 1.05 }));
            if (st.strayAnimal) { const stray = create3DAnimal(st.strayAnimal.type, 1.8, 0.16, 4.3); stray.userData = { clickAction: 'shooStray' }; worldGroup.add(stray); clickableObjects.push(stray); }
            // Living Townspeople in the neighborhood
            worldGroup.add(create3DHuman({ name: 'عم سلامة (جارنا)', isGalabeya: true, shirtColor: '#64748b', beard: true, emotion: 'happy', pose: 'walk', quote: 'صباح الفل يا أهل بيت العيلة! منورين الشارع والله.', pos: [-5.5, 0.2, 3.0], walkPath: { x0: -5.5, range: 2.2, speed: 0.36 }, scale: 0.98 }));
            worldGroup.add(create3DHuman({ name: 'خالتو أم كريم', hijabColor: '#1e3a8a', isDress: true, shirtColor: '#3b82f6', emotion: 'happy', pose: 'walk', quote: 'إزيك يا حبيبه يا بنتي؟ سلّميلي على ماما منى ومستر مجدي!', pos: [6.4, 0.2, 2.7], walkPath: { x0: 6.4, range: 1.8, speed: 0.32 }, scale: 0.96 }));
        } else if (sc === 'mihrab') {
            camTargetPos.set(0, 4.6, 11.5); camTargetLook.set(0, 1.8, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), new THREE.MeshStandardMaterial({ map: texWoodFloor(), bumpMap: texWoodBump(), bumpScale: 0.035, roughness: 0.36, envMapIntensity: 1.1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
            const bWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.8, 0.3), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 })); bWall.position.set(0, 3.4, -5.0); worldGroup.add(bWall);
            for (let x = -8.5; x <= 8.5; x += 0.65) { if (Math.abs(x) < 4.8) continue; const sl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.12), new THREE.MeshStandardMaterial({ color: '#92400e', bumpMap: texWoodBump(), bumpScale: 0.03, roughness: 0.55 })); sl.position.set(x, 3.1, -4.8); worldGroup.add(sl); }
            const logo = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.4), new THREE.MeshBasicMaterial({ map: makeSignTexture('شركة محراب — Mihrab', '#0f172a', '#38bdf8', 'للأدوات الرقمية والذكاء الاصطناعي') })); logo.position.set(0, 4.2, -4.8); worldGroup.add(logo);
            const desk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 1.7), new THREE.MeshPhysicalMaterial({ color: '#334155', roughness: 0.22, metalness: 0.35, clearcoat: 0.85, envMapIntensity: 1.25 })); desk.position.set(0, 0.48, -1.2); desk.castShadow = true; worldGroup.add(desk);
            const monMat = new THREE.MeshPhysicalMaterial({ color: '#020617', emissive: '#38bdf8', emissiveIntensity: 0.65, roughness: 0.08, clearcoat: 1.0 });
            [-1.35, 0, 1.35].forEach(mx => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.08), monMat); m.position.set(mx, 1.38, -1.4); worldGroup.add(m); });
            const oLight = new THREE.PointLight('#38bdf8', 1.3, 16); oLight.position.set(0, 4.4, -2.2); worldGroup.add(oLight);
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#1e40af', glasses: true, emotion: yEmo, pose: actType === 'reconcile' ? 'reconcile' : 'laptop', quote: 'منورة مكتب محراب يا حبيبه! كنت لسه برفع تحديث جديد لأدواتنا الرقمية.', pos: [0, 0, -2.2], scale: 1.08 }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: 'coffee', quote: 'عدّيت عليك يا يوسف أجيبلك قهوة مظبوط وأطمن على شغل محراب!', pos: [2.2, 0, 0.6], rotY: -0.6, scale: 1.08 }));
        } else if (sc === 'mosque') {
            camTargetPos.set(0, 7.6, 16.4); camTargetLook.set(0, 2.3, -3.5);
            const surahName = typeof getCurrentSurah === 'function' ? getCurrentSurah() : 'الفاتحة';
            const imamName = st.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
            const carpet = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ map: texMosqueCarpet(), bumpMap: texFabricBump(), bumpScale: 0.025, roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.receiveShadow = true; worldGroup.add(carpet);
            const qWall = new THREE.Mesh(new THREE.BoxGeometry(26, 9.0, 0.4), new THREE.MeshStandardMaterial({ map: texPlaster('#fef3c7', 4, 2), bumpMap: texPlasterBump(4, 2), bumpScale: 0.04, roughness: 0.72 })); qWall.position.set(0, 4.5, -9.0); worldGroup.add(qWall);
            const mihrabNiche = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 4.6, 20, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#047857', roughness: 0.42 })); mihrabNiche.position.set(0, 2.3, -8.7); mihrabNiche.rotation.y = Math.PI; worldGroup.add(mihrabNiche);
            const mArch = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.14, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.18, envMapIntensity: 1.5 })); mArch.position.set(0, 4.4, -8.7); worldGroup.add(mArch);
            const banner = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 2.5), new THREE.MeshBasicMaterial({ map: makeSignTexture(`الإمام: ${imamName} — سورة ${surahName}`, '#064e3b', '#fde047', `مسجد العياط الكبير (${st.mosqueWorshippers || 62} مصلّياً)`) })); banner.position.set(0, 6.2, -8.72); worldGroup.add(banner);
            const minbar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.8), new THREE.MeshStandardMaterial({ color: '#78350f', bumpMap: texWoodBump(), bumpScale: 0.03 })); minbar.position.set(3.8, 1.6, -7.8); worldGroup.add(minbar);
            [-9.5, 9.5].forEach(px => { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 8.8, 16), new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.18, clearcoat: 0.9, envMapIntensity: 1.3 })); pil.position.set(px, 4.4, -4.5); worldGroup.add(pil); });
            const chand = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.08, 8, 24), new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#fde047', emissiveIntensity: 0.75, metalness: 0.88, roughness: 0.15, envMapIntensity: 1.5 })); chand.rotation.x = Math.PI / 2; chand.position.set(0, 5.2, -3.2); worldGroup.add(chand);
            const chLight = new THREE.PointLight('#fef08a', 1.6, 26); chLight.position.set(0, 5.0, -3.2); worldGroup.add(chLight);

            const mPose = actType === 'mosque_pray' ? getPrayerPose(activeActivity.timer) : 'pray_qiyam';
            worldGroup.add(create3DHuman({ name: 'الإمام: ' + imamName, isGalabeya: true, shirtColor: '#f8fafc', beard: st.mosqueImam !== 'yusuf', glasses: st.mosqueImam === 'yusuf', emotion: 'focused', pose: mPose, quote: `أقرأ الآن سورة ${surahName}.. تقبل الله منا ومنكم.`, pos: [0, 0, -6.8] }));
            const count = 60, bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.20, 0.24, mPose === 'pray_sujud' ? 0.45 : 1.0, 8), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.75 }), count);
            const headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 8), new THREE.MeshStandardMaterial({ color: '#f2c8a4', roughness: 0.6 }), count);
            const dummy = new THREE.Object3D(), colObj = new THREE.Color(), gCols = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#d6d3d1', '#fef3c7', '#475569'];
            let idx = 0;
            for (let row = 0; row < 6; row++) {
                const rz = -3.8 + row * 1.9;
                for (let s = 0; s < 10; s++) {
                    const sx = -8.5 + s * 1.88;
                    dummy.position.set(sx, mPose === 'pray_sujud' ? 0.25 : 0.55, rz);
                    dummy.rotation.x = mPose === 'pray_ruku' ? -1.1 : (mPose === 'pray_sujud' ? -1.5 : 0); dummy.updateMatrix();
                    bodyInst.setMatrixAt(idx, dummy.matrix); colObj.set(gCols[(row * 3 + s) % gCols.length]); bodyInst.setColorAt(idx, colObj);
                    dummy.position.set(sx, mPose === 'pray_sujud' ? 0.25 : 1.25, mPose === 'pray_ruku' ? rz - 0.35 : rz);
                    dummy.rotation.x = 0; dummy.updateMatrix(); headInst.setMatrixAt(idx, dummy.matrix); idx++;
                }
            }
            worldGroup.add(bodyInst, headInst);
            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: mPose, quote: `ما شاء الله صوت ${imamName} في سورة ${surahName} يشرح القلب!`, pos: [-1.4, 0, 7.6], rotY: Math.PI }));
            worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: mPose, quote: 'ربنا يتقبل مننا كلنا ويبارك في بيتنا وأولادنا يا حبيبه.', pos: [1.4, 0, 7.6], rotY: Math.PI }));
        } else if (sc === 'house') {
            camTargetPos.set(0, 8.2, 13.5); camTargetLook.set(0, 1.2, 0);
            const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 10), new THREE.MeshStandardMaterial({ map: texWoodFloor(), bumpMap: texWoodBump(), bumpScale: 0.035, roughness: 0.55 })); floor.receiveShadow = true; worldGroup.add(floor);
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.8, 0.25), new THREE.MeshStandardMaterial({ map: texPlaster('#fffbeb', 4, 2), bumpMap: texPlasterBump(4, 2), bumpScale: 0.035, roughness: 0.82 })); backWall.position.set(0, 2.4, -5); worldGroup.add(backWall);
            const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.0), new THREE.MeshStandardMaterial({ map: texMosqueCarpet(), roughness: 0.9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(2.5, 0.12, -1.2); worldGroup.add(rug);
            const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.5), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.5 })); dTable.position.set(2.0, 0.95, 1.6); worldGroup.add(dTable);
            const kCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: '#fed7aa' })); kCounter.position.set(-5.8, 0.5, -3.8); kCounter.userData = { clickAction: 'openKitchen' }; worldGroup.add(kCounter); clickableObjects.push(kCounter);
            const aiDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: '#475569' })); aiDesk.position.set(5.8, 0.45, 2.4); worldGroup.add(aiDesk);
            const monMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22c55e', emissiveIntensity: 0.45 });
            const mon1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.08), monMat); mon1.position.set(5.4, 1.35, 2.1); worldGroup.add(mon1);
            if (st.house.aiOffice) { const mon2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.08), monMat); mon2.position.set(6.5, 1.35, 2.1); worldGroup.add(mon2); }
            const easel = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 0.08), new THREE.MeshStandardMaterial({ color: '#f472b6' })); easel.position.set(-6.2, 1.35, 1.8); easel.rotation.y = 0.4; worldGroup.add(easel);
            if (st.fatherMode === 'home_math' && !actType) { const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture(lesson) })); board.position.set(3.2, 2.7, -4.84); worldGroup.add(board); }

            const pPose = actType === 'praying_cong' ? getPrayerPose(activeActivity.timer) : null;
            if (actType === 'praying_cong') {
                worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#f8fafc', beard: true, emotion: 'focused', pose: pPose, pos: [2.5, 0.12, -2.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: pPose, pos: [1.2, 0.12, -0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'focused', pose: pPose, pos: [2.5, 0.12, -0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: pPose, pos: [3.8, 0.12, -0.5] }));
            } else if (actType === 'reconcile') {
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'love', pose: 'reconcile', quote: 'حقك عليا يا حبيبه قلبي، جبتلك الورد والشوكولاتة اللي بتحبيهم!', pos: [1.3, 0.12, -0.5], rotY: Math.PI / 2 }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'joy', pose: 'idle', quote: 'ربنا يخليك ليا يا يوسف، والله ما بقدر أزعل منك أبداً!', pos: [3.0, 0.12, -0.5], rotY: -Math.PI / 2 }));
            } else if (actType === 'massage') {
                worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, emotion: 'happy', pose: 'sit', quote: 'تسلم إيدك يا منى والله ارتحت أوي!', pos: [2.0, 0.12, -0.8] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'love', pose: 'massage', quote: 'ألف سلامة على ضهرك يا أبو حبيبه.', pos: [2.0, 0.12, -1.7] }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: 'coffee', pos: [0.3, 0.12, -0.8] }));
            } else {
                worldGroup.add(create3DHuman({ name: 'مستر ' + FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, emotion: st.fatherBackAche ? 'sad' : 'focused', pose: st.fatherMode === 'home_math' ? 'teach' : 'idle', quote: st.fatherBackAche ? 'ضهري تاعبني شوية النهاردة من الوقفة يا حبيبه.' : `براجع مع الطلاب درس ${lesson.title}!`, pos: [3.2, 0.12, -3.2] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: actType === 'tidying' ? 'tidy' : 'cook', quote: 'تعالي يا حبيبه دوقي الأكل وقوليلي رأيك!', pos: [-5.2, 0.12, -2.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: yEmo, pose: actType === 'eating' ? 'sit' : 'laptop', quote: st.coupleQuarrel ? 'مستني منك كلمة حلوة يا حبيبه عشان الزعل يروح..' : 'شغال على أداة جديدة لشركة محراب، محتاجة أي حاجة يا قمر؟', pos: actType === 'eating' ? [1.2, 0.12, 1.6] : [5.6, 0.12, 3.4], rotY: Math.PI }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: actType || 'idle', quote: 'يا رب بارك لنا في بيت العيلة وفي كل اللي بنحبهم!', pos: actType === 'skincare' ? [-2.2, 0.12, 2.2] : [-1.2, 0.12, 0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', emotion: 'joy', pose: 'paint', quote: 'شوفي يا ماما حبيبه اللوحة الجديدة اللي برسمها!', pos: [-5.1, 0.12, 2.2], scale: 0.78 }));
                worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', emotion: 'focused', pose: 'study', quote: 'بخلص واجبي عشان أنزل أساعد جدي في المزرعة!', pos: [-3.2, 0.12, 2.6], scale: 0.78 }));
                if (st.visitors.sister) { worldGroup.add(create3DHuman({ name: FAMILY.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7', emotion: 'joy', pos: [0.2, 0.12, -2.2] })); worldGroup.add(create3DHuman({ name: 'أحمد وأنس', shirtColor: '#0ea5e9', emotion: 'joy', pos: [-1.0, 0.12, -1.8], scale: 0.6 })); }
                if (st.visitors.brother) worldGroup.add(create3DHuman({ name: FAMILY.brother, shirtColor: '#0284c7', emotion: 'joy', pose: 'sit', pos: [3.2, 0.12, 1.6] }));
                if (st.visitors.relative) { const r = st.visitors.relative; worldGroup.add(create3DHuman({ name: r.name, hijabColor: r.gender === 'f' ? r.hijab : null, isDress: r.gender === 'f', shirtColor: r.outfit, beard: r.gender === 'm', emotion: 'happy', quote: r.greeting, pos: [0.8, 0.12, -2.5] })); }
            }
        } else if (sc === 'farm') {
            camTargetPos.set(0, 7.5, 16.5); camTargetLook.set(0, 1.2, 0);
            const fCol = season === 'autumn' ? '#84cc16' : (season === 'winter' ? '#16a34a' : '#4ade80');
            const field = new THREE.Mesh(new THREE.PlaneGeometry(65, 48), new THREE.MeshStandardMaterial({ color: fCol, bumpMap: texGrassBump(), bumpScale: 0.08, roughness: 0.92 })); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; worldGroup.add(field);
            const barn = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 4.2), new THREE.MeshStandardMaterial({ map: texBrick('#b91c1c', '#d6c7b2', 3, 2), bumpMap: texBrickBump(3, 2), bumpScale: 0.09, roughness: 0.85 })); barn.position.set(-8.5, 1.7, -4.5); barn.castShadow = true; worldGroup.add(barn);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.9, 4), new THREE.MeshStandardMaterial({ color: '#450a0a', roughness: 0.8 })); roof.position.set(-8.5, 4.3, -4.5); roof.rotation.y = Math.PI / 4; worldGroup.add(roof);
            if (st.animals.pigeons) {
                const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 5.5, 14), new THREE.MeshStandardMaterial({ map: texPlaster('#d6c7b2', 2, 3), bumpMap: texPlasterBump(2, 3), bumpScale: 0.06, roughness: 0.92 })); tw.position.set(-3.5, 2.75, -5.0); tw.castShadow = true; worldGroup.add(tw);
            }
            if (st.animals.ducks) { const p = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 24), new THREE.MeshPhysicalMaterial({ color: '#0284c7', roughness: 0.06, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05, bumpMap: texWaterBump(), bumpScale: 0.06, reflectivity: 1.0, envMapIntensity: 1.55 })); p.position.set(-6.5, 0.04, 3.5); worldGroup.add(p); worldGroup.add(create3DAnimal('duck', -6.8, 0.08, 3.4), create3DAnimal('duck', -5.8, 0.08, 3.8)); }
            if (st.animals.cows) worldGroup.add(create3DAnimal('cow', -7.2, 0, -0.2));
            if (st.animals.sheep) worldGroup.add(create3DAnimal('sheep', -3.6, 0, 0.5));
            if (st.animals.chickens) worldGroup.add(create3DAnimal('chicken', -2.5, 0, 3.5), create3DAnimal('chicken', -1.6, 0, 4.1));
            worldGroup.add(create3DPalm(-5.5, 0, -7.2, 1.2, season), create3DPalm(4.5, 0, -7.2, 1.3, season), create3DPalm(9.5, 0, -5.5, 1.15, season));

            st.plots.forEach((p, idx) => {
                const col = idx % 3, row = Math.floor(idx / 3), px = 1.6 + col * 3.1, pz = 0.5 + row * 3.2;
                const bed = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 2.6), new THREE.MeshStandardMaterial({ color: '#78350f', bumpMap: texGrassBump(), bumpScale: 0.07, roughness: 0.95 }));
                bed.position.set(px, 0.12, pz); bed.receiveShadow = true; bed.userData = { clickAction: 'plot', plotIdx: idx }; worldGroup.add(bed); clickableObjects.push(bed);
                if (p.crop) {
                    const c = CROPS[p.crop], cMat = new THREE.MeshStandardMaterial({ color: p.ready ? c.color : '#22c55e' });
                    for (let k = -0.8; k <= 0.8; k += 0.8) for (let m = -0.7; m <= 0.7; m += 0.7) {
                        const stalk = new THREE.Mesh(new THREE.ConeGeometry(p.ready ? 0.28 : 0.16, p.ready ? 1.15 : 0.55, 7), cMat);
                        stalk.position.set(px + k, p.ready ? 0.75 : 0.45, pz + m); stalk.userData = { clickAction: 'plot', plotIdx: idx }; worldGroup.add(stalk); clickableObjects.push(stalk);
                    }
                }
            });
            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: hEmo, pose: 'walk', quote: 'يا بركة أرض العياط! الزرع طالع زي الفل.', pos: [-0.8, 0, 1.6], walkPath: { x0: -0.8, range: 1.4, speed: 0.7 } }));
            worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, emotion: 'happy', pos: [2.5, 0, -2.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'happy', pos: [4.8, 0, -2.2] }));
            worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', emotion: 'joy', pos: [6.8, 0, -2.0], scale: 0.8 }));
        } else if (sc === 'school') {
            camTargetPos.set(0, 4.4, 11.5); camTargetLook.set(0, 2.0, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({ map: texWoodFloor(), bumpMap: texWoodBump(), bumpScale: 0.03 })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 7, 0.3), new THREE.MeshStandardMaterial({ map: texPlaster('#fefce8', 4, 2), bumpMap: texPlasterBump(4, 2), bumpScale: 0.03 })); wall.position.set(0, 3.5, -5.5); worldGroup.add(wall);
            const board = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.0), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture(lesson) })); board.position.set(0, 3.6, -5.3); worldGroup.add(board);
            worldGroup.add(create3DHuman({ name: 'مستر ' + FAMILY.father, shirtColor: '#334155', beard: true, emotion: 'focused', pose: 'teach', quote: `ركزوا يا ولاد في درس ${lesson.title}!`, pos: [-1.4, 0, -3.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'happy', pose: 'coffee', quote: 'جبتلك القهوة والسندوتش يا بابا!', pos: [1.8, 0, -3.0] }));
            for (let s = -4; s <= 4; s += 2) {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#b45309', bumpMap: texWoodBump(), bumpScale: 0.025 })); desk.position.set(s, 0.45, 1.2); worldGroup.add(desk);
                const sName = s === -2 ? 'مصطفى' : (s === 2 ? 'عبد الرحمن' : '');
                worldGroup.add(create3DHuman({ name: sName, shirtColor: s % 4 === 0 ? '#0284c7' : '#059669', emotion: s === -2 ? 'bored' : 'focused', pose: 'study', pos: [s, 0, 2.0], scale: 0.82, rotY: Math.PI }));
            }
        } else if (sc === 'travel') {
            camTargetPos.set(0, 4.2, 13.5); camTargetLook.set(0, 1.5, 0);
            const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshStandardMaterial({ color: '#16a34a', bumpMap: texGrassBump(), bumpScale: 0.08 })); ground.rotation.x = -Math.PI / 2; worldGroup.add(ground);
            const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 7.5), new THREE.MeshStandardMaterial({ map: texRoad(), bumpMap: texRoadBump(), bumpScale: 0.05 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 2.2); worldGroup.add(road);
            const pyrMat = new THREE.MeshStandardMaterial({ map: texPlaster('#d97706', 3, 3), bumpMap: texPlasterBump(3, 3), bumpScale: 0.07 });
            const p1 = new THREE.Mesh(new THREE.ConeGeometry(5.5, 6.2, 4), pyrMat); p1.position.set(6, 3.1, -18); p1.rotation.y = Math.PI / 4; worldGroup.add(p1);
            const p2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 4.6, 4), pyrMat); p2.position.set(13, 2.3, -16); p2.rotation.y = Math.PI / 4; worldGroup.add(p2);
            const bus = create3DCar('#f8fafc', 0, 0, 2.8, true); worldGroup.add(bus);
            animatedObjects.push({ obj: bus, update: (t) => { bus.position.y = Math.sin(t * 14) * 0.04; } });
            for (let i = -18; i <= 18; i += 6) { const palm = create3DPalm(i, 0, -3.5, 1.1, season); worldGroup.add(palm); animatedObjects.push({ obj: palm, update: (t) => { palm.position.x = (((i - t * 8) % 36) + 54) % 36 - 18; } }); }
        } else if (sc === 'uni') {
            if (st.uniSubView === 'hall') {
                camTargetPos.set(0, 9.5, 16.5); camTargetLook.set(0, 2.8, -4.0);
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 28), new THREE.MeshStandardMaterial({ map: texWoodFloor(), bumpMap: texWoodBump(), bumpScale: 0.03 })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
                const wb = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 4.4), new THREE.MeshBasicMaterial({ map: makeSignTexture('مدرج جامعة القاهرة — 200 طالب', '#ffffff', '#1e293b', st.stage === 'doctor' ? 'محاضرة د. حبيبه مجدي' : 'محاضرة البحث العلمي') })); wb.position.set(0, 5.4, -9.5); worldGroup.add(wb);
                if (st.stage === 'doctor') worldGroup.add(create3DHuman({ name: 'د. ' + FAMILY.heroine, isHeroine: true, whiteCoat: true, emotion: 'joy', pos: [0, 0, -7.2] }));
                else worldGroup.add(create3DHuman({ name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true, emotion: 'focused', pose: 'teach', pos: [0, 0, -7.2] }));
                const totalCrowd = 200, bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 8), new THREE.MeshStandardMaterial({ color: '#1e3a8a' }), totalCrowd);
                const headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: '#f2c8a4' }), totalCrowd);
                const dummy = new THREE.Object3D(), colObj = new THREE.Color(), palette = ['#1e3a8a', '#7e22ce', '#0f766e', '#9f1239', '#334155', '#0369a1', '#b45309'];
                let idx = 0;
                for (let row = 0; row < 8; row++) {
                    const ry = 0.5 + row * 0.55, rz = -2.2 + row * 1.45;
                    const tier = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 1.25), new THREE.MeshStandardMaterial({ color: row % 2 === 0 ? '#92400e' : '#78350f' })); tier.position.set(0, ry - 0.22, rz); worldGroup.add(tier);
                    for (let s = 0; s < 25; s++) {
                        const sx = -10.2 + s * 0.85;
                        dummy.position.set(sx, ry + 0.36, rz); dummy.updateMatrix(); bodyInst.setMatrixAt(idx, dummy.matrix);
                        colObj.set(palette[(row * 5 + s * 3) % palette.length]); bodyInst.setColorAt(idx, colObj);
                        dummy.position.set(sx, ry + 0.85, rz); dummy.updateMatrix(); headInst.setMatrixAt(idx, dummy.matrix); idx++;
                    }
                }
                worldGroup.add(bodyInst, headInst);
                if (st.stage !== 'doctor') worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'focused', pose: 'study', pos: [0, 0, -4.4], rotY: Math.PI }));
                [-3.4, -1.7, 1.7, 3.4].forEach((fx, i) => { const fr = FAMILY.friends[i]; worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, emotion: i === 2 ? 'bored' : 'happy', pose: 'study', pos: [fx, 0, -4.4], rotY: Math.PI })); });
            } else {
                camTargetPos.set(0, 5.8, 17.5); camTargetLook.set(0, 3.2, -2.0);
                const plaza = new THREE.Mesh(new THREE.PlaneGeometry(55, 42), new THREE.MeshStandardMaterial({ map: texPlaster('#e7e5e4', 8, 6), bumpMap: texPlasterBump(8, 6), bumpScale: 0.04 })); plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true; worldGroup.add(plaza);
                const stairs = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 2.2), new THREE.MeshStandardMaterial({ color: '#d6d3d1', bumpMap: texPlasterBump(4, 1), bumpScale: 0.03 })); stairs.position.set(-1.5, 0.3, -1.8); worldGroup.add(stairs);
                const base = new THREE.Mesh(new THREE.BoxGeometry(13.5, 4.8, 6.2), new THREE.MeshStandardMaterial({ map: texPlaster('#fef3c7', 3, 2), bumpMap: texPlasterBump(3, 2), bumpScale: 0.045 })); base.position.set(-1.5, 2.4, -5.6); base.castShadow = true; worldGroup.add(base);
                const ped = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.6, 4), new THREE.MeshStandardMaterial({ color: '#e7d5b8', bumpMap: texPlasterBump(2, 1), bumpScale: 0.03 })); ped.position.set(-1.5, 5.4, -2.6); ped.rotation.y = Math.PI / 4; ped.scale.set(1.4, 1, 0.3); worldGroup.add(ped);
                const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0f766e', roughness: 0.25, metalness: 0.35, clearcoat: 0.75, envMapIntensity: 1.35 })); dome.position.set(-1.5, 4.8, -5.6); dome.castShadow = true; worldGroup.add(dome);
                const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.4, 10), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.15, envMapIntensity: 1.5 })); finial.position.set(-1.5, 8.6, -5.6); worldGroup.add(finial);
                for (let c = -5.5; c <= 2.5; c += 1.6) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 16), new THREE.MeshPhysicalMaterial({ color: '#f5f5f4', roughness: 0.24, clearcoat: 0.6 })); col.position.set(c, 2.2, -2.3); col.castShadow = true; worldGroup.add(col); }
                const shop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.2, 4.0), new THREE.MeshStandardMaterial({ map: texBrick('#92400e', '#d6c7b2', 2, 2), bumpMap: texBrickBump(2, 2), bumpScale: 0.08 })); shop.position.set(8.4, 1.6, -4.0); worldGroup.add(shop);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('مكتبة المحاضرات', '#fef3c7', '#78350f') })); sgn.position.set(8.4, 2.7, -1.95); worldGroup.add(sgn);
                worldGroup.add(create3DPalm(-9.2, 0, -4.0, 1.25, season));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: 'walk', pos: [-2.0, 0, 3.0], walkPath: { x0: -2.0, range: 2.0, speed: 0.6 } }));
                FAMILY.friends.forEach((fr, i) => worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, emotion: 'joy', pos: [1.0 + i * 1.8, 0, 2.8] })));
            }
        } else if (sc === 'worship') {
            camTargetPos.set(0, 3.4, 8.2); camTargetLook.set(0, 1.5, -1.0);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: texWoodFloor(), bumpMap: texWoodBump(), bumpScale: 0.03 })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), new THREE.MeshStandardMaterial({ color: '#134e4a', bumpMap: texPlasterBump(3, 2), bumpScale: 0.03 })); wall.position.set(0, 3.5, -4.5); worldGroup.add(wall);
            const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 4.2), new THREE.MeshStandardMaterial({ map: texMosqueCarpet(), bumpMap: texFabricBump(), bumpScale: 0.02 })); rug.position.set(0, 0.03, 0.2); worldGroup.add(rug);
            const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.65, 8), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#fde047', emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.2 })); lantern.position.set(-2.6, 3.2, -1.8); worldGroup.add(lantern);
            const lLight = new THREE.PointLight('#fde047', 1.8, 12); lLight.position.set(-2.6, 3.0, -1.5); worldGroup.add(lLight);
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, emotion: 'happy', pose: actType === 'worship' ? getPrayerPose(activeActivity.timer) : 'sit', pos: [0, 0.05, 0.4], rotY: Math.PI, scale: 1.15 }));
        } else if (sc === 'outing') {
            const id = st.activeOutingId || 1, place = AYYAT_OUTINGS.find(o => o.id === id) || AYYAT_OUTINGS[0];
            camTargetPos.set(0, 4.8, 13.5); camTargetLook.set(0, 1.8, -1.0);
            if (id === 1 || id === 2) {
                const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshPhysicalMaterial({ color: '#024d7a', roughness: 0.08, metalness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.05, bumpMap: texWaterBump(), bumpScale: 0.14, reflectivity: 1.0, envMapIntensity: 1.45 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.1, -9); worldGroup.add(water);
                const walk = new THREE.Mesh(new THREE.BoxGeometry(60, 0.4, 9), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 10, 2), bumpMap: texPlasterBump(10, 2), bumpScale: 0.04 })); walk.position.set(0, 0.1, 4.5); walk.receiveShadow = true; worldGroup.add(walk);
                const boat = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1.0), new THREE.MeshStandardMaterial({ color: '#78350f', bumpMap: texWoodBump(), bumpScale: 0.03 })); const sail = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 3), new THREE.MeshStandardMaterial({ color: '#fffbeb', side: THREE.DoubleSide })); sail.position.y = 1.9; boat.add(hull, sail); boat.position.set(-8, 0.2, -7); worldGroup.add(boat);
                animatedObjects.push({ obj: boat, update: (t) => { boat.position.x = ((t * 1.5) % 28) - 14; } });
                worldGroup.add(create3DStreetLamp(-4.5, 0.6, isNight), create3DStreetLamp(4.5, 0.6, isNight));
                if (id === 2) { const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.85, 14), new THREE.MeshStandardMaterial({ color: '#92400e', bumpMap: texWoodBump(), bumpScale: 0.025 })); tbl.position.set(0, 0.7, 2.8); worldGroup.add(tbl); }
            } else if (id === 4) {
                const sq = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 8, 6), bumpMap: texPlasterBump(8, 6), bumpScale: 0.04 })); sq.rotation.x = -Math.PI / 2; sq.receiveShadow = true; worldGroup.add(sq);
                const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.5, 24), new THREE.MeshPhysicalMaterial({ color: '#025c8f', roughness: 0.06, clearcoat: 1.0, bumpMap: texWaterBump(), bumpScale: 0.1, envMapIntensity: 1.4 })); basin.position.set(0, 0.25, -4); worldGroup.add(basin);
                const ob = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 0.9), new THREE.MeshStandardMaterial({ map: texPlaster('#fef3c7', 1, 3), bumpMap: texPlasterBump(1, 3), bumpScale: 0.04 })); ob.position.set(0, 2.4, -4); worldGroup.add(ob);
            } else if (id === 5) {
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#15803d', bumpMap: texGrassBump(), bumpScale: 0.08 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.2; worldGroup.add(fl);
                const deck = new THREE.Mesh(new THREE.BoxGeometry(50, 0.5, 7), new THREE.MeshStandardMaterial({ map: texRoad(), bumpMap: texRoadBump(), bumpScale: 0.05 })); deck.position.set(0, 0, 2.5); worldGroup.add(deck);
            } else if (id === 6 || id === 7 || id === 15) {
                const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), new THREE.MeshStandardMaterial({ color: '#22c55e', bumpMap: texGrassBump(), bumpScale: 0.08 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; worldGroup.add(gr);
                worldGroup.add(create3DPalm(-6, 0, -4, 1.25, season), create3DPalm(6, 0, -4, 1.3, season), create3DPalm(-2, 0, -7, 1.15, season));
            } else {
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 8, 6), bumpMap: texPlasterBump(8, 6), bumpScale: 0.04 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
                const bld = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 5), new THREE.MeshStandardMaterial({ map: texPlaster('#fef3c7', 3, 2), bumpMap: texPlasterBump(3, 2), bumpScale: 0.045 })); bld.position.set(0, 2.3, -4.5); bld.castShadow = true; worldGroup.add(bld);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.0), new THREE.MeshBasicMaterial({ map: makeSignTexture(place.name, '#9a3412', '#fef08a') })); sgn.position.set(0, 3.6, -1.95); worldGroup.add(sgn);
            }
            const cp = (id === 2 || id === 8 || id === 14) ? 'sit' : 'walk';
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'joy', pose: cp, quote: place.quote, pos: [-1.1, 0.25, 2.8], scale: 1.08 }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'love', pose: id === 2 ? 'reconcile' : cp, quote: 'أحلى خروجة في الدنيا طول ما إنتِ جنبي يا حبيبه!', pos: [1.1, 0.25, 2.8], scale: 1.08 }));
        } else if (sc === 'market') {
            // NEW DISTRICT 1: سوق العياط الكبير (Bustling Egyptian Market)
            camTargetPos.set(0, 5.4, 15.8); camTargetLook.set(0, 1.8, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(56, 42), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 10, 6), bumpMap: texPlasterBump(10, 6), bumpScale: 0.04, roughness: 0.88 }));
            fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
            const stallData = [
                { x: -7.5, title: 'خضار وفواكه طازة', bg: '#15803d', fg: '#fef08a', awn: '#dc2626', crateCol: '#ea580c' },
                { x: -2.5, title: 'عطارة وتوابل مصرية', bg: '#78350f', fg: '#fde047', awn: '#f59e0b', crateCol: '#b45309' },
                { x:  2.5, title: 'فرن العيش البلدي',   bg: '#9a3412', fg: '#fffbeb', awn: '#b91c1c', crateCol: '#d97706' },
                { x:  7.5, title: 'أقمشة وطرح محتشمة',  bg: '#581c87', fg: '#f3e8ff', awn: '#9333ea', crateCol: '#be185d' }
            ];
            stallData.forEach(s => {
                const stGrp = new THREE.Group(); stGrp.position.set(s.x, 0, -4.0);
                const wall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.2, 3.0), new THREE.MeshStandardMaterial({ map: texPlaster('#fef3c7', 2, 1), bumpMap: texPlasterBump(2, 1), bumpScale: 0.04 })); wall.position.y = 1.6; wall.castShadow = true; stGrp.add(wall);
                const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.9), new THREE.MeshBasicMaterial({ map: makeSignTexture(s.title, s.bg, s.fg) })); sign.position.set(0, 2.75, 1.54); stGrp.add(sign);
                for (let a = 0; a < 5; a++) {
                    const stp = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 1.3), new THREE.MeshStandardMaterial({ color: a % 2 === 0 ? s.awn : '#ffffff' }));
                    stp.position.set(-1.52 + a * 0.76, 2.05, 2.05); stp.rotation.x = 0.28; stGrp.add(stp);
                }
                const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 1.0), new THREE.MeshStandardMaterial({ color: '#78350f', bumpMap: texWoodBump(), bumpScale: 0.03 })); tbl.position.set(0, 0.35, 2.0); stGrp.add(tbl);
                const goods = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.7), new THREE.MeshStandardMaterial({ color: s.crateCol, roughness: 0.65 })); goods.position.set(0, 0.85, 2.0); stGrp.add(goods);
                worldGroup.add(stGrp);
            });
            worldGroup.add(create3DStreetLamp(-5.2, 2.8, isNight), create3DStreetLamp(5.2, 2.8, isNight));
            worldGroup.add(create3DHuman({ name: 'الحاج محمود (العطار)', isGalabeya: true, shirtColor: '#78350f', beard: true, emotion: 'happy', quote: 'أهلاً بأهل العياط! التوابل واليانسون والكمون طازة النهاردة.', pos: [-2.5, 0, -1.2] }));
            worldGroup.add(create3DHuman({ name: 'الأسطى رضا (الخباز)', shirtColor: '#f8fafc', emotion: 'joy', quote: 'العيش البلدي سخن طالع من الفرن حالاً يا ست الكل!', pos: [2.5, 0, -1.2] }));
            worldGroup.add(create3DHuman({ name: 'أم محمد (تسوّق)', hijabColor: '#065f46', isDress: true, shirtColor: '#10b981', emotion: 'happy', pose: 'walk', quote: 'السوق النهاردة عامر بالخير والأسعار حلوة أوي!', pos: [-5.0, 0, 2.4], walkPath: { x0: -4.5, range: 2.5, speed: 0.42 } }));
            worldGroup.add(create3DHuman({ name: st.activeHero === 'yusuf' ? FAMILY.husband : (st.activeHero === 'magdy' ? 'مستر ' + FAMILY.father : FAMILY.heroineShort), isHeroine: !st.activeHero || st.activeHero === 'habiba', whiteCoat: (!st.activeHero || st.activeHero === 'habiba') && hasAcademicCoat(), shirtColor: st.activeHero === 'yusuf' ? '#4338ca' : '#d97706', glasses: st.activeHero === 'yusuf', beard: st.activeHero === 'magdy', isGalabeya: st.activeHero === 'magdy', emotion: 'joy', pose: 'walk', quote: 'سوق العياط الكبير فيه كل حاجة طازة للبيت والمزرعة!', pos: [0.5, 0, 2.8], walkPath: { x0: 0.5, range: 2.2, speed: 0.5 }, scale: 1.06 }));
        } else if (sc === 'station') {
            // NEW DISTRICT 2: محطة قطار العياط (Classic Egyptian Railway Station + Moving Train!)
            camTargetPos.set(0, 5.2, 16.5); camTargetLook.set(0, 2.0, -1.5);
            const platform = new THREE.Mesh(new THREE.BoxGeometry(60, 0.7, 9.0), new THREE.MeshStandardMaterial({ map: texPlaster('#d6d3d1', 12, 2), bumpMap: texPlasterBump(12, 2), bumpScale: 0.045 }));
            platform.position.set(0, 0.35, 3.0); platform.receiveShadow = true; worldGroup.add(platform);
            const trackBed = new THREE.Mesh(new THREE.PlaneGeometry(70, 12), new THREE.MeshStandardMaterial({ color: '#44403c', bumpMap: texRoadBump(), bumpScale: 0.08, roughness: 0.95 }));
            trackBed.rotation.x = -Math.PI / 2; trackBed.position.set(0, 0.01, -4.5); worldGroup.add(trackBed);
            // Steel Rails
            const railMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });
            [-3.2, -5.2].forEach(rz => { const rail = new THREE.Mesh(new THREE.BoxGeometry(70, 0.14, 0.14), railMat); rail.position.set(0, 0.1, rz); worldGroup.add(rail); });
            // Classic Red-Brick Station Building + Sign
            const stBld = new THREE.Mesh(new THREE.BoxGeometry(14, 4.4, 4.2), new THREE.MeshStandardMaterial({ map: texBrick('#991b1b', '#e7d5b8', 5, 2), bumpMap: texBrickBump(5, 2), bumpScale: 0.08 }));
            stBld.position.set(0, 2.2, -9.2); stBld.castShadow = true; worldGroup.add(stBld);
            const stSign = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('محطة قطار العياط', '#fef3c7', '#7f1d1d', 'الجيزة — القاهرة — الصعيد') }));
            stSign.position.set(0, 3.4, -7.05); worldGroup.add(stSign);
            // Moving Egyptian Express Train!
            const train = new THREE.Group();
            const tBodyMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.26, clearcoat: 0.9 });
            const tStripeMat = new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', roughness: 0.28, clearcoat: 0.9 });
            const tWinMat = new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', roughness: 0.06, metalness: 0.3, clearcoat: 1.0 });
            for (let c = 0; c < 3; c++) {
                const car = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 2.2), tBodyMat); car.position.set(c * 7.3 - 7.3, 1.75, -4.2); car.castShadow = true; train.add(car);
                const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.45, 2.24), tStripeMat); stripe.position.set(c * 7.3 - 7.3, 1.35, -4.2); train.add(stripe);
                const win = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.72, 2.26), tWinMat); win.position.set(c * 7.3 - 7.3, 2.15, -4.2); train.add(win);
            }
            worldGroup.add(train);
            animatedObjects.push({ obj: train, update: (t) => { train.position.x = ((t * 5.8) % 64) - 32; } });
            worldGroup.add(create3DStreetLamp(-6.0, 0.2, isNight), create3DStreetLamp(6.0, 0.2, isNight));
            worldGroup.add(create3DHuman({ name: 'ناظر المحطة (أ. فريد)', shirtColor: '#1e293b', beard: true, emotion: 'focused', quote: 'القطار المتجه إلى الجيزة والقاهرة واصل خلال دقايق يا أهلاً بيكم!', pos: [-4.0, 0.7, 1.6] }));
            worldGroup.add(create3DHuman({ name: 'مسافر (عم حمدي)', isGalabeya: true, shirtColor: '#0f766e', emotion: 'happy', pose: 'walk', quote: 'بالسلامة للي مسافرين الجامعة والشغل!', pos: [4.8, 0.7, 2.8], walkPath: { x0: 4.8, range: 2.0, speed: 0.4 } }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'happy', quote: 'القطار سريع ومريح جداً في السفر للقاهرة!', pos: [0.2, 0.7, 2.5], scale: 1.06 }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'love', quote: 'تحبي نسافر بالقطار للجيزة النهاردة ولا نتمشى في العياط؟', pos: [1.9, 0.7, 2.5], scale: 1.06 }));
        } else if (sc === 'club') {
            // NEW DISTRICT 3: نادي وعيادة العياط (Community Sports Club + Medical Clinic)
            camTargetPos.set(0, 6.2, 16.5); camTargetLook.set(0, 1.8, -1.5);
            const turf = new THREE.Mesh(new THREE.PlaneGeometry(60, 44), new THREE.MeshStandardMaterial({ color: '#16a34a', bumpMap: texGrassBump(), bumpScale: 0.08, roughness: 0.9 }));
            turf.rotation.x = -Math.PI / 2; turf.receiveShadow = true; worldGroup.add(turf);
            // Chalk Pitch Lines & Goalposts
            const lineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
            const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 12), lineMat); midLine.rotation.x = -Math.PI / 2; midLine.position.set(1.5, 0.02, 1.0); worldGroup.add(midLine);
            const goalFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 4.2), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.4 })); goalFrame.position.set(10.5, 1.2, 1.0); worldGroup.add(goalFrame);
            // Moving Football!
            const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }));
            ball.position.set(2.0, 0.28, 2.2); ball.castShadow = true; worldGroup.add(ball);
            animatedObjects.push({ obj: ball, update: (t) => { ball.position.x = 2.0 + Math.sin(t * 2.2) * 3.4; ball.position.y = 0.28 + Math.abs(Math.sin(t * 4.4)) * 0.45; } });
            // Community Clinic Building (Left)
            const clinic = new THREE.Group(); clinic.position.set(-8.2, 0, -4.0);
            const cWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 4.6), new THREE.MeshStandardMaterial({ map: texPlaster('#f0fdf4', 2, 2), bumpMap: texPlasterBump(2, 2), bumpScale: 0.04 })); cWall.position.y = 2.1; cWall.castShadow = true; clinic.add(cWall);
            const cSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.3), new THREE.MeshBasicMaterial({ map: makeSignTexture('عيادة العياط الصحية', '#065f46', '#fef08a', 'فحص وضغط واطمئنان') })); cSign.position.set(0, 3.3, 2.34); clinic.add(cSign);
            worldGroup.add(clinic);
            worldGroup.add(create3DPalm(-12, 0, -6.5, 1.2, season), create3DPalm(10, 0, -6.5, 1.25, season));
            worldGroup.add(create3DHuman({ name: 'د. هاني (العيادة)', shirtColor: '#f8fafc', whiteCoat: true, glasses: true, emotion: 'happy', quote: 'أهلاً بيكم! ضغط بابا مجدي ما شاء الله ممتاز النهاردة مع المتابعة.', pos: [-7.2, 0, -0.4] }));
            worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', emotion: 'joy', pose: 'walk', quote: 'هيا يا مصطفى شوط الكورة ناحية الجون!', pos: [0.5, 0, 2.0], scale: 0.8, walkPath: { x0: 1.5, range: 2.5, speed: 0.9 } }));
            worldGroup.add(create3DHuman({ name: FAMILY.siblings, shirtColor: '#f59e0b', emotion: 'joy', pose: 'walk', quote: 'يا سلام أحلى ماتش كورة في نادي العياط!', pos: [5.5, 0, 2.2], scale: 0.82, walkPath: { x0: 4.5, range: 2.2, speed: 0.8 } }));
            worldGroup.add(create3DHuman({ name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', emotion: 'joy', pose: 'paint', quote: 'برسم الملعب والشجر والسما في نادي العياط!', pos: [-3.2, 0, 3.2], scale: 0.78 }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', quote: 'ساعة رياضة وفحص صحي في العيادة بتجدد طاقة العيلة كلها!', pos: [-5.2, 0, 2.8], scale: 1.04 }));
        }
    }

    function updateLighting(mins, weatherIdx, t = 0) {
        if (!scene || !sunLight) return;
        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        const isNight = mins < 330 || mins >= 1140, isSunset = (mins >= 1050 && mins < 1155) || (mins >= 320 && mins < 430);
        const sunP = Math.max(0, Math.min(1, (mins - 330) / 810));
        let topHex = season === 'winter' ? '#475569' : (season === 'autumn' ? '#0369a1' : '#0284c7');
        let midHex = season === 'winter' ? '#94a3b8' : (season === 'autumn' ? '#fdba74' : '#7dd3fc');
        let horHex = season === 'winter' ? '#cbd5e1' : (season === 'autumn' ? '#fed7aa' : '#fef3c7');
        let fogHex = season === 'winter' ? '#cbd5e1' : '#bae6fd';
        let sunCol = '#fffbeb', sunInt = season === 'summer' ? 1.48 : 1.25, ambInt = 0.50, rimCol = '#bae6fd', rimInt = 0.48;
        let sunStrength = 1.0, cloudCol = '#ffffff';

        if (isNight) {
            topHex = '#020617'; midHex = '#0f172a'; horHex = '#1e293b'; fogHex = '#0f172a';
            sunCol = '#93c5fd'; sunInt = 0.36; ambInt = 0.28; rimCol = '#38bdf8'; rimInt = 0.25; sunStrength = 0.12; cloudCol = '#334155';
        } else if (isSunset) {
            topHex = '#1e3a8a'; midHex = '#ea580c'; horHex = '#fde047'; fogHex = '#fdba74';
            sunCol = '#fed7aa'; sunInt = 1.15; ambInt = 0.44; rimCol = '#fb923c'; rimInt = 0.55; sunStrength = 1.35; cloudCol = '#fed7aa';
        }
        let skyHex = midHex;
        if (state.activeScene === 'worship' || state.activeScene === 'mosque') { skyHex = '#064e3b'; fogHex = '#065f46'; sunInt = 1.0; ambInt = 0.72; }
        else if (state.activeScene === 'mihrab') { skyHex = '#0f172a'; fogHex = '#1e293b'; sunInt = 1.05; ambInt = 0.78; }
        else if (state.activeScene === 'school' || (state.activeScene === 'uni' && state.uniSubView === 'hall')) { skyHex = '#e2e8f0'; fogHex = '#e2e8f0'; sunInt = 1.08; ambInt = 0.78; }

        scene.background = new THREE.Color(skyHex);
        scene.fog = new THREE.FogExp2(fogHex, 0.0082);
        sunLight.color.set(sunCol); sunLight.intensity = sunInt; ambLight.intensity = ambInt;
        const sx = Math.cos(sunP * Math.PI) * 18, sy = Math.max(4, Math.sin(sunP * Math.PI) * 20), sz = 10;
        sunLight.position.set(sx, sy, sz);
        if (rimLight) { rimLight.color.set(rimCol); rimLight.intensity = rimInt; rimLight.position.set(-sx * 0.7, Math.max(6, sy * 0.6), -14); }

        const isOutdoor = !['house', 'school', 'worship', 'mosque', 'mihrab'].includes(state.activeScene) && !(state.activeScene === 'uni' && state.uniSubView === 'hall');
        if (skyDome && skyUniforms) {
            skyDome.visible = isOutdoor;
            if (isOutdoor) {
                skyUniforms.uTopColor.value.set(topHex);
                skyUniforms.uMidColor.value.set(midHex);
                skyUniforms.uHorizonColor.value.set(horHex);
                skyUniforms.uGroundColor.value.set(fogHex);
                skyUniforms.uSunDir.value.set(sx, sy, -Math.abs(sz) - 18).normalize();
                skyUniforms.uSunColor.value.set(sunCol);
                skyUniforms.uSunStrength.value = sunStrength;
            }
        }
        if (cloudsGroup) {
            cloudsGroup.visible = isOutdoor;
            if (isOutdoor) {
                cloudsGroup.children.forEach((cl, i) => {
                    cl.visible = qualityMode === 'high' || i < 6;
                    cl.position.x += cl.userData.speed * 0.025;
                    if (cl.position.x > 58) cl.position.x = -58;
                    if (cl.children[0] && cl.children[0].material) cl.children[0].material.color.set(cloudCol);
                });
            }
        }
        if (starsMesh) starsMesh.visible = isNight && isOutdoor;
        if (rainMesh) { rainMesh.visible = weatherIdx === 3 && isOutdoor; if (rainMesh.visible) { rainMesh.position.y -= 0.42; if (rainMesh.position.y < -6) rainMesh.position.y = 6; } }
        if (autumnLeavesMesh) { autumnLeavesMesh.visible = season === 'autumn' && isOutdoor; if (autumnLeavesMesh.visible) { autumnLeavesMesh.position.y -= 0.04; if (autumnLeavesMesh.position.y < -5) autumnLeavesMesh.position.y = 6; } }
    }

    function applyQualitySettings() {
        if (!renderer || !sunLight) return;
        const balanced = qualityMode === 'balanced';
        const maxDpr = balanced ? 1.35 : Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        const shadowSize = balanced ? 1024 : 2048;
        if (sunLight.shadow.mapSize.width !== shadowSize) {
            sunLight.shadow.mapSize.width = shadowSize;
            sunLight.shadow.mapSize.height = shadowSize;
            if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
        }
    }

    function setQualityMode(mode) {
        qualityMode = mode === 'high' ? 'high' : 'balanced';
        applyQualitySettings();
        return qualityMode;
    }
    function getQualityMode() { return qualityMode; }

    function init(canvasEl) {
        if (typeof THREE === 'undefined' || !canvasEl) return false;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: !isPhoneScreen, powerPreference: 'default' });
            renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
            renderer.outputEncoding = THREE.sRGBEncoding;

            scene = new THREE.Scene();
            const iblTex = buildIBL(renderer);
            if (iblTex) scene.environment = iblTex;

            camera = new THREE.PerspectiveCamera(45, 2, 0.1, 180);
            camera.position.set(0, 6, 16);

            hemiLight = new THREE.HemisphereLight('#e0f2fe', '#78350f', 0.52); scene.add(hemiLight);
            ambLight = new THREE.AmbientLight('#ffffff', 0.45); scene.add(ambLight);
            sunLight = new THREE.DirectionalLight('#fffbeb', 1.38);
            sunLight.position.set(10, 18, 10); sunLight.castShadow = true;
            sunLight.shadow.bias = -0.0004; sunLight.shadow.normalBias = 0.025;
            sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 65;
            const d = 22; sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d; sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
            scene.add(sunLight);
            applyQualitySettings();
            rimLight = new THREE.DirectionalLight('#bae6fd', 0.48);
            rimLight.position.set(-12, 10, -14); scene.add(rimLight);

            createAtmosphericSky();
            worldGroup = new THREE.Group(); scene.add(worldGroup);

            const starGeo = new THREE.BufferGeometry(), starPos = [];
            for (let i = 0; i < 200; i++) starPos.push((Math.random() - 0.5) * 100, 12 + Math.random() * 28, -22 - Math.random() * 32);
            starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
            starsMesh = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fef9c3', size: 0.36 })); scene.add(starsMesh);

            const rainGeo = new THREE.BufferGeometry(), rainPos = [];
            for (let i = 0; i < 280; i++) rainPos.push((Math.random() - 0.5) * 34, Math.random() * 18, (Math.random() - 0.5) * 26);
            rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rainPos, 3));
            rainMesh = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#e0f2fe', size: 0.18, transparent: true, opacity: 0.78 })); scene.add(rainMesh);

            const leafGeo = new THREE.BufferGeometry(), leafPos = [];
            for (let i = 0; i < 100; i++) leafPos.push((Math.random() - 0.5) * 30, Math.random() * 14, (Math.random() - 0.5) * 22);
            leafGeo.setAttribute('position', new THREE.Float32BufferAttribute(leafPos, 3));
            autumnLeavesMesh = new THREE.Points(leafGeo, new THREE.PointsMaterial({ color: '#ea580c', size: 0.25 })); scene.add(autumnLeavesMesh);

            raycaster = new THREE.Raycaster();
            canvasEl.addEventListener('pointerdown', (e) => { isDragging = true; dragMoved = false; dragStartX = e.clientX; dragStartY = e.clientY; });
            window.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                const dx = e.clientX - dragStartX, dy = e.clientY - dragStartY;
                if (Math.hypot(dx, dy) > 5) dragMoved = true;
                orbitYaw = Math.max(-0.55, Math.min(0.55, orbitYaw - dx * 0.004));
                orbitPitch = Math.max(-0.22, Math.min(0.28, orbitPitch + dy * 0.003));
                dragStartX = e.clientX; dragStartY = e.clientY;
            });
            window.addEventListener('pointerup', () => { isDragging = false; });

            canvasEl.addEventListener('click', (e) => {
                if (dragMoved || !raycaster || !camera) return;
                if (typeof AudioEngine !== 'undefined') AudioEngine.init();
                const rect = canvasEl.getBoundingClientRect();
                const mouse = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
                raycaster.setFromCamera(mouse, camera);
                const hits = raycaster.intersectObjects(clickableObjects, true);
                if (hits.length > 0) {
                    let obj = hits[0].object;
                    while (obj && !obj.userData.clickAction && obj.parent) obj = obj.parent;
                    if (!obj) return;
                    const act = obj.userData.clickAction;
                    if (act === 'zoomChar') {
                        zoomChar = { root: obj, name: obj.userData.name, emotion: obj.userData.emotion, quote: obj.userData.quote };
                        const emoText = EMOTION_LABELS_AR[zoomChar.emotion] || 'مبسوطة';
                        const zb = document.getElementById('zoom-banner'), zt = document.getElementById('zoom-banner-text');
                        if (zb && zt) { zt.textContent = `🔍 ${zoomChar.name} (${emoText})`; zb.classList.remove('hidden'); }
                        if (zoomChar.quote && typeof showToast === 'function') showToast(`${zoomChar.name}: "${zoomChar.quote}"`);
                        if (typeof AudioEngine !== 'undefined') AudioEngine.click();
                    } else if (act === 'plot' && typeof interactPlot === 'function') interactPlot(obj.userData.plotIdx);
                    else if (act === 'shooStray' && typeof shooStrayAnimal === 'function') shooStrayAnimal();
                    else if (act === 'openKitchen' && typeof openKitchenModal === 'function') openKitchenModal();
                    else if (act === 'goMihrab' && typeof switchScene === 'function') switchScene('mihrab');
                }
            });
            resize(canvasEl);
            return true;
        } catch (err) { return false; }
    }

    function resize(canvasEl) {
        if (!renderer || !camera || !canvasEl) return;
        const r = canvasEl.parentElement.getBoundingClientRect();
        const w = Math.max(320, r.width), h = Math.max(280, r.height);
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }

    function render(st, actObj, frameNum) {
        if (!renderer || !scene || !camera) return;
        const actType = actObj.timer > 0 ? actObj.type : null;
        const prayPhase = (actType === 'praying_cong' || actType === 'worship' || actType === 'mosque_pray') ? Math.floor(actObj.timer / 45) % 3 : 0;
        const seasonId = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        const isNight = st.timeMinutes < 330 || st.timeMinutes >= 1140;
        const buildKey = [
            st.activeScene, st.uniSubView, st.activeOutingId, st.activeHero || 'habiba', st.outfitId, st.stage, seasonId, isNight ? 'N' : 'D',
            actType, prayPhase, st.fatherMode, st.mathLessonIdx, st.mosqueImam, st.currentSurahIdx,
            st.coupleQuarrel ? '1' : '0', st.fatherBackAche ? '1' : '0', st.kidsDroppedAtSchoolToday ? '1' : '0',
            st.house.floor2, st.house.floor3, st.house.fence, st.house.aiOffice,
            st.animals.cows, st.animals.sheep, st.animals.ducks, st.animals.pigeons, st.animals.chickens,
            st.strayAnimal ? st.strayAnimal.type + st.strayAnimal.fleeing : '0',
            st.visitors.sister, st.visitors.brother, st.visitors.relative ? st.visitors.relative.name : '0',
            st.plots.map(p => (p.crop || 'x') + (p.ready ? '1' : '0')).join('')
        ].join('|');

        if (buildKey !== currentBuiltKey) { currentBuiltKey = buildKey; buildScene(st, actType); }

        const t = frameNum * 0.016;
        updateLighting(st.timeMinutes, st.weatherIdx, t);
        if (waterBumpTex) { waterBumpTex.offset.x = (t * 0.08) % 1; waterBumpTex.offset.y = (t * 0.04) % 1; }
        animate3DHumans(t);
        animatedPalms.forEach(p => { p.crown.rotation.z = Math.sin(t * 1.6 + p.seed) * 0.07; });
        animatedObjects.forEach(a => a.update(t));

        if (zoomChar && zoomChar.root) {
            const p = zoomChar.root.position;
            camera.position.lerp(new THREE.Vector3(p.x, p.y + 1.95, p.z + 2.85), 0.12);
            camCurrentLook.lerp(new THREE.Vector3(p.x, p.y + 1.75, p.z), 0.12);
            camera.lookAt(camCurrentLook);
        } else {
            const radius = camTargetPos.z;
            const targetX = camTargetPos.x + Math.sin(orbitYaw + Math.sin(t * 0.25) * 0.03) * radius;
            const targetZ = Math.cos(orbitYaw + Math.sin(t * 0.25) * 0.03) * radius;
            const targetY = Math.max(1.5, camTargetPos.y + orbitPitch * 8);
            camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.08);
            camCurrentLook.lerp(camTargetLook, 0.08);
            camera.lookAt(camCurrentLook);
        }
        renderer.render(scene, camera);
    }

    return { init, resize, render, resetZoom, setQualityMode, getQualityMode };
})();
