/* =========================================================================
   بيت العيلة ومزرعة العياط — محرك الجرافيك 3D HD (Three.js WebGL)
   True 3D High-Definition Engine with PBR Lighting, Shadows & Natural Faces
   ========================================================================= */

'use strict';

const Engine3D = (function () {
    let renderer = null;
    let scene = null;
    let camera = null;
    let worldGroup = null;
    let sunLight = null;
    let hemiLight = null;
    let ambLight = null;
    let starsMesh = null;
    let rainMesh = null;
    let skyMesh = null;

    let currentBuiltKey = '';
    let animatedHumans = [];
    let animatedPalms = [];
    let animatedObjects = [];
    let clickableObjects = [];
    let raycaster = null;

    // Smooth interactive orbit camera state
    let camTargetPos = new THREE.Vector3(0, 6, 15);
    let camTargetLook = new THREE.Vector3(0, 2, 0);
    let camCurrentLook = new THREE.Vector3(0, 2, 0);
    let orbitYaw = 0;
    let orbitPitch = 0;
    let isDragging = false;
    let dragStartX = 0, dragStartY = 0;
    let dragMoved = false;

    const texCache = {};

    /* --- CRISP ARABIC CANVAS TEXTURES (SIGNS, CHALKBOARDS, NATURAL FACES) --- */
    function makeSignTexture(text, bg, fg, subText = '') {
        const key = `sign_${text}_${bg}_${fg}_${subText}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas');
        c.width = 512; c.height = 160;
        const g = c.getContext('2d');
        g.fillStyle = bg; g.fillRect(0, 0, 512, 160);
        g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 496, 144);
        g.fillStyle = fg; g.font = 'bold 42px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(text, 256, subText ? 62 : 82);
        if (subText) {
            g.font = 'bold 26px Cairo, sans-serif';
            g.fillText(subText, 256, 118);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex;
        return tex;
    }

    function makeChalkboardTexture(lesson) {
        const key = `chalk_${lesson.title}_${lesson.eq1}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas');
        c.width = 768; c.height = 384;
        const g = c.getContext('2d');
        g.fillStyle = '#14532d'; g.fillRect(0, 0, 768, 384);
        g.strokeStyle = '#92400e'; g.lineWidth = 18; g.strokeRect(9, 9, 750, 366);
        g.fillStyle = '#fde047'; g.font = 'bold 34px Cairo, sans-serif'; g.textAlign = 'center';
        g.fillText(`درس اليوم (أ. مجدي شعبان): ${lesson.title}`, 420, 88);
        g.fillStyle = '#ffffff'; g.font = 'bold 36px Cairo, sans-serif';
        g.fillText(lesson.eq1, 420, 190);
        g.fillStyle = '#bbf7d0'; g.font = 'bold 28px Cairo, sans-serif';
        g.fillText(lesson.eq2, 420, 275);
        // Diagram on left
        g.strokeStyle = '#fde047'; g.lineWidth = 5;
        if (lesson.fig === 'triangle') {
            g.beginPath(); g.moveTo(65, 300); g.lineTo(135, 130); g.lineTo(205, 300); g.closePath(); g.stroke();
        } else if (lesson.fig === 'circle') {
            g.beginPath(); g.arc(135, 220, 68, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(135, 220); g.lineTo(203, 220); g.stroke();
        } else {
            g.beginPath(); g.moveTo(60, 295); g.quadraticCurveTo(135, 90, 210, 295); g.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex;
        return tex;
    }

    function makeNameSprite(name) {
        const key = `lbl_${name}`;
        let tex = texCache[key];
        if (!tex) {
            const c = document.createElement('canvas');
            c.width = 256; c.height = 64;
            const g = c.getContext('2d');
            g.fillStyle = 'rgba(20, 14, 10, 0.82)';
            g.beginPath(); g.roundRect(14, 10, 228, 44, 18); g.fill();
            g.strokeStyle = 'rgba(251, 191, 36, 0.75)'; g.lineWidth = 3; g.stroke();
            g.fillStyle = '#fffbeb'; g.font = 'bold 24px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(name, 128, 33);
            tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            texCache[key] = tex;
        }
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sp.scale.set(1.9, 0.48, 1);
        return sp;
    }

    /* --- PURE NATURAL FACE TEXTURE (ZERO MAKEUP FOR HABIBA!) --- */
    function makeNaturalFaceTexture(opts) {
        const key = `face_${opts.isHeroine ? 'h' : 'n'}_${opts.beard ? 'b' : '0'}_${opts.glasses ? 'g' : '0'}_${opts.scared ? 's' : '0'}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        const g = c.getContext('2d');

        // Clean, natural warm Egyptian skin tone (NO blush, NO lipstick, NO makeup!)
        const skin = g.createRadialGradient(128, 118, 15, 128, 128, 130);
        skin.addColorStop(0, '#f7d7bc');
        skin.addColorStop(1, '#e6b893');
        g.fillStyle = skin;
        g.fillRect(0, 0, 256, 256);

        // Soft natural eyebrows
        g.strokeStyle = '#3b2314';
        g.lineWidth = opts.isHeroine ? 4.5 : 6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(74, 102); g.quadraticCurveTo(96, 94, 114, 102);
        g.moveTo(142, 102); g.quadraticCurveTo(160, 94, 182, 102);
        g.stroke();

        // Bright, expressive natural eyes with white catchlights
        const drawEye = (ex) => {
            g.fillStyle = '#ffffff';
            g.beginPath(); g.ellipse(ex, 126, 15, 10.5, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#3b1f0b'; // Warm dark brown natural iris
            g.beginPath(); g.arc(ex, 126, 8.2, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#111827';
            g.beginPath(); g.arc(ex, 126, 4.2, 0, Math.PI * 2); g.fill();
            // Natural light reflection (catchlight)
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(ex - 3, 122, 2.8, 0, Math.PI * 2); g.fill();
        };
        drawEye(95);
        drawEye(161);

        // Subtle natural nose shadow
        g.strokeStyle = 'rgba(140, 88, 56, 0.35)';
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(128, 128); g.lineTo(124, 150); g.lineTo(132, 152); g.stroke();

        // Natural gentle smile (clean skin-toned natural lips, ZERO lipstick!)
        g.strokeStyle = '#9c5a44';
        g.lineWidth = 4.2;
        g.beginPath();
        if (opts.scared) {
            g.arc(128, 178, 11, 0, Math.PI * 2);
        } else {
            g.arc(128, 166, 18, 0.18 * Math.PI, 0.82 * Math.PI);
        }
        g.stroke();

        // Optional glasses (Yusuf)
        if (opts.glasses) {
            g.strokeStyle = '#1e293b'; g.lineWidth = 4;
            g.strokeRect(72, 110, 46, 30); g.strokeRect(138, 110, 46, 30);
            g.beginPath(); g.moveTo(118, 124); g.lineTo(138, 124); g.stroke();
        }
        // Optional beard (Baba Magdy)
        if (opts.beard) {
            g.fillStyle = '#64748b';
            g.beginPath(); g.arc(128, 178, 44, 0.05 * Math.PI, 0.95 * Math.PI); g.fill();
            g.fillStyle = '#9c5a44';
            g.beginPath(); g.arc(128, 168, 13, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
        }

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex;
        return tex;
    }

    /* --- 3D ARTICULATED HUMAN BUILDER (MODEST 15 OUTFITS + WHITE COAT) --- */
    function create3DHuman(opts = {}) {
        const root = new THREE.Group();
        const body = new THREE.Group();
        root.add(body);

        let hijabCol = opts.hijabColor || null;
        let undercapCol = opts.undercap || '#475569';
        let topCol = opts.shirtColor || '#2563eb';
        let botCol = opts.pantsColor || '#334155';
        let isKhimar = !!opts.khimar, isWidePants = false, isDress = !!opts.isDress;

        if (opts.isHeroine && typeof getOutfit === 'function') {
            const o = getOutfit();
            hijabCol = o.hijab; undercapCol = o.undercap || '#78350f';
            topCol = o.top; botCol = o.bottom;
            isKhimar = o.cat === 'khimar'; isWidePants = o.cat === 'pants'; isDress = o.cat === 'dress' || o.cat === 'khimar';
        }

        const matTop = new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.65 });
        const matBot = new THREE.MeshStandardMaterial({ color: botCol, roughness: 0.72 });
        const matSkin = new THREE.MeshStandardMaterial({ color: '#f3caa7', roughness: 0.55 });
        const matShoe = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });

        // Legs
        const legL = new THREE.Group(), legR = new THREE.Group();
        legL.position.set(-0.16, 0.85, 0); legR.position.set(0.16, 0.85, 0);
        const legRad = isWidePants ? 0.15 : 0.11;
        const legGeo = new THREE.CylinderGeometry(legRad * 0.85, legRad, 0.82, 12);
        const mLegL = new THREE.Mesh(legGeo, matBot); mLegL.position.y = -0.41; mLegL.castShadow = true;
        const mLegR = new THREE.Mesh(legGeo, matBot); mLegR.position.y = -0.41; mLegR.castShadow = true;
        legL.add(mLegL); legR.add(mLegR);
        // Shoes
        const shoeGeo = new THREE.BoxGeometry(0.18, 0.1, 0.3);
        const sL = new THREE.Mesh(shoeGeo, matShoe); sL.position.set(0, -0.82, 0.05);
        const sR = new THREE.Mesh(shoeGeo, matShoe); sR.position.set(0, -0.82, 0.05);
        legL.add(sL); legR.add(sR);
        body.add(legL, legR);

        // Upper Torso Group (allows smooth bowing for Ruku & Sujud!)
        const upper = new THREE.Group();
        upper.position.set(0, 0.88, 0);
        body.add(upper);

        if (isDress || opts.isGalabeya) {
            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.48, 1.48, 16), matTop);
            skirt.position.y = 0.05; skirt.castShadow = true; skirt.receiveShadow = true;
            upper.add(skirt);
        } else if (isWidePants) {
            const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.02, 16), matTop);
            tunic.position.y = 0.28; tunic.castShadow = true;
            upper.add(tunic);
        } else {
            const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.78, 14), matTop);
            torso.position.y = 0.42; torso.castShadow = true;
            upper.add(torso);
        }

        // Academic White Coat (TA / Doctor)
        if (opts.whiteCoat) {
            const coatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
            const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.37, 1.08, 16, 1, true, 0.35, Math.PI * 1.78), coatMat);
            coat.position.y = 0.32; coat.castShadow = true;
            upper.add(coat);
        }

        // Arms
        const armL = new THREE.Group(), armR = new THREE.Group();
        armL.position.set(-0.32, 0.74, 0); armR.position.set(0.32, 0.74, 0);
        const armMat = opts.whiteCoat ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }) : matTop;
        const armGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.66, 10);
        const mArmL = new THREE.Mesh(armGeo, armMat); mArmL.position.y = -0.32; mArmL.castShadow = true;
        const mArmR = new THREE.Mesh(armGeo, armMat); mArmR.position.y = -0.32; mArmR.castShadow = true;
        const handGeo = new THREE.SphereGeometry(0.08, 10, 10);
        const hL = new THREE.Mesh(handGeo, matSkin); hL.position.y = -0.66;
        const hR = new THREE.Mesh(handGeo, matSkin); hR.position.y = -0.66;
        armL.add(mArmL, hL); armR.add(mArmR, hR);
        upper.add(armL, armR);

        // Props held in hand
        if (opts.pose === 'coffee') {
            const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), new THREE.MeshStandardMaterial({ color: '#92400e', metalness: 0.4 }));
            tray.position.set(0, -0.65, 0.22);
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
            cup.position.set(0, -0.58, 0.22);
            armR.add(tray, cup);
        } else if (opts.pose === 'reconcile') {
            // 3D Red Rose Bouquet & Chocolate Box!
            const stem = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 10), new THREE.MeshStandardMaterial({ color: '#15803d' }));
            stem.rotation.x = Math.PI; stem.position.set(0, -0.52, 0.24);
            const roseMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.4 });
            const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), roseMat); r1.position.set(-0.07, -0.36, 0.24);
            const r2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), roseMat); r2.position.set(0.07, -0.34, 0.26);
            const r3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), roseMat); r3.position.set(0, -0.32, 0.18);
            armR.add(stem, r1, r2, r3);
            const choc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.22), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 }));
            choc.position.set(0, -0.62, 0.2);
            armL.add(choc);
        }

        // Head with Natural Face Texture (ZERO makeup!)
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 1.06, 0);
        upper.add(headGroup);

        const faceTex = makeNaturalFaceTexture(opts);
        const headMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 });
        const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 20), headMat);
        headMesh.rotation.y = -Math.PI / 2; // Align face forward (+Z)
        headMesh.castShadow = true;
        headGroup.add(headMesh);

        if (hijabCol) {
            const hMat = new THREE.MeshStandardMaterial({ color: hijabCol, roughness: 0.72 });
            // Modest 3D Hijab Hood framing the face cleanly
            const hood = new THREE.Mesh(new THREE.SphereGeometry(0.305, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.78), hMat);
            hood.position.set(0, 0.02, -0.04); hood.rotation.x = -0.22; hood.castShadow = true;
            headGroup.add(hood);
            // Neat undercap
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: undercapCol, roughness: 0.8 }));
            cap.position.set(0, 0.03, 0.01); cap.rotation.x = -0.35;
            headGroup.add(cap);
            // Flowing Shoulder Drape / Long French Khimar
            const drape = new THREE.Mesh(new THREE.ConeGeometry(isKhimar ? 0.52 : 0.36, isKhimar ? 1.05 : 0.48, 16), hMat);
            drape.position.set(0, isKhimar ? -0.48 : -0.28, -0.04); drape.castShadow = true;
            headGroup.add(drape);
        } else {
            const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor || '#1c1917', roughness: 0.85 });
            const hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
            hair.position.set(0, 0.04, -0.02); hair.castShadow = true;
            headGroup.add(hair);
        }

        // Crisp 3D Floating Nameplate
        if (opts.name) {
            const lbl = makeNameSprite(opts.name);
            lbl.position.set(0, 2.65, 0);
            root.add(lbl);
        }

        const sc = opts.scale || 1;
        root.scale.set(sc, sc, sc);
        if (opts.pos) root.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
        if (opts.rotY) root.rotation.y = opts.rotY;

        animatedHumans.push({ root, body, upper, legL, legR, armL, armR, headGroup, pose: opts.pose || 'idle', seed: opts.seed || 0, walkPath: opts.walkPath || null });
        return root;
    }

    function animate3DHumans(t) {
        animatedHumans.forEach(h => {
            const pose = h.pose;
            const s = t * 4.2 + h.seed;
            // Reset base transforms
            h.body.position.y = Math.sin(t * 2.2 + h.seed) * 0.02;
            h.upper.rotation.x = 0; h.body.rotation.x = 0;
            h.legL.rotation.x = 0; h.legR.rotation.x = 0;
            h.armL.rotation.x = 0; h.armR.rotation.x = 0;
            h.armL.rotation.z = 0.08; h.armR.rotation.z = -0.08;

            if (pose === 'walk') {
                h.legL.rotation.x = Math.sin(s) * 0.55;
                h.legR.rotation.x = -Math.sin(s) * 0.55;
                h.armL.rotation.x = -Math.sin(s) * 0.45;
                h.armR.rotation.x = Math.sin(s) * 0.45;
                h.body.position.y = Math.abs(Math.cos(s)) * 0.06;
                if (h.walkPath) {
                    const p = h.walkPath;
                    const x = p.x0 + Math.sin(t * p.speed + h.seed) * p.range;
                    h.root.position.x = x;
                    h.root.rotation.y = Math.cos(t * p.speed + h.seed) > 0 ? Math.PI / 2 : -Math.PI / 2;
                }
            } else if (pose === 'sit' || pose === 'study' || pose === 'laptop') {
                h.body.position.y = -0.35;
                h.legL.rotation.x = -Math.PI / 2.2; h.legR.rotation.x = -Math.PI / 2.2;
                h.armL.rotation.x = -0.75 + Math.sin(t * 9) * (pose === 'laptop' ? 0.08 : 0.02);
                h.armR.rotation.x = -0.75 + Math.cos(t * 9) * (pose === 'laptop' ? 0.08 : 0.04);
            } else if (pose === 'pray_qiyam') {
                h.armL.rotation.x = -0.85; h.armL.rotation.z = -0.45;
                h.armR.rotation.x = -0.85; h.armR.rotation.z = 0.45;
            } else if (pose === 'pray_ruku') {
                h.upper.rotation.x = 1.38;
                h.armL.rotation.x = -0.4; h.armR.rotation.x = -0.4;
            } else if (pose === 'pray_sujud') {
                h.body.position.y = -0.72;
                h.upper.rotation.x = 1.9;
                h.legL.rotation.x = 1.2; h.legR.rotation.x = 1.2;
            } else if (pose === 'scared') {
                h.armL.rotation.x = -2.4; h.armR.rotation.x = -2.4;
                h.body.position.x = Math.sin(t * 32) * 0.05;
            } else if (pose === 'cook' || pose === 'paint' || pose === 'teach') {
                h.armR.rotation.x = -1.2 + Math.sin(t * 5) * 0.25;
                h.armL.rotation.x = -0.5;
            } else if (pose === 'massage') {
                h.armL.rotation.x = -1.1 + Math.sin(t * 6) * 0.2;
                h.armR.rotation.x = -1.1 - Math.sin(t * 6) * 0.2;
            } else if (pose === 'coffee' || pose === 'reconcile') {
                h.armR.rotation.x = -0.85;
                h.armL.rotation.x = pose === 'reconcile' ? -0.75 : -0.1;
            } else if (pose === 'skincare') {
                h.armL.rotation.x = -1.9 + Math.sin(t * 5) * 0.15;
                h.armR.rotation.x = -1.9 - Math.sin(t * 5) * 0.15;
            } else if (pose === 'tidy') {
                h.armL.rotation.x = -0.8; h.armR.rotation.x = -0.8;
                h.upper.rotation.y = Math.sin(t * 4) * 0.35;
            }
        });
    }

    /* --- 3D PALM TREE & ANIMALS --- */
    function create3DPalm(x, y, z, scale = 1) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 3.8, 8), trunkMat);
        trunk.position.y = 1.9; trunk.castShadow = true;
        g.add(trunk);

        const crown = new THREE.Group();
        crown.position.y = 3.8;
        const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.7, side: THREE.DoubleSide });
        for (let i = 0; i < 7; i++) {
            const ang = (i / 7) * Math.PI * 2;
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 5), leafMat);
            frond.position.set(Math.cos(ang) * 0.95, -0.1, Math.sin(ang) * 0.95);
            frond.rotation.z = -Math.cos(ang) * 1.15;
            frond.rotation.x = Math.sin(ang) * 1.15;
            frond.castShadow = true;
            crown.add(frond);
        }
        g.add(crown);
        g.scale.set(scale, scale, scale);
        animatedPalms.push({ crown, seed: x * 0.5 + z });
        return g;
    }

    function create3DAnimal(type, x, y, z) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        if (type === 'cow') {
            const wMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
            const bMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.8), wMat); body.position.y = 0.9; body.castShadow = true;
            const spot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.82), bMat); spot.position.set(-0.2, 1.0, 0);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), wMat); head.position.set(0.95, 1.15, 0); head.castShadow = true;
            [[-0.5, 0.25], [-0.5, -0.25], [0.5, 0.25], [0.5, -0.25]].forEach(([lx, lz]) => {
                const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8), wMat); l.position.set(lx, 0.32, lz); g.add(l);
            });
            g.add(body, spot, head);
        } else if (type === 'sheep') {
            const wool = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 });
            const dark = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 12), wool); b.scale.set(1.3, 0.95, 0.95); b.position.y = 0.65; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), dark); h.position.set(0.68, 0.78, 0);
            g.add(b, h);
        } else if (type === 'chicken' || type === 'duck') {
            const col = type === 'duck' ? '#f8fafc' : '#d97706';
            const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 });
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), m); b.scale.set(1.3, 0.9, 0.9); b.position.y = 0.28; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), m); h.position.set(0.28, 0.48, 0);
            const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), new THREE.MeshStandardMaterial({ color: '#f97316' }));
            beak.rotation.z = -Math.PI / 2; beak.position.set(0.42, 0.46, 0);
            g.add(b, h, beak);
        } else if (type === 'dog' || type === 'cat') {
            const col = type === 'dog' ? '#92400e' : '#475569';
            const sc = type === 'dog' ? 1.0 : 0.72;
            const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 });
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.38), m); b.position.y = 0.45; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), m); h.position.set(0.55, 0.68, 0);
            const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), m); tail.position.set(-0.52, 0.68, 0); tail.rotation.z = 0.6;
            g.add(b, h, tail);
            g.scale.set(sc, sc, sc);
        }
        return g;
    }

    function create3DCar(color, x, y, z, isBus = false) {
        const g = new THREE.Group(); g.position.set(x, y, z);
        const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.25 });
        const glassMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.1, metalness: 0.6 });
        const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });

        if (isBus) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.65, 1.8), bodyMat); b.position.y = 1.1; b.castShadow = true;
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.32, 1.82), new THREE.MeshStandardMaterial({ color: '#0284c7' })); stripe.position.y = 0.85;
            const win = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.58, 1.84), glassMat); win.position.y = 1.45;
            g.add(b, stripe, win);
            [[-1.3, 0.9], [-1.3, -0.9], [1.3, 0.9], [1.3, -0.9]].forEach(([wx, wz]) => {
                const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 14), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w);
            });
        } else {
            const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 1.25), bodyMat); b.position.y = 0.55; b.castShadow = true;
            const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.15), glassMat); cab.position.set(-0.1, 1.05, 0);
            g.add(b, cab);
            [[-0.7, 0.62], [-0.7, -0.62], [0.7, 0.62], [0.7, -0.62]].forEach(([wx, wz]) => {
                const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.28, wz); g.add(w);
            });
        }
        return g;
    }

    /* --- CLEAR & REBUILD ACTIVE 3D SCENE --- */
    function clearWorld() {
        while (worldGroup.children.length > 0) {
            worldGroup.remove(worldGroup.children[0]);
        }
        animatedHumans = [];
        animatedPalms = [];
        animatedObjects = [];
        clickableObjects = [];
    }

    function buildScene(st, actType) {
        clearWorld();
        const sc = st.activeScene;
        const lesson = typeof getTodayMathLesson === 'function' ? getTodayMathLesson() : { title: 'الرياضيات', eq1: 'س² + 5س = 0', eq2: '' };

        if (sc === 'street') {
            camTargetPos.set(0, 5.2, 16.5); camTargetLook.set(0, 2.3, 0);
            // Ground + Green Fields + Road
            const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.9 }));
            grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -8); grass.receiveShadow = true; worldGroup.add(grass);
            const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(60, 0.22, 4.2), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 }));
            sidewalk.position.set(0, 0.08, 2.2); sidewalk.receiveShadow = true; worldGroup.add(sidewalk);
            const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 6.5), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 }));
            road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 7.2); road.receiveShadow = true; worldGroup.add(road);

            // Family House (1-3 3D Floors!)
            const floors = st.house.floor3 ? 3 : (st.house.floor2 ? 2 : 1);
            const wallMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.75 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#fde047', emissiveIntensity: (st.timeMinutes < 330 || st.timeMinutes >= 1140) ? 0.85 : 0.05 });
            for (let f = 0; f < floors; f++) {
                const fl = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.6, 5.2), wallMat);
                fl.position.set(-0.5, 1.3 + f * 2.65, -2.2); fl.castShadow = true; fl.receiveShadow = true; worldGroup.add(fl);
                [-2.2, 1.2].forEach(wx => {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 0.12), winMat);
                    w.position.set(wx, 1.45 + f * 2.65, 0.42); worldGroup.add(w);
                });
            }
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.9, 0.15), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 }));
            door.position.set(-0.5, 0.95, 0.44); worldGroup.add(door);

            if (st.house.fence) {
                const fMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.4 });
                for (let x = -4.6; x <= 3.6; x += 0.55) {
                    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 6), fMat);
                    bar.position.set(x, 0.65, 1.4); bar.castShadow = true; worldGroup.add(bar);
                }
            }

            // Grocery Shop (بقالة العياط)
            const shop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 4.0), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.75 }));
            shop.position.set(7.2, 1.5, -1.8); shop.castShadow = true; worldGroup.add(shop);
            const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('بقالة العياط', '#fffbeb', '#9a3412') }));
            sign.position.set(7.2, 2.7, 0.25); worldGroup.add(sign);

            // Neighbor House & 3D Palms
            const nb = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.4, 4.5), new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.8 }));
            nb.position.set(-7.6, 2.2, -2.0); nb.castShadow = true; worldGroup.add(nb);
            worldGroup.add(create3DPalm(-4.8, 0, -4.5, 1.15), create3DPalm(4.6, 0, -4.2, 1.25), create3DPalm(10.5, 0, -3.5, 1.05));

            // Moving 3D Car on Street
            const car = create3DCar('#0ea5e9', -14, 0, 7.2, false);
            worldGroup.add(car);
            animatedObjects.push({ obj: car, update: (t) => { car.position.x = ((t * 5) % 36) - 18; } });

            // 3D Characters
            const isScared = !!(st.strayAnimal && !st.strayAnimal.fleeing);
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: isScared ? 'scared' : 'idle', pos: [-1.4, 0.18, 2.5], scale: 1.05 }));
            worldGroup.add(create3DHuman({ name: FAMILY.siblings, shirtColor: '#f59e0b', pose: 'walk', pos: [3.2, 0.18, 3.1], scale: 0.85, walkPath: { x0: 3.2, range: 3.5, speed: 0.6 } }));
            if (actType === 'rescue') worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'walk', pos: [0.4, 0.18, 3.3], scale: 1.05 }));
            if (st.strayAnimal) {
                const stray = create3DAnimal(st.strayAnimal.type, 1.8, 0.15, 4.2);
                stray.userData = { clickAction: 'shooStray' };
                worldGroup.add(stray); clickableObjects.push(stray);
            }
        } else if (sc === 'house') {
            camTargetPos.set(0, 8.2, 13.5); camTargetLook.set(0, 1.2, 0);
            // 3D Dollhouse Cutaway Floor & Walls
            const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 10), new THREE.MeshStandardMaterial({ color: '#f5e6cc', roughness: 0.8 }));
            floor.receiveShadow = true; worldGroup.add(floor);
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 0.25), new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.85 }));
            backWall.position.set(0, 2.3, -5); backWall.receiveShadow = true; worldGroup.add(backWall);

            // Living Room Rug & Dining Table (Center-Right)
            const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.0), new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.9 }));
            rug.rotation.x = -Math.PI / 2; rug.position.set(2.5, 0.12, -1.2); worldGroup.add(rug);
            const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.5), new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.6 }));
            dTable.position.set(2.0, 0.95, 1.6); dTable.castShadow = true; worldGroup.add(dTable);

            // Kitchen Counter & Stove (Left)
            const kCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: '#fed7aa', roughness: 0.7 }));
            kCounter.position.set(-5.8, 0.5, -3.8); kCounter.userData = { clickAction: 'openKitchen' }; worldGroup.add(kCounter); clickableObjects.push(kCounter);

            // Yusuf's 3D AI Desk & Glowing Dual Monitors (Front-Right)
            const aiDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.5 }));
            aiDesk.position.set(5.8, 0.45, 2.4); worldGroup.add(aiDesk);
            const monMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22c55e', emissiveIntensity: 0.45 });
            const mon1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.08), monMat); mon1.position.set(5.4, 1.35, 2.1); worldGroup.add(mon1);
            if (st.house.aiOffice) { const mon2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.08), monMat); mon2.position.set(6.5, 1.35, 2.1); worldGroup.add(mon2); }

            // Salma's 3D Easel (Front-Left)
            const easel = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 0.08), new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.5 }));
            easel.position.set(-6.2, 1.35, 1.8); easel.rotation.y = 0.4; worldGroup.add(easel);

            // Chalkboard on Back Wall if Baba Magdy is teaching math at home!
            if (st.fatherMode === 'home_math' && !actType) {
                const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture(lesson) }));
                board.position.set(3.2, 2.7, -4.84); worldGroup.add(board);
            }

            // Characters based on active activity
            const pPose = actType === 'praying_cong' ? getPrayerPose(activeActivity.timer) : null;
            if (actType === 'praying_cong') {
                worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#f8fafc', beard: true, pose: pPose, pos: [2.5, 0.12, -2.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, pose: pPose, pos: [1.2, 0.12, -0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: pPose, pos: [2.5, 0.12, -0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: pPose, pos: [3.8, 0.12, -0.5] }));
            } else if (actType === 'reconcile') {
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'reconcile', pos: [1.3, 0.12, -0.5], rotY: Math.PI / 2 }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, pose: 'idle', pos: [3.0, 0.12, -0.5], rotY: -Math.PI / 2 }));
            } else if (actType === 'massage') {
                worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit', pos: [2.0, 0.12, -0.8] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'massage', pos: [2.0, 0.12, -1.7] }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, pose: 'coffee', pos: [0.3, 0.12, -0.8] }));
            } else {
                worldGroup.add(create3DHuman({ name: 'أ. ' + FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: st.fatherMode === 'home_math' ? 'teach' : 'idle', pos: [3.2, 0.12, -3.2] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: actType === 'tidying' ? 'tidy' : 'cook', pos: [-5.2, 0.12, -2.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: actType === 'eating' ? 'sit' : 'laptop', pos: actType === 'eating' ? [1.2, 0.12, 1.6] : [5.6, 0.12, 3.4], rotY: Math.PI }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: actType || 'idle', pos: actType === 'skincare' ? [-2.2, 0.12, 2.2] : [-1.2, 0.12, 0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', pose: 'paint', pos: [-5.1, 0.12, 2.2], scale: 0.78 }));
                worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', pose: 'study', pos: [-3.2, 0.12, 2.6], scale: 0.78 }));

                if (st.visitors.sister) {
                    worldGroup.add(create3DHuman({ name: FAMILY.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7', pos: [0.2, 0.12, -2.2] }));
                    worldGroup.add(create3DHuman({ name: 'أحمد وأنس', shirtColor: '#0ea5e9', pos: [-1.0, 0.12, -1.8], scale: 0.6 }));
                }
                if (st.visitors.brother) worldGroup.add(create3DHuman({ name: FAMILY.brother, shirtColor: '#0284c7', pose: 'sit', pos: [3.2, 0.12, 1.6] }));
                if (st.visitors.relative) {
                    const r = st.visitors.relative;
                    worldGroup.add(create3DHuman({ name: r.name, hijabColor: r.gender === 'f' ? r.hijab : null, isDress: r.gender === 'f', shirtColor: r.outfit, beard: r.gender === 'm', pos: [0.8, 0.12, -2.5] }));
                }
            }
        } else if (sc === 'farm') {
            camTargetPos.set(0, 7.5, 16.5); camTargetLook.set(0, 1.2, 0);
            const field = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.92 }));
            field.rotation.x = -Math.PI / 2; field.receiveShadow = true; worldGroup.add(field);

            // 3D Red Barn & Egyptian Pigeon Tower
            const barn = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 4.0), new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.8 }));
            barn.position.set(-8.5, 1.6, -4.5); barn.castShadow = true; worldGroup.add(barn);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 4), new THREE.MeshStandardMaterial({ color: '#450a0a' }));
            roof.position.set(-8.5, 4.1, -4.5); roof.rotation.y = Math.PI / 4; worldGroup.add(roof);

            if (st.animals.pigeons) {
                const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.35, 5.2, 12), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.9 }));
                tower.position.set(-3.5, 2.6, -5.0); tower.castShadow = true; worldGroup.add(tower);
            }
            if (st.animals.ducks) {
                const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.15, metalness: 0.3 }));
                pond.position.set(-6.5, 0.04, 3.5); worldGroup.add(pond);
                worldGroup.add(create3DAnimal('duck', -6.8, 0.08, 3.4), create3DAnimal('duck', -5.8, 0.08, 3.8));
            }
            if (st.animals.cows) worldGroup.add(create3DAnimal('cow', -7.2, 0, -0.2));
            if (st.animals.sheep) worldGroup.add(create3DAnimal('sheep', -3.6, 0, 0.5));
            if (st.animals.chickens) worldGroup.add(create3DAnimal('chicken', -2.5, 0, 3.5), create3DAnimal('chicken', -1.6, 0, 4.1));

            worldGroup.add(create3DPalm(-5.5, 0, -7.2, 1.2), create3DPalm(4.5, 0, -7.2, 1.3), create3DPalm(9.5, 0, -5.5, 1.15));

            // 6 Clickable 3D Soil Plots with 3D Growing Crops!
            st.plots.forEach((p, idx) => {
                const col = idx % 3, row = Math.floor(idx / 3);
                const px = 1.6 + col * 3.1, pz = 0.5 + row * 3.2;
                const bed = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 2.6), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.95 }));
                bed.position.set(px, 0.12, pz); bed.receiveShadow = true; bed.userData = { clickAction: 'plot', plotIdx: idx };
                worldGroup.add(bed); clickableObjects.push(bed);
                if (p.crop) {
                    const c = CROPS[p.crop];
                    const cMat = new THREE.MeshStandardMaterial({ color: p.ready ? c.color : '#22c55e', roughness: 0.7 });
                    for (let k = -0.8; k <= 0.8; k += 0.8) {
                        for (let m = -0.7; m <= 0.7; m += 0.7) {
                            const stalk = new THREE.Mesh(new THREE.ConeGeometry(p.ready ? 0.28 : 0.16, p.ready ? 1.15 : 0.55, 7), cMat);
                            stalk.position.set(px + k, p.ready ? 0.75 : 0.45, pz + m); stalk.castShadow = true;
                            stalk.userData = { clickAction: 'plot', plotIdx: idx };
                            worldGroup.add(stalk); clickableObjects.push(stalk);
                        }
                    }
                }
            });

            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, pose: 'walk', pos: [-0.8, 0, 1.6], walkPath: { x0: -0.8, range: 1.4, speed: 0.7 } }));
            worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pos: [2.5, 0, -2.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pos: [4.8, 0, -2.2] }));
            worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', pos: [6.8, 0, -2.0], scale: 0.8 }));
        } else if (sc === 'school') {
            camTargetPos.set(0, 4.4, 11.5); camTargetLook.set(0, 2.0, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.8 }));
            fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 7, 0.3), new THREE.MeshStandardMaterial({ color: '#fefce8' }));
            wall.position.set(0, 3.5, -5.5); worldGroup.add(wall);
            const board = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.0), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture(lesson) }));
            board.position.set(0, 3.6, -5.3); worldGroup.add(board);

            worldGroup.add(create3DHuman({ name: 'أ. ' + FAMILY.father, shirtColor: '#334155', beard: true, pose: 'teach', pos: [-1.4, 0, -3.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'coffee', pos: [1.8, 0, -3.0] }));
            for (let s = -4; s <= 4; s += 2) {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#b45309' }));
                desk.position.set(s, 0.45, 1.2); worldGroup.add(desk);
                worldGroup.add(create3DHuman({ shirtColor: s % 4 === 0 ? '#0284c7' : '#059669', pose: 'study', pos: [s, 0, 2.0], scale: 0.82, rotY: Math.PI }));
            }
        } else if (sc === 'travel') {
            camTargetPos.set(0, 4.2, 13.5); camTargetLook.set(0, 1.5, 0);
            const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.9 }));
            ground.rotation.x = -Math.PI / 2; worldGroup.add(ground);
            const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 7.5), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 }));
            road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 2.2); worldGroup.add(road);

            // Distant 3D Giza Pyramids!
            const pyrMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.9 });
            const p1 = new THREE.Mesh(new THREE.ConeGeometry(5.5, 6.2, 4), pyrMat); p1.position.set(6, 3.1, -18); p1.rotation.y = Math.PI / 4; worldGroup.add(p1);
            const p2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 4.6, 4), pyrMat); p2.position.set(13, 2.3, -16); p2.rotation.y = Math.PI / 4; worldGroup.add(p2);

            const bus = create3DCar('#f8fafc', 0, 0, 2.8, true);
            worldGroup.add(bus);
            animatedObjects.push({ obj: bus, update: (t) => { bus.position.y = Math.sin(t * 14) * 0.04; } });
            for (let i = -18; i <= 18; i += 6) {
                const palm = create3DPalm(i, 0, -3.5, 1.1);
                worldGroup.add(palm);
                animatedObjects.push({ obj: palm, update: (t) => { palm.position.x = (((i - t * 8) % 36) + 54) % 36 - 18; } });
            }
        } else if (sc === 'uni') {
            if (st.uniSubView === 'hall') {
                // MASSIVE 3D 200-STUDENT CAIRO UNIVERSITY AMPHITHEATER!
                camTargetPos.set(0, 9.5, 16.5); camTargetLook.set(0, 2.8, -4.0);
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 28), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 }));
                fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
                const wb = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 4.4), new THREE.MeshBasicMaterial({ map: makeSignTexture('مدرج جامعة القاهرة — 200 طالب', '#ffffff', '#1e293b', st.stage === 'doctor' ? 'محاضرة د. حبيبه مجدي' : 'محاضرة البحث العلمي') }));
                wb.position.set(0, 5.4, -9.5); worldGroup.add(wb);

                if (st.stage === 'doctor') worldGroup.add(create3DHuman({ name: 'د. ' + FAMILY.heroine, isHeroine: true, whiteCoat: true, pos: [0, 0, -7.2] }));
                else worldGroup.add(create3DHuman({ name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true, pose: 'teach', pos: [0, 0, -7.2] }));

                // 200 3D Students via High-Performance InstancedMesh (8 rising tiers x 25 seats = 200!)
                const totalCrowd = 200;
                const bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 8), new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.7 }), totalCrowd);
                const headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: '#f3caa7', roughness: 0.6 }), totalCrowd);
                const dummy = new THREE.Object3D();
                const colObj = new THREE.Color();
                const palette = ['#1e3a8a', '#7e22ce', '#0f766e', '#9f1239', '#334155', '#0369a1', '#b45309'];
                let idx = 0;
                for (let row = 0; row < 8; row++) {
                    const ry = 0.5 + row * 0.55, rz = -2.2 + row * 1.45;
                    const tier = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 1.25), new THREE.MeshStandardMaterial({ color: row % 2 === 0 ? '#92400e' : '#78350f' }));
                    tier.position.set(0, ry - 0.22, rz); worldGroup.add(tier);
                    for (let s = 0; s < 25; s++) {
                        const sx = -10.2 + s * 0.85;
                        dummy.position.set(sx, ry + 0.36, rz); dummy.updateMatrix();
                        bodyInst.setMatrixAt(idx, dummy.matrix);
                        colObj.set(palette[(row * 5 + s * 3) % palette.length]);
                        bodyInst.setColorAt(idx, colObj);
                        dummy.position.set(sx, ry + 0.85, rz); dummy.updateMatrix();
                        headInst.setMatrixAt(idx, dummy.matrix);
                        idx++;
                    }
                }
                worldGroup.add(bodyInst, headInst);

                // Front Row: Habiba + her 4 fully-hijabi friends (روضه، ساره، حنين، نور)
                if (st.stage !== 'doctor') worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'study', pos: [0, 0, -4.4], rotY: Math.PI }));
                [-3.4, -1.7, 1.7, 3.4].forEach((fx, i) => {
                    const fr = FAMILY.friends[i];
                    worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, pose: 'study', pos: [fx, 0, -4.4], rotY: Math.PI }));
                });
            } else {
                // Iconic 3D Cairo University Grand Dome + Print Shop!
                camTargetPos.set(0, 5.5, 17.0); camTargetLook.set(0, 3.0, -2.0);
                const plaza = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.85 }));
                plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true; worldGroup.add(plaza);
                const base = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 6), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.7 }));
                base.position.set(-1.5, 2.2, -5.5); base.castShadow = true; worldGroup.add(base);
                const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.4, metalness: 0.2 }));
                dome.position.set(-1.5, 4.4, -5.5); dome.castShadow = true; worldGroup.add(dome);
                for (let c = -5.5; c <= 2.5; c += 1.6) {
                    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 12), new THREE.MeshStandardMaterial({ color: '#d6d3d1' }));
                    col.position.set(c, 2.1, -2.3); col.castShadow = true; worldGroup.add(col);
                }
                const shop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 4.0), new THREE.MeshStandardMaterial({ color: '#92400e' }));
                shop.position.set(8.2, 1.6, -4.0); worldGroup.add(shop);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('مكتبة المحاضرات', '#fef3c7', '#78350f') }));
                sgn.position.set(8.2, 2.7, -1.95); worldGroup.add(sgn);

                worldGroup.add(create3DPalm(-9.0, 0, -4.0, 1.25));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'walk', pos: [-2.0, 0, 3.0], walkPath: { x0: -2.0, range: 2.0, speed: 0.6 } }));
                FAMILY.friends.forEach((fr, i) => worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, pos: [1.0 + i * 1.8, 0, 2.8] })));
            }
        } else if (sc === 'worship') {
            camTargetPos.set(0, 3.4, 8.2); camTargetLook.set(0, 1.5, -1.0);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 }));
            fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), new THREE.MeshStandardMaterial({ color: '#134e4a', roughness: 0.8 }));
            wall.position.set(0, 3.5, -4.5); worldGroup.add(wall);
            const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 4.2), new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.9 }));
            rug.position.set(0, 0.03, 0.2); worldGroup.add(rug);

            // Warm Glowing 3D Brass Lantern (فانوس)
            const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.65, 8), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#fde047', emissiveIntensity: 0.9 }));
            lantern.position.set(-2.6, 3.2, -1.8); worldGroup.add(lantern);
            const lLight = new THREE.PointLight('#fde047', 1.8, 12); lLight.position.set(-2.6, 3.0, -1.5); worldGroup.add(lLight);

            const isPraying = actType === 'worship';
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, pose: isPraying ? getPrayerPose(activeActivity.timer) : 'sit', pos: [0, 0.05, 0.4], rotY: Math.PI, scale: 1.15 }));
        } else if (sc === 'outing') {
            // 15 BESPOKE 3D EL-AYYAT OUTING VENUES!
            const id = st.activeOutingId || 1;
            const place = AYYAT_OUTINGS.find(o => o.id === id) || AYYAT_OUTINGS[0];
            camTargetPos.set(0, 4.8, 13.5); camTargetLook.set(0, 1.8, -1.0);

            if (id === 1 || id === 2) {
                // Nile Corniche & Nile Cafe in 3D!
                const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.12, metalness: 0.55 }));
                water.rotation.x = -Math.PI / 2; water.position.set(0, -0.1, -9); worldGroup.add(water);
                const walk = new THREE.Mesh(new THREE.BoxGeometry(60, 0.4, 9), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 }));
                walk.position.set(0, 0.1, 4.5); walk.receiveShadow = true; worldGroup.add(walk);
                // 3D Felucca Sailboat
                const boat = new THREE.Group();
                const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1.0), new THREE.MeshStandardMaterial({ color: '#78350f' }));
                const sail = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 3), new THREE.MeshStandardMaterial({ color: '#fffbeb', side: THREE.DoubleSide }));
                sail.position.y = 1.9; boat.add(hull, sail); boat.position.set(-8, 0.2, -7); worldGroup.add(boat);
                animatedObjects.push({ obj: boat, update: (t) => { boat.position.x = ((t * 1.5) % 28) - 14; } });
                if (id === 2) {
                    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.85, 14), new THREE.MeshStandardMaterial({ color: '#92400e' }));
                    tbl.position.set(0, 0.7, 2.8); worldGroup.add(tbl);
                }
            } else if (id === 4) {
                // El-Ayyat Square 3D Fountain & Clock Monument
                const sq = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 }));
                sq.rotation.x = -Math.PI / 2; worldGroup.add(sq);
                const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.5, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.15 }));
                basin.position.set(0, 0.25, -4); worldGroup.add(basin);
                const ob = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 0.9), new THREE.MeshStandardMaterial({ color: '#fef3c7' }));
                ob.position.set(0, 2.4, -4); worldGroup.add(ob);
            } else if (id === 5) {
                // Overhead Bridge at Golden Sunset
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#15803d' }));
                fl.rotation.x = -Math.PI / 2; fl.position.y = -2.2; worldGroup.add(fl);
                const deck = new THREE.Mesh(new THREE.BoxGeometry(50, 0.5, 7), new THREE.MeshStandardMaterial({ color: '#475569' }));
                deck.position.set(0, 0, 2.5); worldGroup.add(deck);
            } else if (id === 6 || id === 7 || id === 15) {
                // Park / Youth Center / Lush Green Fields
                const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.9 }));
                gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; worldGroup.add(gr);
                worldGroup.add(create3DPalm(-6, 0, -4, 1.25), create3DPalm(6, 0, -4, 1.3), create3DPalm(-2, 0, -7, 1.15));
            } else {
                // Custom 3D Storefront with Arabic Venue Sign
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 }));
                fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
                const bld = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 5), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.75 }));
                bld.position.set(0, 2.3, -4.5); bld.castShadow = true; worldGroup.add(bld);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.0), new THREE.MeshBasicMaterial({ map: makeSignTexture(place.name, '#9a3412', '#fef08a') }));
                sgn.position.set(0, 3.6, -1.95); worldGroup.add(sgn);
            }

            const couplePose = (id === 2 || id === 8 || id === 14) ? 'sit' : 'walk';
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: couplePose, pos: [-1.1, 0.25, 2.8], scale: 1.08 }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: id === 2 ? 'reconcile' : couplePose, pos: [1.1, 0.25, 2.8], scale: 1.08 }));
        }
    }

    function updateLighting(mins, weatherIdx) {
        if (!scene || !sunLight) return;
        const isNight = mins < 330 || mins >= 1140;
        const isSunset = (mins >= 1050 && mins < 1155) || (mins >= 320 && mins < 430);
        const sunP = Math.max(0, Math.min(1, (mins - 330) / 810));

        let skyHex = '#7dd3fc', fogHex = '#bae6fd', sunCol = '#fffbeb', sunInt = 1.35, ambInt = 0.65;
        if (isNight) {
            skyHex = '#0f172a'; fogHex = '#1e293b'; sunCol = '#93c5fd'; sunInt = 0.35; ambInt = 0.32;
        } else if (isSunset) {
            skyHex = '#fb923c'; fogHex = '#fdba74'; sunCol = '#fed7aa'; sunInt = 1.1; ambInt = 0.55;
        }
        if (state.activeScene === 'worship') { skyHex = '#0f3d39'; fogHex = '#115e59'; }
        else if (state.activeScene === 'school' || (state.activeScene === 'uni' && state.uniSubView === 'hall')) { skyHex = '#e2e8f0'; fogHex = '#e2e8f0'; sunInt = 1.1; ambInt = 0.85; }

        scene.background = new THREE.Color(skyHex);
        scene.fog = new THREE.FogExp2(fogHex, 0.014);
        sunLight.color.set(sunCol);
        sunLight.intensity = sunInt;
        ambLight.intensity = ambInt;
        sunLight.position.set(Math.cos(sunP * Math.PI) * 18, Math.max(4, Math.sin(sunP * Math.PI) * 20), 10);

        if (starsMesh) starsMesh.visible = isNight && state.activeScene !== 'house' && state.activeScene !== 'school';
        if (rainMesh) {
            rainMesh.visible = weatherIdx === 3 && state.activeScene !== 'house' && state.activeScene !== 'school' && state.activeScene !== 'worship';
            if (rainMesh.visible) {
                rainMesh.position.y -= 0.35;
                if (rainMesh.position.y < -6) rainMesh.position.y = 6;
            }
        }
    }

    function init(canvasEl) {
        if (typeof THREE === 'undefined' || !canvasEl) return false;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.15;
            renderer.outputEncoding = THREE.sRGBEncoding;

            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(46, 2, 0.1, 140);
            camera.position.set(0, 6, 16);

            hemiLight = new THREE.HemisphereLight('#ffffff', '#78350f', 0.55);
            scene.add(hemiLight);
            ambLight = new THREE.AmbientLight('#ffffff', 0.55);
            scene.add(ambLight);

            sunLight = new THREE.DirectionalLight('#fffbeb', 1.3);
            sunLight.position.set(10, 18, 10);
            sunLight.castShadow = true;
            sunLight.shadow.mapSize.width = 1024;
            sunLight.shadow.mapSize.height = 1024;
            sunLight.shadow.camera.near = 1;
            sunLight.shadow.camera.far = 55;
            const d = 18;
            sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
            sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
            scene.add(sunLight);

            worldGroup = new THREE.Group();
            scene.add(worldGroup);

            // 3D Starfield for Night
            const starGeo = new THREE.BufferGeometry();
            const starPos = [];
            for (let i = 0; i < 180; i++) starPos.push((Math.random() - 0.5) * 90, 10 + Math.random() * 25, -20 - Math.random() * 30);
            starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
            starsMesh = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fef9c3', size: 0.35 }));
            scene.add(starsMesh);

            // 3D Rain Particles
            const rainGeo = new THREE.BufferGeometry();
            const rainPos = [];
            for (let i = 0; i < 240; i++) rainPos.push((Math.random() - 0.5) * 32, Math.random() * 18, (Math.random() - 0.5) * 24);
            rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rainPos, 3));
            rainMesh = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#e0f2fe', size: 0.16, transparent: true, opacity: 0.7 }));
            scene.add(rainMesh);

            raycaster = new THREE.Raycaster();

            // Interactive 3D Drag-to-Orbit + Raycast Click
            canvasEl.addEventListener('pointerdown', (e) => {
                isDragging = true; dragMoved = false; dragStartX = e.clientX; dragStartY = e.clientY;
            });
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
                    if (obj && obj.userData.clickAction === 'plot' && typeof interactPlot === 'function') interactPlot(obj.userData.plotIdx);
                    else if (obj && obj.userData.clickAction === 'shooStray' && typeof shooStrayAnimal === 'function') shooStrayAnimal();
                    else if (obj && obj.userData.clickAction === 'openKitchen' && typeof openKitchenModal === 'function') openKitchenModal();
                }
            });

            resize(canvasEl);
            return true;
        } catch (err) {
            console.warn('WebGL 3D init fallback:', err);
            return false;
        }
    }

    function resize(canvasEl) {
        if (!renderer || !camera || !canvasEl) return;
        const r = canvasEl.parentElement.getBoundingClientRect();
        const w = Math.max(320, r.width), h = Math.max(280, r.height);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }

    function render(st, actObj, frameNum) {
        if (!renderer || !scene || !camera) return;
        const actType = actObj.timer > 0 ? actObj.type : null;
        const prayPhase = (actType === 'praying_cong' || actType === 'worship') ? Math.floor(actObj.timer / 45) % 3 : 0;
        const buildKey = [
            st.activeScene, st.uniSubView, st.activeOutingId, st.outfitId, st.stage,
            actType, prayPhase, st.fatherMode, st.mathLessonIdx,
            st.house.floor2, st.house.floor3, st.house.fence, st.house.aiOffice,
            st.animals.cows, st.animals.sheep, st.animals.ducks, st.animals.pigeons, st.animals.chickens,
            st.strayAnimal ? st.strayAnimal.type + st.strayAnimal.fleeing : '0',
            st.visitors.sister, st.visitors.brother, st.visitors.relative ? st.visitors.relative.name : '0',
            st.plots.map(p => (p.crop || 'x') + (p.ready ? '1' : '0')).join('')
        ].join('|');

        if (buildKey !== currentBuiltKey) {
            currentBuiltKey = buildKey;
            buildScene(st, actType);
        }

        const t = frameNum * 0.016;
        updateLighting(st.timeMinutes, st.weatherIdx);
        animate3DHumans(t);
        animatedPalms.forEach(p => { p.crown.rotation.z = Math.sin(t * 1.6 + p.seed) * 0.07; });
        animatedObjects.forEach(a => a.update(t));

        // Smooth interactive 3D camera + gentle breathing drift
        const radius = camTargetPos.z;
        const targetX = camTargetPos.x + Math.sin(orbitYaw + Math.sin(t * 0.25) * 0.03) * radius;
        const targetZ = Math.cos(orbitYaw + Math.sin(t * 0.25) * 0.03) * radius;
        const targetY = Math.max(1.5, camTargetPos.y + orbitPitch * 8);
        camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.08);
        camCurrentLook.lerp(camTargetLook, 0.08);
        camera.lookAt(camCurrentLook);

        renderer.render(scene, camera);
    }

    return { init, resize, render };
})();
