/* =========================================================================
   بيت العيلة ومزرعة العياط — محرك الجرافيك 3D Ultra HD 8.0 (Three.js WebGL)
   Expressive 3D Faces (All Emotions), Click-to-Zoom, Mosque (60+ Worshippers),
   Mihrab Office, & 4 Seasons Visuals + Seasonal Clothing
   ========================================================================= */

'use strict';

const Engine3D = (function () {
    let renderer = null, scene = null, camera = null, worldGroup = null;
    let sunLight = null, hemiLight = null, ambLight = null;
    let starsMesh = null, rainMesh = null, autumnLeavesMesh = null;

    let currentBuiltKey = '';
    let animatedHumans = [];
    let animatedPalms = [];
    let animatedObjects = [];
    let clickableObjects = [];
    let raycaster = null;

    // Smooth interactive orbit + click-to-zoom camera state
    let camTargetPos = new THREE.Vector3(0, 6, 15);
    let camTargetLook = new THREE.Vector3(0, 2, 0);
    let camCurrentLook = new THREE.Vector3(0, 2, 0);
    let zoomChar = null; // { root, name, emotion, quote }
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
        scared:  'مرعوبة من الكلب/القطة 😱',
        focused: 'تركيز عالي 🧐'
    };

    /* --- CRISP HD ARABIC TEXTURES --- */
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
            g.fillStyle = 'rgba(18, 12, 8, 0.84)'; g.beginPath(); g.roundRect(12, 10, 256, 48, 18); g.fill();
            g.strokeStyle = 'rgba(251, 191, 36, 0.8)'; g.lineWidth = 3; g.stroke();
            g.fillStyle = '#fffbeb'; g.font = 'bold 24px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(name, 140, 35);
            tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; texCache[key] = tex;
        }
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sp.scale.set(1.95, 0.48, 1);
        return sp;
    }

    /* --- 512x512 ULTRA-HD NATURAL FACE TEXTURE WITH ALL 9 EMOTIONS (ZERO MAKEUP!) --- */
    function makeExpressiveFaceTexture(opts) {
        const emo = opts.emotion || (opts.scared ? 'scared' : 'happy');
        const key = `f512_${opts.isHeroine ? 'h' : 'n'}_${opts.beard ? 'b' : '0'}_${opts.glasses ? 'g' : '0'}_${emo}`;
        if (texCache[key]) return texCache[key];
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const g = c.getContext('2d');

        // Natural warm Egyptian skin gradient — ZERO blush, ZERO lipstick, ZERO makeup!
        const skin = g.createRadialGradient(256, 236, 30, 256, 256, 265);
        skin.addColorStop(0, '#f8dbc0');
        skin.addColorStop(0.75, '#edc39d');
        skin.addColorStop(1, '#dfa980');
        g.fillStyle = skin; g.fillRect(0, 0, 512, 512);

        // Eyebrows based on Emotion!
        g.strokeStyle = '#3b2214';
        g.lineWidth = opts.isHeroine ? 8 : 11;
        g.lineCap = 'round';
        g.beginPath();
        if (emo === 'angry') {
            g.moveTo(148, 186); g.lineTo(226, 212);
            g.moveTo(364, 186); g.lineTo(286, 212);
        } else if (emo === 'sad') {
            g.moveTo(148, 212); g.quadraticCurveTo(188, 198, 224, 188);
            g.moveTo(364, 212); g.quadraticCurveTo(324, 198, 288, 188);
        } else if (emo === 'annoyed') {
            g.moveTo(148, 200); g.lineTo(224, 206);
            g.moveTo(288, 198); g.quadraticCurveTo(328, 180, 364, 196);
        } else if (emo === 'scared') {
            g.moveTo(148, 190); g.quadraticCurveTo(188, 166, 226, 186);
            g.moveTo(286, 186); g.quadraticCurveTo(324, 166, 364, 190);
        } else if (emo === 'bored') {
            g.moveTo(148, 206); g.lineTo(224, 206);
            g.moveTo(288, 206); g.lineTo(364, 206);
        } else {
            g.moveTo(148, 204); g.quadraticCurveTo(192, 186, 226, 202);
            g.moveTo(286, 202); g.quadraticCurveTo(320, 186, 364, 204);
        }
        g.stroke();

        // Expressive Natural Eyes with Iris, Pupil, and Double Specular Catchlight
        const drawEye = (ex) => {
            const eyeH = emo === 'scared' ? 28 : (emo === 'bored' ? 12 : (emo === 'annoyed' ? 16 : 22));
            g.fillStyle = '#ffffff';
            g.beginPath(); g.ellipse(ex, 250, 30, eyeH, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = opts.isHeroine ? '#3b1f0b' : '#26180f';
            g.beginPath(); g.arc(ex, 250, Math.min(17, eyeH * 0.85), 0, Math.PI * 2); g.fill();
            g.fillStyle = '#0f172a';
            g.beginPath(); g.arc(ex, 250, Math.min(9, eyeH * 0.45), 0, Math.PI * 2); g.fill();
            // Natural bright light reflection
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(ex - 6, 243, 5.5, 0, Math.PI * 2); g.arc(ex + 6, 256, 2.6, 0, Math.PI * 2); g.fill();
            // Upper eyelid crease
            g.strokeStyle = 'rgba(92, 54, 34, 0.55)'; g.lineWidth = 4;
            g.beginPath(); g.ellipse(ex, 248, 31, eyeH + 2, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
        };
        drawEye(188); drawEye(324);

        // Subtle natural nose shadow
        g.strokeStyle = 'rgba(140, 88, 56, 0.36)'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(256, 254); g.lineTo(246, 300); g.quadraticCurveTo(256, 308, 266, 300); g.stroke();

        // Mouth by Emotion (100% natural lip color — NO lipstick!)
        g.strokeStyle = '#92543e'; g.lineWidth = 7.5; g.lineCap = 'round';
        g.beginPath();
        if (emo === 'joy') {
            g.fillStyle = '#ffffff';
            g.arc(256, 336, 36, 0.08 * Math.PI, 0.92 * Math.PI); g.closePath(); g.fill(); g.stroke();
        } else if (emo === 'happy' || emo === 'love') {
            g.arc(256, 334, 34, 0.16 * Math.PI, 0.84 * Math.PI); g.stroke();
        } else if (emo === 'angry' || emo === 'sad') {
            g.arc(256, 382, 30, 1.18 * Math.PI, 1.82 * Math.PI); g.stroke();
        } else if (emo === 'annoyed') {
            g.moveTo(226, 356); g.quadraticCurveTo(256, 346, 288, 358); g.stroke();
        } else if (emo === 'bored') {
            g.moveTo(230, 354); g.lineTo(282, 354); g.stroke();
        } else if (emo === 'scared') {
            g.arc(256, 358, 22, 0, Math.PI * 2); g.stroke();
        } else {
            g.arc(256, 340, 24, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
        }

        if (opts.glasses) {
            g.strokeStyle = '#1e293b'; g.lineWidth = 7;
            g.strokeRect(142, 220, 92, 60); g.strokeRect(278, 220, 92, 60);
            g.beginPath(); g.moveTo(234, 248); g.lineTo(278, 248); g.stroke();
        }
        if (opts.beard) {
            g.fillStyle = '#64748b';
            g.beginPath(); g.arc(256, 360, 88, 0.05 * Math.PI, 0.95 * Math.PI); g.fill();
            g.strokeStyle = '#92543e'; g.lineWidth = 6;
            g.beginPath(); g.arc(256, 342, 24, 0.16 * Math.PI, 0.84 * Math.PI); g.stroke();
        }

        const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
        texCache[key] = tex; return tex;
    }

    /* --- 3D ARTICULATED HUMAN WITH SEASONAL CLOTHING, EMOTIONS & CLICK-TO-ZOOM --- */
    function create3DHuman(opts = {}) {
        const root = new THREE.Group();
        const body = new THREE.Group();
        root.add(body);

        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        let hijabCol = opts.hijabColor || null, undercapCol = opts.undercap || '#475569';
        let topCol = opts.shirtColor || '#2563eb', botCol = opts.pantsColor || '#334155';
        let isKhimar = !!opts.khimar, isWidePants = false, isDress = !!opts.isDress;

        if (opts.isHeroine && typeof getOutfit === 'function') {
            const o = getOutfit();
            hijabCol = o.hijab; undercapCol = o.undercap || '#78350f';
            topCol = o.top; botCol = o.bottom;
            isKhimar = o.cat === 'khimar'; isWidePants = o.cat === 'pants'; isDress = o.cat === 'dress' || o.cat === 'khimar';
        }

        const matTop = new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.65 });
        const matBot = new THREE.MeshStandardMaterial({ color: botCol, roughness: 0.72 });
        const matSkin = new THREE.MeshStandardMaterial({ color: '#f2c8a4', roughness: 0.52 });
        const matShoe = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });

        // Legs
        const legL = new THREE.Group(), legR = new THREE.Group();
        legL.position.set(-0.16, 0.85, 0); legR.position.set(0.16, 0.85, 0);
        const legRad = isWidePants ? 0.15 : 0.11;
        const legGeo = new THREE.CylinderGeometry(legRad * 0.85, legRad, 0.82, 12);
        const mLegL = new THREE.Mesh(legGeo, matBot); mLegL.position.y = -0.41; mLegL.castShadow = true;
        const mLegR = new THREE.Mesh(legGeo, matBot); mLegR.position.y = -0.41; mLegR.castShadow = true;
        const shoeGeo = new THREE.BoxGeometry(0.18, 0.1, 0.3);
        const sL = new THREE.Mesh(shoeGeo, matShoe); sL.position.set(0, -0.82, 0.05);
        const sR = new THREE.Mesh(shoeGeo, matShoe); sR.position.set(0, -0.82, 0.05);
        legL.add(mLegL, sL); legR.add(mLegR, sR);
        body.add(legL, legR);

        // Upper Torso Group
        const upper = new THREE.Group(); upper.position.set(0, 0.88, 0); body.add(upper);

        if (isDress || opts.isGalabeya) {
            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.48, 1.48, 18), matTop);
            skirt.position.y = 0.05; skirt.castShadow = true; skirt.receiveShadow = true; upper.add(skirt);
        } else if (isWidePants) {
            const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.02, 18), matTop);
            tunic.position.y = 0.28; tunic.castShadow = true; upper.add(tunic);
        } else {
            const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.78, 16), matTop);
            torso.position.y = 0.42; torso.castShadow = true; upper.add(torso);
        }

        // Seasonal Layering! Winter Warm Coat / Autumn Cardigan / Academic White Coat
        if (opts.whiteCoat) {
            const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.38, 1.1, 16, 1, true, 0.35, Math.PI * 1.78), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }));
            coat.position.y = 0.32; coat.castShadow = true; upper.add(coat);
        } else if (season === 'winter') {
            const winterCol = opts.isHeroine ? '#5c4033' : '#334155';
            const wCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.36, 0.96, 16, 1, true, 0.3, Math.PI * 1.8), new THREE.MeshStandardMaterial({ color: winterCol, roughness: 0.85 }));
            wCoat.position.y = 0.36; wCoat.castShadow = true; upper.add(wCoat);
            // Cozy Winter Scarf
            const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: opts.isHeroine ? '#9f1239' : '#b45309', roughness: 0.9 }));
            scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.80; upper.add(scarf);
        } else if (season === 'autumn' && opts.isHeroine) {
            const shawl = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 8, 16), new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.85 }));
            shawl.rotation.x = Math.PI / 2; shawl.position.y = 0.78; upper.add(shawl);
        }

        // Arms
        const armL = new THREE.Group(), armR = new THREE.Group();
        armL.position.set(-0.32, 0.74, 0); armR.position.set(0.32, 0.74, 0);
        const armMat = opts.whiteCoat ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }) : (season === 'winter' ? new THREE.MeshStandardMaterial({ color: opts.isHeroine ? '#5c4033' : '#334155', roughness: 0.85 }) : matTop);
        const armGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.66, 10);
        const mArmL = new THREE.Mesh(armGeo, armMat); mArmL.position.y = -0.32; mArmL.castShadow = true;
        const mArmR = new THREE.Mesh(armGeo, armMat); mArmR.position.y = -0.32; mArmR.castShadow = true;
        const handGeo = new THREE.SphereGeometry(0.08, 10, 10);
        const hL = new THREE.Mesh(handGeo, matSkin); hL.position.y = -0.66;
        const hR = new THREE.Mesh(handGeo, matSkin); hR.position.y = -0.66;
        armL.add(mArmL, hL); armR.add(mArmR, hR);
        upper.add(armL, armR);

        if (opts.pose === 'coffee') {
            const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), new THREE.MeshStandardMaterial({ color: '#92400e', metalness: 0.4 })); tray.position.set(0, -0.65, 0.22);
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff' })); cup.position.set(0, -0.58, 0.22);
            armR.add(tray, cup);
        } else if (opts.pose === 'reconcile') {
            const stem = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 10), new THREE.MeshStandardMaterial({ color: '#15803d' })); stem.rotation.x = Math.PI; stem.position.set(0, -0.52, 0.24);
            const rMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.4 });
            const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), rMat); r1.position.set(-0.07, -0.36, 0.24);
            const r2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), rMat); r2.position.set(0.07, -0.34, 0.26);
            const r3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), rMat); r3.position.set(0, -0.32, 0.18);
            const choc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.22), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 })); choc.position.set(0, -0.62, 0.2);
            armR.add(stem, r1, r2, r3); armL.add(choc);
        }

        // Sculpted 3D Head + 3D Nose + Expressive 512px Texture!
        const headGroup = new THREE.Group(); headGroup.position.set(0, 1.07, 0); upper.add(headGroup);
        const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.275, 24, 24), new THREE.MeshStandardMaterial({ map: makeExpressiveFaceTexture(opts), roughness: 0.52 }));
        headMesh.rotation.y = -Math.PI / 2; headMesh.castShadow = true; headGroup.add(headMesh);
        // Subtle 3D sculpted nose
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), matSkin);
        nose.scale.set(0.85, 1.2, 1.1); nose.position.set(0, -0.02, 0.265); headGroup.add(nose);

        if (hijabCol) {
            const hMat = new THREE.MeshStandardMaterial({ color: hijabCol, roughness: 0.72 });
            const hood = new THREE.Mesh(new THREE.SphereGeometry(0.31, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.78), hMat);
            hood.position.set(0, 0.02, -0.04); hood.rotation.x = -0.22; hood.castShadow = true; headGroup.add(hood);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: undercapCol, roughness: 0.8 }));
            cap.position.set(0, 0.03, 0.01); cap.rotation.x = -0.35; headGroup.add(cap);
            const drape = new THREE.Mesh(new THREE.ConeGeometry(isKhimar ? 0.52 : 0.36, isKhimar ? 1.05 : 0.48, 16), hMat);
            drape.position.set(0, isKhimar ? -0.48 : -0.28, -0.04); drape.castShadow = true; headGroup.add(drape);
        } else {
            const hair = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: opts.hairColor || '#1c1917', roughness: 0.85 }));
            hair.position.set(0, 0.04, -0.02); hair.castShadow = true; headGroup.add(hair);
        }

        if (opts.name) {
            const lbl = makeNameSprite(opts.name); lbl.position.set(0, 2.68, 0); root.add(lbl);
        }

        const sc = opts.scale || 1; root.scale.set(sc, sc, sc);
        if (opts.pos) root.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
        if (opts.rotY) root.rotation.y = opts.rotY;

        // Register EVERY named character as Click-to-Zoom!
        if (opts.name) {
            root.userData = {
                clickAction: 'zoomChar',
                name: opts.name,
                emotion: opts.emotion || (opts.scared ? 'scared' : 'happy'),
                quote: opts.quote || ''
            };
            clickableObjects.push(root);
        }

        animatedHumans.push({ root, body, upper, legL, legR, armL, armR, headGroup, pose: opts.pose || 'idle', seed: opts.seed || 0, walkPath: opts.walkPath || null });
        return root;
    }

    function animate3DHumans(t) {
        animatedHumans.forEach(h => {
            const pose = h.pose, s = t * 4.2 + h.seed;
            h.body.position.y = Math.sin(t * 2.2 + h.seed) * 0.02;
            h.upper.rotation.x = 0; h.body.rotation.x = 0;
            h.legL.rotation.x = 0; h.legR.rotation.x = 0;
            h.armL.rotation.x = 0; h.armR.rotation.x = 0;
            h.armL.rotation.z = 0.08; h.armR.rotation.z = -0.08;

            if (pose === 'walk') {
                h.legL.rotation.x = Math.sin(s) * 0.55; h.legR.rotation.x = -Math.sin(s) * 0.55;
                h.armL.rotation.x = -Math.sin(s) * 0.45; h.armR.rotation.x = Math.sin(s) * 0.45;
                h.body.position.y = Math.abs(Math.cos(s)) * 0.06;
                if (h.walkPath && (!zoomChar || zoomChar.root !== h.root)) {
                    const p = h.walkPath;
                    h.root.position.x = p.x0 + Math.sin(t * p.speed + h.seed) * p.range;
                    h.root.rotation.y = Math.cos(t * p.speed + h.seed) > 0 ? Math.PI / 2 : -Math.PI / 2;
                }
            } else if (pose === 'sit' || pose === 'study' || pose === 'laptop') {
                h.body.position.y = -0.35; h.legL.rotation.x = -Math.PI / 2.2; h.legR.rotation.x = -Math.PI / 2.2;
                h.armL.rotation.x = -0.75 + Math.sin(t * 9) * (pose === 'laptop' ? 0.08 : 0.02);
                h.armR.rotation.x = -0.75 + Math.cos(t * 9) * (pose === 'laptop' ? 0.08 : 0.04);
            } else if (pose === 'pray_qiyam') {
                h.armL.rotation.x = -0.85; h.armL.rotation.z = -0.45; h.armR.rotation.x = -0.85; h.armR.rotation.z = 0.45;
            } else if (pose === 'pray_ruku') {
                h.upper.rotation.x = 1.38; h.armL.rotation.x = -0.4; h.armR.rotation.x = -0.4;
            } else if (pose === 'pray_sujud') {
                h.body.position.y = -0.72; h.upper.rotation.x = 1.9; h.legL.rotation.x = 1.2; h.legR.rotation.x = 1.2;
            } else if (pose === 'scared') {
                h.armL.rotation.x = -2.4; h.armR.rotation.x = -2.4; h.body.position.x = Math.sin(t * 32) * 0.05;
            } else if (pose === 'cook' || pose === 'paint' || pose === 'teach') {
                h.armR.rotation.x = -1.2 + Math.sin(t * 5) * 0.25; h.armL.rotation.x = -0.5;
            } else if (pose === 'massage') {
                h.armL.rotation.x = -1.1 + Math.sin(t * 6) * 0.2; h.armR.rotation.x = -1.1 - Math.sin(t * 6) * 0.2;
            } else if (pose === 'coffee' || pose === 'reconcile') {
                h.armR.rotation.x = -0.85; h.armL.rotation.x = pose === 'reconcile' ? -0.75 : -0.1;
            } else if (pose === 'skincare') {
                h.armL.rotation.x = -1.9 + Math.sin(t * 5) * 0.15; h.armR.rotation.x = -1.9 - Math.sin(t * 5) * 0.15;
            } else if (pose === 'tidy') {
                h.armL.rotation.x = -0.8; h.armR.rotation.x = -0.8; h.upper.rotation.y = Math.sin(t * 4) * 0.35;
            }
        });
    }

    function create3DPalm(x, y, z, scale = 1, season = 'summer') {
        const g = new THREE.Group(); g.position.set(x, y, z);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 3.8, 8), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 }));
        trunk.position.y = 1.9; trunk.castShadow = true; g.add(trunk);
        const crown = new THREE.Group(); crown.position.y = 3.8;
        const leafCol = season === 'autumn' ? '#b45309' : (season === 'winter' ? '#166534' : '#15803d');
        const leafMat = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.7, side: THREE.DoubleSide });
        for (let i = 0; i < 7; i++) {
            const ang = (i / 7) * Math.PI * 2;
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 5), leafMat);
            frond.position.set(Math.cos(ang) * 0.95, -0.1, Math.sin(ang) * 0.95);
            frond.rotation.z = -Math.cos(ang) * 1.15; frond.rotation.x = Math.sin(ang) * 1.15; frond.castShadow = true;
            crown.add(frond);
        }
        g.add(crown); g.scale.set(scale, scale, scale);
        animatedPalms.push({ crown, seed: x * 0.5 + z }); return g;
    }

    function create3DAnimal(type, x, y, z) {
        const g = new THREE.Group(); g.position.set(x, y, z);
        if (type === 'cow') {
            const wMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }), bMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.8), wMat); body.position.y = 0.9; body.castShadow = true;
            const spot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.82), bMat); spot.position.set(-0.2, 1.0, 0);
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), wMat); head.position.set(0.95, 1.15, 0);
            [[-0.5, 0.25], [-0.5, -0.25], [0.5, 0.25], [0.5, -0.25]].forEach(([lx, lz]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8), wMat); l.position.set(lx, 0.32, lz); g.add(l); });
            g.add(body, spot, head);
        } else if (type === 'sheep') {
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 12), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 })); b.scale.set(1.3, 0.95, 0.95); b.position.y = 0.65; b.castShadow = true;
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: '#334155' })); h.position.set(0.68, 0.78, 0); g.add(b, h);
        } else if (type === 'chicken' || type === 'duck') {
            const m = new THREE.MeshStandardMaterial({ color: type === 'duck' ? '#f8fafc' : '#d97706', roughness: 0.7 });
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), m); b.scale.set(1.3, 0.9, 0.9); b.position.y = 0.28;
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
        const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.25 });
        const glassMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.1, metalness: 0.6 });
        const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
        if (isBus) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.65, 1.8), bodyMat); b.position.y = 1.1; b.castShadow = true;
            const st = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.32, 1.82), new THREE.MeshStandardMaterial({ color: '#0284c7' })); st.position.y = 0.85;
            const win = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.58, 1.84), glassMat); win.position.y = 1.45; g.add(b, st, win);
            [[-1.3, 0.9], [-1.3, -0.9], [1.3, 0.9], [1.3, -0.9]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 14), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w); });
        } else {
            const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 1.25), bodyMat); b.position.y = 0.55; b.castShadow = true;
            const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.15), glassMat); cab.position.set(-0.1, 1.05, 0); g.add(b, cab);
            [[-0.7, 0.62], [-0.7, -0.62], [0.7, 0.62], [0.7, -0.62]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.28, wz); g.add(w); });
        }
        return g;
    }

    function clearWorld() {
        while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
        animatedHumans = []; animatedPalms = []; animatedObjects = []; clickableObjects = [];
        resetZoom();
    }

    function resetZoom() {
        zoomChar = null;
        const zb = document.getElementById('zoom-banner');
        if (zb) zb.classList.add('hidden');
    }

    function getHeroineEmotion(st) {
        if (st.strayAnimal && !st.strayAnimal.fleeing) return 'scared';
        if (st.coupleQuarrel) return 'annoyed';
        if (st.energy < 25) return 'bored';
        if (st.happiness >= 92) return 'joy';
        if (st.happiness < 45) return 'sad';
        return 'happy';
    }

    function buildScene(st, actType) {
        clearWorld();
        const sc = st.activeScene;
        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        const lesson = typeof getTodayMathLesson === 'function' ? getTodayMathLesson() : { title: 'الرياضيات', eq1: 'س² + 5س = 0', eq2: '' };
        const hEmo = getHeroineEmotion(st);
        const yEmo = st.coupleQuarrel ? 'sad' : (actType === 'reconcile' ? 'love' : 'happy');

        if (sc === 'street') {
            camTargetPos.set(0, 5.2, 17.5); camTargetLook.set(0, 2.3, 0);
            const grassCol = season === 'autumn' ? '#84cc16' : (season === 'winter' ? '#15803d' : '#22c55e');
            const grass = new THREE.Mesh(new THREE.PlaneGeometry(65, 45), new THREE.MeshStandardMaterial({ color: grassCol, roughness: 0.9 }));
            grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -8); grass.receiveShadow = true; worldGroup.add(grass);
            const sw = new THREE.Mesh(new THREE.BoxGeometry(65, 0.22, 4.2), new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.85 }));
            sw.position.set(0, 0.08, 2.2); sw.receiveShadow = true; worldGroup.add(sw);
            const rd = new THREE.Mesh(new THREE.PlaneGeometry(65, 6.5), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 }));
            rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.01, 7.2); rd.receiveShadow = true; worldGroup.add(rd);

            // Spring Wildflowers!
            if (season === 'spring') {
                for (let f = 0; f < 14; f++) {
                    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? '#f43f5e' : '#facc15' }));
                    fl.position.set(-12 + f * 1.9, 0.12, -5.5 + (f % 3)); worldGroup.add(fl);
                }
            }

            // Big Family House (Center)
            const floors = st.house.floor3 ? 3 : (st.house.floor2 ? 2 : 1);
            const wallMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.75 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#fde047', emissiveIntensity: (st.timeMinutes < 330 || st.timeMinutes >= 1140) ? 0.85 : 0.05 });
            for (let f = 0; f < floors; f++) {
                const fl = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.6, 5.0), wallMat);
                fl.position.set(-0.5, 1.3 + f * 2.65, -2.2); fl.castShadow = true; fl.receiveShadow = true; worldGroup.add(fl);
                [-2.2, 1.2].forEach(wx => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 0.12), winMat); w.position.set(wx, 1.45 + f * 2.65, 0.32); worldGroup.add(w); });
            }
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.9, 0.15), new THREE.MeshStandardMaterial({ color: '#78350f' })); door.position.set(-0.5, 0.95, 0.34); worldGroup.add(door);
            if (st.house.fence) {
                const fMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6 });
                for (let x = -4.5; x <= 3.5; x += 0.55) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 6), fMat); b.position.set(x, 0.65, 1.4); worldGroup.add(b); }
            }

            // Yusuf's "مكتب محراب" Right Next to the Big House (Left side)!
            const mihrabBld = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 4.4), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45 }));
            mihrabBld.position.set(-7.5, 1.8, -2.0); mihrabBld.castShadow = true; mihrabBld.userData = { clickAction: 'goMihrab' }; worldGroup.add(mihrabBld); clickableObjects.push(mihrabBld);
            const mSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTexture('شركة محراب', '#0f172a', '#38bdf8', 'أدوات رقمية — يوسف') }));
            mSign.position.set(-7.5, 3.0, 0.25); worldGroup.add(mSign);

            // Grocery Shop (Right)
            const shop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 4.0), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.75 }));
            shop.position.set(7.2, 1.5, -1.8); shop.castShadow = true; worldGroup.add(shop);
            const sgn = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('بقالة العياط', '#fffbeb', '#9a3412') }));
            sgn.position.set(7.2, 2.7, 0.25); worldGroup.add(sgn);

            worldGroup.add(create3DPalm(-4.6, 0, -4.5, 1.15, season), create3DPalm(4.6, 0, -4.2, 1.25, season), create3DPalm(10.5, 0, -3.5, 1.05, season));

            const car = create3DCar('#0ea5e9', -14, 0, 7.2, false); worldGroup.add(car);
            animatedObjects.push({ obj: car, update: (t) => { car.position.x = ((t * 5) % 36) - 18; } });

            const isScared = !!(st.strayAnimal && !st.strayAnimal.fleeing);
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: isScared ? 'scared' : 'idle', quote: isScared ? 'يا لهوي! يا يوسف يا بابا الحقوني!' : 'الجو النهاردة في العياط يرد الروح والله!', pos: [-1.4, 0.18, 2.5], scale: 1.06 }));
            worldGroup.add(create3DHuman({ name: FAMILY.siblings, shirtColor: '#f59e0b', emotion: st.kidsDroppedAtSchoolToday ? 'happy' : 'bored', pose: 'walk', quote: st.kidsDroppedAtSchoolToday ? 'رجعنا من المدرسة وهنجيب الطلبات حالاً يا حبيبه!' : 'يا حبيبه مستر مجدي ويوسف هيودونا المدرسة إمتى؟', pos: [3.2, 0.18, 3.1], scale: 0.85, walkPath: { x0: 3.2, range: 3.2, speed: 0.55 } }));
            if (actType === 'rescue') worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'angry', pose: 'walk', quote: 'امشي من هنا! ما تخافيش يا حبيبه أنا جنبك أهو.', pos: [0.4, 0.18, 3.3], scale: 1.05 }));
            if (st.strayAnimal) {
                const stray = create3DAnimal(st.strayAnimal.type, 1.8, 0.15, 4.2); stray.userData = { clickAction: 'shooStray' };
                worldGroup.add(stray); clickableObjects.push(stray);
            }
        } else if (sc === 'mihrab') {
            // BRAND NEW 3D SCENE: YUSUF'S "MIHRAB" DIGITAL TOOLS OFFICE!
            camTargetPos.set(0, 4.6, 11.5); camTargetLook.set(0, 1.8, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 }));
            fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; worldGroup.add(fl);
            const bWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.5, 0.3), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 }));
            bWall.position.set(0, 3.25, -5.0); worldGroup.add(bWall);
            const logo = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.4), new THREE.MeshBasicMaterial({ map: makeSignTexture('شركة محراب — Mihrab', '#0f172a', '#38bdf8', 'للأدوات الرقمية والذكاء الاصطناعي') }));
            logo.position.set(0, 4.2, -4.8); worldGroup.add(logo);

            // Executive Desk + Triple Glowing Monitors
            const desk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 1.6), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.3 }));
            desk.position.set(0, 0.48, -1.2); desk.castShadow = true; worldGroup.add(desk);
            const monMat = new THREE.MeshStandardMaterial({ color: '#020617', emissive: '#38bdf8', emissiveIntensity: 0.65 });
            [-1.3, 0, 1.3].forEach(mx => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.08), monMat); m.position.set(mx, 1.38, -1.4); worldGroup.add(m); });

            // Warm Office PointLight
            const oLight = new THREE.PointLight('#38bdf8', 1.2, 14); oLight.position.set(0, 4.2, -2.5); worldGroup.add(oLight);

            // Yusuf working + Habiba visiting him!
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#1e40af', glasses: true, emotion: yEmo, pose: actType === 'reconcile' ? 'reconcile' : 'laptop', quote: 'منورة مكتب محراب يا حبيبه! كنت لسه برفع تحديث جديد لأدواتنا الرقمية.', pos: [0, 0, -2.2], scale: 1.08 }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: 'coffee', quote: 'عدّيت عليك يا يوسف أجيبلك قهوة مظبوط وأطمن على شغل محراب!', pos: [2.2, 0, 0.6], rotY: -0.6, scale: 1.08 }));
        } else if (sc === 'mosque') {
            // BRAND NEW 3D SCENE: GRAND EL-AYYAT MOSQUE WITH 60+ WORSHIPPERS & 114 SURAHS!
            camTargetPos.set(0, 7.6, 15.5); camTargetLook.set(0, 2.2, -3.5);
            const surahName = typeof getCurrentSurah === 'function' ? getCurrentSurah() : 'الفاتحة';
            const imamName = st.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';

            // Lush Mosque Carpet Floor & Marble Walls
            const carpet = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.9 }));
            carpet.rotation.x = -Math.PI / 2; carpet.receiveShadow = true; worldGroup.add(carpet);
            const qWall = new THREE.Mesh(new THREE.BoxGeometry(26, 8.5, 0.4), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.75 }));
            qWall.position.set(0, 4.25, -9.0); worldGroup.add(qWall);

            // Ornate 3D Mihrab Niche & Golden Banner showing Imam + Surah!
            const mihrabNiche = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.5, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#047857', roughness: 0.5 }));
            mihrabNiche.position.set(0, 2.25, -8.7); mihrabNiche.rotation.y = Math.PI; worldGroup.add(mihrabNiche);
            const banner = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 2.5), new THREE.MeshBasicMaterial({ map: makeSignTexture(`الإمام: ${imamName} — يقرأ سورة ${surahName}`, '#064e3b', '#fde047', `مسجد العياط الكبير (${st.mosqueWorshippers || 62} مصلّياً)`) }));
            banner.position.set(0, 6.2, -8.72); worldGroup.add(banner);

            // Wooden Minbar + Marble Pillars + Chandelier Light
            const minbar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.8), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 }));
            minbar.position.set(3.4, 1.6, -7.8); worldGroup.add(minbar);
            [-8, -4, 4, 8].forEach(px => { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 8.2, 12), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })); pil.position.set(px, 4.1, -4.5); worldGroup.add(pil); });
            const chLight = new THREE.PointLight('#fef08a', 1.5, 24); chLight.position.set(0, 6.5, -2); worldGroup.add(chLight);

            // Prayer Pose (Synced for Imam, Family & All 60 Worshippers!)
            const mPose = actType === 'mosque_pray' ? getPrayerPose(activeActivity.timer) : 'pray_qiyam';
            // Imam at the Mihrab!
            worldGroup.add(create3DHuman({
                name: 'الإمام: ' + imamName,
                isGalabeya: true,
                shirtColor: '#f8fafc',
                beard: st.mosqueImam !== 'yusuf',
                glasses: st.mosqueImam === 'yusuf',
                emotion: 'focused',
                pose: mPose,
                quote: `أقرأ الآن سورة ${surahName}.. تقبل الله منا ومنكم يا أهل العياط.`,
                pos: [0, 0, -6.8]
            }));

            // 60+ 3D Worshippers in 6 Organized Prayer Rows (InstancedMesh for smooth 60fps!)
            const count = 60;
            const bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.20, 0.24, mPose === 'pray_sujud' ? 0.45 : 1.0, 8), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.75 }), count);
            const headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 8), new THREE.MeshStandardMaterial({ color: '#f2c8a4', roughness: 0.6 }), count);
            const dummy = new THREE.Object3D(), colObj = new THREE.Color();
            const gCols = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#d6d3d1', '#fef3c7', '#475569'];
            let idx = 0;
            for (let row = 0; row < 6; row++) {
                const rz = -3.8 + row * 1.9;
                for (let s = 0; s < 10; s++) {
                    const sx = -8.5 + s * 1.88;
                    const yOff = mPose === 'pray_sujud' ? 0.25 : 0.55;
                    dummy.position.set(sx, yOff, rz);
                    dummy.rotation.x = mPose === 'pray_ruku' ? -1.1 : (mPose === 'pray_sujud' ? -1.5 : 0);
                    dummy.updateMatrix();
                    bodyInst.setMatrixAt(idx, dummy.matrix);
                    colObj.set(gCols[(row * 3 + s) % gCols.length]);
                    bodyInst.setColorAt(idx, colObj);
                    dummy.position.set(sx, mPose === 'pray_sujud' ? 0.25 : 1.25, mPose === 'pray_ruku' ? rz - 0.35 : rz);
                    dummy.rotation.x = 0; dummy.updateMatrix();
                    headInst.setMatrixAt(idx, dummy.matrix);
                    idx++;
                }
            }
            worldGroup.add(bodyInst, headInst);

            // Family Women's Section (Back Row) + Kids
            worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: mPose, quote: `ما شاء الله صوت ${imamName} في سورة ${surahName} يشرح القلب!`, pos: [-1.4, 0, 7.6], rotY: Math.PI }));
            worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: mPose, quote: 'ربنا يتقبل مننا كلنا ويبارك في بيتنا وأولادنا يا حبيبه.', pos: [1.4, 0, 7.6], rotY: Math.PI }));
        } else if (sc === 'house') {
            camTargetPos.set(0, 8.2, 13.5); camTargetLook.set(0, 1.2, 0);
            const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 10), new THREE.MeshStandardMaterial({ color: '#f5e6cc', roughness: 0.8 })); floor.receiveShadow = true; worldGroup.add(floor);
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 0.25), new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.85 })); backWall.position.set(0, 2.3, -5); worldGroup.add(backWall);
            const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.0), new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(2.5, 0.12, -1.2); worldGroup.add(rug);
            const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.5), new THREE.MeshStandardMaterial({ color: '#92400e' })); dTable.position.set(2.0, 0.95, 1.6); worldGroup.add(dTable);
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
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'love', pose: 'massage', quote: 'ألف سلامة على ضهرك يا أبو حبيبه، ربنا يديك الصحة.', pos: [2.0, 0.12, -1.7] }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: 'coffee', pos: [0.3, 0.12, -0.8] }));
            } else {
                worldGroup.add(create3DHuman({ name: 'مستر ' + FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, emotion: st.fatherBackAche ? 'sad' : 'focused', pose: st.fatherMode === 'home_math' ? 'teach' : 'idle', quote: st.fatherBackAche ? 'ضهري تاعبني شوية النهاردة من الوقفة يا حبيبه.' : `براجع مع الطلاب درس ${lesson.title} عشان يجيبوا الدرجة النهائية!`, pos: [3.2, 0.12, -3.2] }));
                worldGroup.add(create3DHuman({ name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: actType === 'tidying' ? 'tidy' : 'cook', quote: 'تعالي يا حبيبه دوقي الأكل وقوليلي رأيك، وعملتلك كوباية شاي!', pos: [-5.2, 0.12, -2.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: yEmo, pose: actType === 'eating' ? 'sit' : 'laptop', quote: st.coupleQuarrel ? 'مستني منك كلمة حلوة يا حبيبه عشان الزعل يروح..' : 'شغال على أداة جديدة لشركة محراب، محتاجة أي حاجة يا قمر؟', pos: actType === 'eating' ? [1.2, 0.12, 1.6] : [5.6, 0.12, 3.4], rotY: Math.PI }));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: actType || 'idle', quote: 'يا رب بارك لنا في بيت العيلة وفي كل اللي بنحبهم!', pos: actType === 'skincare' ? [-2.2, 0.12, 2.2] : [-1.2, 0.12, 0.5] }));
                worldGroup.add(create3DHuman({ name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', emotion: 'joy', pose: 'paint', quote: 'شوفي يا ماما حبيبه اللوحة الجديدة اللي برسمها!', pos: [-5.1, 0.12, 2.2], scale: 0.78 }));
                worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', emotion: 'focused', pose: 'study', quote: 'بخلص واجبي عشان أنزل أساعد جدي في المزرعة!', pos: [-3.2, 0.12, 2.6], scale: 0.78 }));
                if (st.visitors.sister) { worldGroup.add(create3DHuman({ name: FAMILY.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7', emotion: 'joy', quote: 'وحشتوني يا أهل البيت! أحمد وأنس كانوا هيتجننوا ويجولكم.', pos: [0.2, 0.12, -2.2] })); worldGroup.add(create3DHuman({ name: 'أحمد وأنس', shirtColor: '#0ea5e9', emotion: 'joy', pos: [-1.0, 0.12, -1.8], scale: 0.6 })); }
                if (st.visitors.brother) worldGroup.add(create3DHuman({ name: FAMILY.brother, shirtColor: '#0284c7', emotion: 'joy', pose: 'sit', quote: 'يا سلام على أكل ماما منى! هاكل وأمشي على طول يا حبيبه 😂', pos: [3.2, 0.12, 1.6] }));
                if (st.visitors.relative) { const r = st.visitors.relative; worldGroup.add(create3DHuman({ name: r.name, hijabColor: r.gender === 'f' ? r.hijab : null, isDress: r.gender === 'f', shirtColor: r.outfit, beard: r.gender === 'm', emotion: 'happy', quote: r.greeting, pos: [0.8, 0.12, -2.5] })); }
            }
        } else if (sc === 'farm') {
            camTargetPos.set(0, 7.5, 16.5); camTargetLook.set(0, 1.2, 0);
            const fCol = season === 'autumn' ? '#84cc16' : (season === 'winter' ? '#16a34a' : '#4ade80');
            const field = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), new THREE.MeshStandardMaterial({ color: fCol, roughness: 0.92 })); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; worldGroup.add(field);
            const barn = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 4.0), new THREE.MeshStandardMaterial({ color: '#b91c1c' })); barn.position.set(-8.5, 1.6, -4.5); barn.castShadow = true; worldGroup.add(barn);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 4), new THREE.MeshStandardMaterial({ color: '#450a0a' })); roof.position.set(-8.5, 4.1, -4.5); roof.rotation.y = Math.PI / 4; worldGroup.add(roof);
            if (st.animals.pigeons) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.35, 5.2, 12), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })); tw.position.set(-3.5, 2.6, -5.0); worldGroup.add(tw); }
            if (st.animals.ducks) { const p = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.15 })); p.position.set(-6.5, 0.04, 3.5); worldGroup.add(p); worldGroup.add(create3DAnimal('duck', -6.8, 0.08, 3.4), create3DAnimal('duck', -5.8, 0.08, 3.8)); }
            if (st.animals.cows) worldGroup.add(create3DAnimal('cow', -7.2, 0, -0.2));
            if (st.animals.sheep) worldGroup.add(create3DAnimal('sheep', -3.6, 0, 0.5));
            if (st.animals.chickens) worldGroup.add(create3DAnimal('chicken', -2.5, 0, 3.5), create3DAnimal('chicken', -1.6, 0, 4.1));
            worldGroup.add(create3DPalm(-5.5, 0, -7.2, 1.2, season), create3DPalm(4.5, 0, -7.2, 1.3, season), create3DPalm(9.5, 0, -5.5, 1.15, season));

            st.plots.forEach((p, idx) => {
                const col = idx % 3, row = Math.floor(idx / 3), px = 1.6 + col * 3.1, pz = 0.5 + row * 3.2;
                const bed = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 2.6), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.95 }));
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
            worldGroup.add(create3DHuman({ name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, emotion: 'happy', quote: 'الأرض اللي تتعب فيها تردلك خير وبركة يا حبيبه.', pos: [2.5, 0, -2.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'happy', quote: 'بساعدك في المزرعة قبل ما أرجع مكتب محراب يا قمر!', pos: [4.8, 0, -2.2] }));
            worldGroup.add(create3DHuman({ name: FAMILY.son, shirtColor: '#16a34a', emotion: 'joy', quote: 'بصي يا ماما الزرع كبر إزاي!', pos: [6.8, 0, -2.0], scale: 0.8 }));
        } else if (sc === 'school') {
            camTargetPos.set(0, 4.4, 11.5); camTargetLook.set(0, 2.0, -1.5);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({ color: '#e7e5e4' })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(22, 7, 0.3), new THREE.MeshStandardMaterial({ color: '#fefce8' })); wall.position.set(0, 3.5, -5.5); worldGroup.add(wall);
            const board = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.0), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture(lesson) })); board.position.set(0, 3.6, -5.3); worldGroup.add(board);
            worldGroup.add(create3DHuman({ name: 'مستر ' + FAMILY.father, shirtColor: '#334155', beard: true, emotion: 'focused', pose: 'teach', quote: `ركزوا يا ولاد في درس ${lesson.title} عشان سهل ومضمون في الامتحان!`, pos: [-1.4, 0, -3.5] }));
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'happy', pose: 'coffee', quote: 'جبتلك القهوة والسندوتش يا بابا عشان ما تهبطش في الحصة!', pos: [1.8, 0, -3.0] }));
            for (let s = -4; s <= 4; s += 2) {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#b45309' })); desk.position.set(s, 0.45, 1.2); worldGroup.add(desk);
                const sName = s === -2 ? 'مصطفى' : (s === 2 ? 'عبد الرحمن' : '');
                worldGroup.add(create3DHuman({ name: sName, shirtColor: s % 4 === 0 ? '#0284c7' : '#059669', emotion: s === -2 ? 'bored' : 'focused', pose: 'study', quote: s === -2 ? 'يا حبيبه الحصة حلوة بس نفسي أروح ألعب كورة!' : 'فهمت المسألة يا مستر مجدي!', pos: [s, 0, 2.0], scale: 0.82, rotY: Math.PI }));
            }
        } else if (sc === 'travel') {
            camTargetPos.set(0, 4.2, 13.5); camTargetLook.set(0, 1.5, 0);
            const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshStandardMaterial({ color: '#16a34a' })); ground.rotation.x = -Math.PI / 2; worldGroup.add(ground);
            const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 7.5), new THREE.MeshStandardMaterial({ color: '#334155' })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 2.2); worldGroup.add(road);
            const pyrMat = new THREE.MeshStandardMaterial({ color: '#d97706' });
            const p1 = new THREE.Mesh(new THREE.ConeGeometry(5.5, 6.2, 4), pyrMat); p1.position.set(6, 3.1, -18); p1.rotation.y = Math.PI / 4; worldGroup.add(p1);
            const p2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 4.6, 4), pyrMat); p2.position.set(13, 2.3, -16); p2.rotation.y = Math.PI / 4; worldGroup.add(p2);
            const bus = create3DCar('#f8fafc', 0, 0, 2.8, true); worldGroup.add(bus);
            animatedObjects.push({ obj: bus, update: (t) => { bus.position.y = Math.sin(t * 14) * 0.04; } });
            for (let i = -18; i <= 18; i += 6) { const palm = create3DPalm(i, 0, -3.5, 1.1, season); worldGroup.add(palm); animatedObjects.push({ obj: palm, update: (t) => { palm.position.x = (((i - t * 8) % 36) + 54) % 36 - 18; } }); }
        } else if (sc === 'uni') {
            if (st.uniSubView === 'hall') {
                camTargetPos.set(0, 9.5, 16.5); camTargetLook.set(0, 2.8, -4.0);
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 28), new THREE.MeshStandardMaterial({ color: '#cbd5e1' })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
                const wb = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 4.4), new THREE.MeshBasicMaterial({ map: makeSignTexture('مدرج جامعة القاهرة — 200 طالب', '#ffffff', '#1e293b', st.stage === 'doctor' ? 'محاضرة د. حبيبه مجدي' : 'محاضرة البحث العلمي') }));
                wb.position.set(0, 5.4, -9.5); worldGroup.add(wb);
                if (st.stage === 'doctor') worldGroup.add(create3DHuman({ name: 'د. ' + FAMILY.heroine, isHeroine: true, whiteCoat: true, emotion: 'joy', pos: [0, 0, -7.2] }));
                else worldGroup.add(create3DHuman({ name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true, emotion: 'focused', pose: 'teach', pos: [0, 0, -7.2] }));
                const totalCrowd = 200;
                const bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 8), new THREE.MeshStandardMaterial({ color: '#1e3a8a' }), totalCrowd);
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
                if (st.stage !== 'doctor') worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'focused', pose: 'study', quote: 'بكتب كل كلمة ورا الدكتور عشان الامتياز إن شاء الله!', pos: [0, 0, -4.4], rotY: Math.PI }));
                [-3.4, -1.7, 1.7, 3.4].forEach((fx, i) => { const fr = FAMILY.friends[i]; worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, emotion: i === 2 ? 'bored' : 'happy', pose: 'study', quote: `يلا يا حبيبه نركز في المحاضرة عشان نجيب امتياز سوا!`, pos: [fx, 0, -4.4], rotY: Math.PI })); });
            } else {
                camTargetPos.set(0, 5.5, 17.0); camTargetLook.set(0, 3.0, -2.0);
                const plaza = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#e7e5e4' })); plaza.rotation.x = -Math.PI / 2; worldGroup.add(plaza);
                const base = new THREE.Mesh(new THREE.BoxGeometry(12, 4.4, 6), new THREE.MeshStandardMaterial({ color: '#fef3c7' })); base.position.set(-1.5, 2.2, -5.5); worldGroup.add(base);
                const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.4 })); dome.position.set(-1.5, 4.4, -5.5); worldGroup.add(dome);
                for (let c = -5.5; c <= 2.5; c += 1.6) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 12), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })); col.position.set(c, 2.1, -2.3); worldGroup.add(col); }
                const shop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 4.0), new THREE.MeshStandardMaterial({ color: '#92400e' })); shop.position.set(8.2, 1.6, -4.0); worldGroup.add(shop);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTexture('مكتبة المحاضرات', '#fef3c7', '#78350f') })); sgn.position.set(8.2, 2.7, -1.95); worldGroup.add(sgn);
                worldGroup.add(create3DPalm(-9.0, 0, -4.0, 1.25, season));
                worldGroup.add(create3DHuman({ name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: hEmo, pose: 'walk', quote: 'أحلى أيام في جامعة القاهرة مع صحابي!', pos: [-2.0, 0, 3.0], walkPath: { x0: -2.0, range: 2.0, speed: 0.6 } }));
                FAMILY.friends.forEach((fr, i) => worldGroup.add(create3DHuman({ name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, emotion: 'joy', quote: 'يا حبيبه يلا نجيب الملازم وندخل المدرج!', pos: [1.0 + i * 1.8, 0, 2.8] })));
            }
        } else if (sc === 'worship') {
            camTargetPos.set(0, 3.4, 8.2); camTargetLook.set(0, 1.5, -1.0);
            const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: '#78350f' })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
            const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), new THREE.MeshStandardMaterial({ color: '#134e4a' })); wall.position.set(0, 3.5, -4.5); worldGroup.add(wall);
            const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 4.2), new THREE.MeshStandardMaterial({ color: '#0d9488' })); rug.position.set(0, 0.03, 0.2); worldGroup.add(rug);
            const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.65, 8), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#fde047', emissiveIntensity: 0.9 })); lantern.position.set(-2.6, 3.2, -1.8); worldGroup.add(lantern);
            const lLight = new THREE.PointLight('#fde047', 1.8, 12); lLight.position.set(-2.6, 3.0, -1.5); worldGroup.add(lLight);
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, emotion: 'happy', pose: actType === 'worship' ? getPrayerPose(activeActivity.timer) : 'sit', quote: 'ألا بذكر الله تطمئن القلوب.. اللهم بارك لنا في أهلنا وبيتنا.', pos: [0, 0.05, 0.4], rotY: Math.PI, scale: 1.15 }));
        } else if (sc === 'outing') {
            const id = st.activeOutingId || 1, place = AYYAT_OUTINGS.find(o => o.id === id) || AYYAT_OUTINGS[0];
            camTargetPos.set(0, 4.8, 13.5); camTargetLook.set(0, 1.8, -1.0);
            if (id === 1 || id === 2) {
                const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.12, metalness: 0.55 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.1, -9); worldGroup.add(water);
                const walk = new THREE.Mesh(new THREE.BoxGeometry(60, 0.4, 9), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })); walk.position.set(0, 0.1, 4.5); worldGroup.add(walk);
                const boat = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1.0), new THREE.MeshStandardMaterial({ color: '#78350f' })); const sail = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 3), new THREE.MeshStandardMaterial({ color: '#fffbeb', side: THREE.DoubleSide })); sail.position.y = 1.9; boat.add(hull, sail); boat.position.set(-8, 0.2, -7); worldGroup.add(boat);
                animatedObjects.push({ obj: boat, update: (t) => { boat.position.x = ((t * 1.5) % 28) - 14; } });
                if (id === 2) { const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.85, 14), new THREE.MeshStandardMaterial({ color: '#92400e' })); tbl.position.set(0, 0.7, 2.8); worldGroup.add(tbl); }
            } else if (id === 4) {
                const sq = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })); sq.rotation.x = -Math.PI / 2; worldGroup.add(sq);
                const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.5, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8' })); basin.position.set(0, 0.25, -4); worldGroup.add(basin);
                const ob = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 0.9), new THREE.MeshStandardMaterial({ color: '#fef3c7' })); ob.position.set(0, 2.4, -4); worldGroup.add(ob);
            } else if (id === 5) {
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#15803d' })); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.2; worldGroup.add(fl);
                const deck = new THREE.Mesh(new THREE.BoxGeometry(50, 0.5, 7), new THREE.MeshStandardMaterial({ color: '#475569' })); deck.position.set(0, 0, 2.5); worldGroup.add(deck);
            } else if (id === 6 || id === 7 || id === 15) {
                const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 45), new THREE.MeshStandardMaterial({ color: '#22c55e' })); gr.rotation.x = -Math.PI / 2; worldGroup.add(gr);
                worldGroup.add(create3DPalm(-6, 0, -4, 1.25, season), create3DPalm(6, 0, -4, 1.3, season), create3DPalm(-2, 0, -7, 1.15, season));
            } else {
                const fl = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })); fl.rotation.x = -Math.PI / 2; worldGroup.add(fl);
                const bld = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 5), new THREE.MeshStandardMaterial({ color: '#fef3c7' })); bld.position.set(0, 2.3, -4.5); worldGroup.add(bld);
                const sgn = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.0), new THREE.MeshBasicMaterial({ map: makeSignTexture(place.name, '#9a3412', '#fef08a') })); sgn.position.set(0, 3.6, -1.95); worldGroup.add(sgn);
            }
            const cp = (id === 2 || id === 8 || id === 14) ? 'sit' : 'walk';
            worldGroup.add(create3DHuman({ name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), emotion: 'joy', pose: cp, quote: place.quote, pos: [-1.1, 0.25, 2.8], scale: 1.08 }));
            worldGroup.add(create3DHuman({ name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'love', pose: id === 2 ? 'reconcile' : cp, quote: 'أحلى خروجة في الدنيا طول ما إنتِ جنبي يا حبيبه!', pos: [1.1, 0.25, 2.8], scale: 1.08 }));
        }
    }

    function updateLighting(mins, weatherIdx) {
        if (!scene || !sunLight) return;
        const season = typeof getCurrentSeason === 'function' ? getCurrentSeason().id : 'summer';
        const isNight = mins < 330 || mins >= 1140;
        const isSunset = (mins >= 1050 && mins < 1155) || (mins >= 320 && mins < 430);
        const sunP = Math.max(0, Math.min(1, (mins - 330) / 810));

        let skyHex = season === 'winter' ? '#94a3b8' : (season === 'autumn' ? '#fed7aa' : '#7dd3fc');
        let fogHex = season === 'winter' ? '#cbd5e1' : '#bae6fd';
        let sunCol = '#fffbeb', sunInt = season === 'summer' ? 1.5 : 1.25, ambInt = 0.65;

        if (isNight) { skyHex = '#0f172a'; fogHex = '#1e293b'; sunCol = '#93c5fd'; sunInt = 0.35; ambInt = 0.32; }
        else if (isSunset) { skyHex = '#fb923c'; fogHex = '#fdba74'; sunCol = '#fed7aa'; sunInt = 1.1; ambInt = 0.55; }

        if (state.activeScene === 'worship' || state.activeScene === 'mosque') { skyHex = '#064e3b'; fogHex = '#065f46'; sunInt = 1.0; ambInt = 0.78; }
        else if (state.activeScene === 'mihrab') { skyHex = '#0f172a'; fogHex = '#1e293b'; sunInt = 1.1; ambInt = 0.85; }
        else if (state.activeScene === 'school' || (state.activeScene === 'uni' && state.uniSubView === 'hall')) { skyHex = '#e2e8f0'; fogHex = '#e2e8f0'; sunInt = 1.1; ambInt = 0.85; }

        scene.background = new THREE.Color(skyHex);
        scene.fog = new THREE.FogExp2(fogHex, 0.013);
        sunLight.color.set(sunCol); sunLight.intensity = sunInt; ambLight.intensity = ambInt;
        sunLight.position.set(Math.cos(sunP * Math.PI) * 18, Math.max(4, Math.sin(sunP * Math.PI) * 20), 10);

        const isOutdoor = !['house', 'school', 'worship', 'mosque', 'mihrab'].includes(state.activeScene) && !(state.activeScene === 'uni' && state.uniSubView === 'hall');
        if (starsMesh) starsMesh.visible = isNight && isOutdoor;
        if (rainMesh) {
            rainMesh.visible = weatherIdx === 3 && isOutdoor;
            if (rainMesh.visible) { rainMesh.position.y -= 0.4; if (rainMesh.position.y < -6) rainMesh.position.y = 6; }
        }
        if (autumnLeavesMesh) {
            autumnLeavesMesh.visible = season === 'autumn' && isOutdoor;
            if (autumnLeavesMesh.visible) { autumnLeavesMesh.position.y -= 0.04; if (autumnLeavesMesh.position.y < -5) autumnLeavesMesh.position.y = 6; }
        }
    }

    function init(canvasEl) {
        if (typeof THREE === 'undefined' || !canvasEl) return false;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
            renderer.outputEncoding = THREE.sRGBEncoding;

            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(46, 2, 0.1, 140);
            camera.position.set(0, 6, 16);

            hemiLight = new THREE.HemisphereLight('#ffffff', '#78350f', 0.55); scene.add(hemiLight);
            ambLight = new THREE.AmbientLight('#ffffff', 0.55); scene.add(ambLight);
            sunLight = new THREE.DirectionalLight('#fffbeb', 1.3);
            sunLight.position.set(10, 18, 10); sunLight.castShadow = true;
            sunLight.shadow.mapSize.width = 1024; sunLight.shadow.mapSize.height = 1024;
            const d = 18; sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d; sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
            scene.add(sunLight);

            worldGroup = new THREE.Group(); scene.add(worldGroup);

            const starGeo = new THREE.BufferGeometry(), starPos = [];
            for (let i = 0; i < 180; i++) starPos.push((Math.random() - 0.5) * 90, 10 + Math.random() * 25, -20 - Math.random() * 30);
            starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
            starsMesh = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fef9c3', size: 0.35 })); scene.add(starsMesh);

            const rainGeo = new THREE.BufferGeometry(), rainPos = [];
            for (let i = 0; i < 320; i++) rainPos.push((Math.random() - 0.5) * 34, Math.random() * 18, (Math.random() - 0.5) * 26);
            rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rainPos, 3));
            rainMesh = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#e0f2fe', size: 0.18, transparent: true, opacity: 0.78 })); scene.add(rainMesh);

            const leafGeo = new THREE.BufferGeometry(), leafPos = [];
            for (let i = 0; i < 120; i++) leafPos.push((Math.random() - 0.5) * 30, Math.random() * 14, (Math.random() - 0.5) * 22);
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

            // Click-to-Zoom on ANY Character + Interactive 3D Objects!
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
        const buildKey = [
            st.activeScene, st.uniSubView, st.activeOutingId, st.outfitId, st.stage, seasonId,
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
        updateLighting(st.timeMinutes, st.weatherIdx);
        animate3DHumans(t);
        animatedPalms.forEach(p => { p.crown.rotation.z = Math.sin(t * 1.6 + p.seed) * 0.07; });
        animatedObjects.forEach(a => a.update(t));

        // Smooth Camera: Zoom Close-Up on Clicked Character OR Standard Scene Orbit!
        if (zoomChar && zoomChar.root) {
            const p = zoomChar.root.position;
            const desiredPos = new THREE.Vector3(p.x, p.y + 1.95, p.z + 2.85);
            const desiredLook = new THREE.Vector3(p.x, p.y + 1.75, p.z);
            camera.position.lerp(desiredPos, 0.12);
            camCurrentLook.lerp(desiredLook, 0.12);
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

    return { init, resize, render, resetZoom };
})();
