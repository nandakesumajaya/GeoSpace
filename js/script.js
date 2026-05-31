
        /* =========================
           JAVASCRIPT SECTION: NAVIGATION + EXPLORATION 3D
           ========================= */
        const shapeData = {
            cube: {
                name: 'Kubus',
                icon: '🎲',
                description: 'Kubus adalah bangun ruang yang memiliki enam sisi berbentuk persegi sama besar.',
                faces: 6,
                edges: 12,
                vertices: 8,
                examples: 'Dadu, rubik, kotak kado berbentuk persegi.',
                net: 'Jaring-jaring kubus tersusun dari 6 persegi yang dapat dilipat menjadi kubus.',
                geometry: () => new THREE.BoxGeometry(2, 2, 2)
            },
            cuboid: {
                name: 'Balok',
                icon: '📦',
                description: 'Balok memiliki tiga pasang sisi berbentuk persegi panjang yang saling berhadapan.',
                faces: 6,
                edges: 12,
                vertices: 8,
                examples: 'Kotak sepatu, lemari, buku tebal, kardus.',
                net: 'Jaring-jaring balok tersusun dari 6 persegi panjang dengan pasangan ukuran yang sama.',
                geometry: () => new THREE.BoxGeometry(2.5, 1.5, 1)
            },
            prism: {
                name: 'Prisma',
                icon: '🏕️',
                description: 'Prisma memiliki dua sisi alas dan tutup yang sejajar serta kongruen.',
                faces: 5,
                edges: 9,
                vertices: 6,
                examples: 'Tenda pramuka, atap rumah prisma, cokelat kemasan segitiga.',
                net: 'Jaring-jaring prisma segitiga terdiri dari dua segitiga dan tiga persegi panjang.',
                geometry: () => new THREE.CylinderGeometry(1, 1, 2, 3)
            },
            pyramid: {
                name: 'Limas',
                icon: '🏛️',
                description: 'Limas memiliki alas dan sisi tegak berbentuk segitiga yang bertemu di satu puncak.',
                faces: 5,
                edges: 8,
                vertices: 5,
                examples: 'Piramida, atap gazebo, hiasan meja berbentuk limas.',
                net: 'Jaring-jaring limas segiempat terdiri dari satu persegi dan empat segitiga.',
                geometry: () => new THREE.ConeGeometry(1.5, 2, 4)
            },
            cylinder: {
                name: 'Tabung',
                icon: '🥫',
                description: 'Tabung memiliki dua sisi lingkaran sejajar dan satu sisi lengkung.',
                faces: 3,
                edges: 2,
                vertices: 0,
                examples: 'Kaleng minuman, drum, gelas silinder, pipa.',
                net: 'Jaring-jaring tabung terdiri dari dua lingkaran dan satu persegi panjang sebagai selimut.',
                geometry: () => new THREE.CylinderGeometry(1, 1, 2, 32)
            },
            cone: {
                name: 'Kerucut',
                icon: '🔺',
                description: 'Kerucut memiliki alas berbentuk lingkaran, satu sisi lengkung, dan satu titik puncak.',
                faces: 2,
                edges: 1,
                vertices: 1,
                examples: 'Topi ulang tahun, cone es krim, corong.',
                net: 'Jaring-jaring kerucut terdiri dari satu lingkaran dan satu juring lingkaran.',
                geometry: () => new THREE.ConeGeometry(1.5, 2, 32)
            }
        };

        const colorMap = {
            '#38bdf8': 0x38bdf8,
            '#a855f7': 0xa855f7,
            '#ec4899': 0xec4899,
            '#22c55e': 0x22c55e,
            '#facc15': 0xfacc15,
            '#ef4444': 0xef4444
        };

        let scene, camera, renderer, controls, currentShape, xrayOutline, currentShapeName = 'cube';
        let currentMaterial, autoRotate = false, viewMode = 'solid', currentColor = '#38bdf8';

        function showSection(sectionId) {
            ['landingPage', 'explorationPage', 'abilityPage'].forEach(id => {
                document.getElementById(id).classList.toggle('hidden-section', id !== sectionId);
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (sectionId === 'explorationPage') setTimeout(refreshExplorationScene, 120);
        }

        function initThreeJS() {
            const container = document.getElementById('hologramScene');
            const rect = container.getBoundingClientRect();
            const width = rect.width || container.clientWidth || 900;
            const height = rect.height || container.clientHeight || 520;
            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
            camera.position.set(3.2, 2.4, 4.2);

            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.setSize(width, height);
            container.innerHTML = '';
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.enableZoom = true;
            controls.enablePan = false;

            scene.add(new THREE.AmbientLight(0x8ec5ff, 0.7));
            const pointLight = new THREE.PointLight(0x67e8f9, 1.4);
            pointLight.position.set(4, 5, 4);
            scene.add(pointLight);
            const backLight = new THREE.PointLight(0xa855f7, 0.45);
            backLight.position.set(-4, 2, -3);
            scene.add(backLight);

            createShape('cube');
            animate();
        }

        function refreshExplorationScene() {
            if (!renderer || !scene || !camera) initThreeJS();
            resizeRenderer();
            if (!currentShape) createShape(currentShapeName);
            if (renderer && scene && camera) renderer.render(scene, camera);
        }

        function createShape(shapeName) {
            if (currentShape) {
                removeXrayOutline();
                scene.remove(currentShape);
                currentShape.geometry.dispose();
                currentShape.material.dispose();
            }

            const data = shapeData[shapeName];
            currentMaterial = new THREE.MeshBasicMaterial({
                color: colorMap[currentColor],
                transparent: viewMode === 'xray',
                opacity: viewMode === 'xray' ? 0.32 : 0.82,
                wireframe: viewMode === 'wireframe',
                side: THREE.DoubleSide
            });
            currentShape = new THREE.Mesh(data.geometry(), currentMaterial);
            currentShape.rotation.set(0.22, 0.35, 0);
            scene.add(currentShape);
            applyViewMode();
        }

        function changeShape(shapeName) {
            currentShapeName = shapeName;
            createShape(shapeName);
            updateShapeInfo(shapeName);
            renderNetPattern(shapeName);
            document.querySelectorAll('.shape-card').forEach(card => card.classList.toggle('active', card.dataset.shape === shapeName));
        }

        function changeColor(color) {
            currentColor = color;
            if (currentMaterial) {
                currentMaterial.color.setHex(colorMap[color]);
            }
            document.querySelectorAll('.color-button').forEach(button => button.classList.toggle('active', button.dataset.color === color));
        }

        function changeViewMode(mode) {
            viewMode = mode;
            applyViewMode();
            document.querySelectorAll('[data-mode]').forEach(button => button.classList.toggle('active', button.dataset.mode === mode));
        }

        function applyViewMode() {
            if (!currentMaterial || !currentShape) return;
            removeXrayOutline();
            if (currentMaterial) {
                currentMaterial.wireframe = viewMode === 'wireframe';
                currentMaterial.transparent = viewMode === 'xray';
                currentMaterial.opacity = viewMode === 'xray' ? 0.22 : 0.82;
                currentMaterial.depthWrite = viewMode !== 'xray';
                currentMaterial.blending = viewMode === 'xray' ? THREE.AdditiveBlending : THREE.NormalBlending;
                currentMaterial.needsUpdate = true;
            }
            if (viewMode === 'xray') addXrayOutline();
        }

        function addXrayOutline() {
            if (!currentShape) return;
            const edges = new THREE.EdgesGeometry(currentShape.geometry);
            const lineMaterial = new THREE.LineBasicMaterial({
                color: 0xbfefff,
                transparent: true,
                opacity: 0.95
            });
            xrayOutline = new THREE.LineSegments(edges, lineMaterial);
            currentShape.add(xrayOutline);
        }

        function removeXrayOutline() {
            if (!xrayOutline) return;
            if (currentShape) currentShape.remove(xrayOutline);
            xrayOutline.geometry.dispose();
            xrayOutline.material.dispose();
            xrayOutline = null;
        }

        function rotateShape(direction) {
            if (!currentShape) return;
            const step = Math.PI / 12;
            if (direction === 'left') currentShape.rotation.y -= step;
            if (direction === 'right') currentShape.rotation.y += step;
            if (direction === 'up') currentShape.rotation.x -= step;
            if (direction === 'down') currentShape.rotation.x += step;
        }

        function resetView() {
            if (currentShape) currentShape.rotation.set(0.22, 0.35, 0);
            camera.position.set(3.2, 2.4, 4.2);
            controls.target.set(0, 0, 0);
            controls.update();
        }

        function toggleAutoRotate() {
            autoRotate = !autoRotate;
            document.getElementById('autoRotateBtn').textContent = autoRotate ? 'Hentikan Rotasi' : 'Putar Otomatis';
            document.getElementById('autoRotateBtn').classList.toggle('active', autoRotate);
        }

        function animate() {
            requestAnimationFrame(animate);
            if (currentShape && autoRotate) currentShape.rotation.y += 0.012;
            if (controls) controls.update();
            if (renderer && scene && camera) renderer.render(scene, camera);
        }

        function resizeRenderer() {
            const container = document.getElementById('hologramScene');
            if (!renderer || !camera || !container) return;
            const rect = container.getBoundingClientRect();
            if (rect.width === 0) return;
            renderer.setSize(rect.width, rect.height);
            camera.aspect = rect.width / rect.height;
            camera.updateProjectionMatrix();
        }

        function renderNetPattern(shapeName) {
            const data = shapeData[shapeName];
            document.getElementById('netDescription').textContent = data.net;
            const pattern = {
                cube: '<div class="net-grid" style="grid-template-columns:repeat(4,54px)"><div class="net-cell empty"></div><div class="net-cell">sisi</div><div class="net-cell empty"></div><div class="net-cell empty"></div><div class="net-cell">sisi</div><div class="net-cell">sisi</div><div class="net-cell">sisi</div><div class="net-cell">sisi</div><div class="net-cell empty"></div><div class="net-cell">sisi</div><div class="net-cell empty"></div><div class="net-cell empty"></div></div>',
                cuboid: '<div class="net-grid" style="grid-template-columns:repeat(4,64px)"><div class="net-cell empty"></div><div class="net-cell" style="width:64px">atas</div><div class="net-cell empty"></div><div class="net-cell empty"></div><div class="net-cell" style="width:64px">kiri</div><div class="net-cell" style="width:64px">depan</div><div class="net-cell" style="width:64px">kanan</div><div class="net-cell" style="width:64px">belakang</div><div class="net-cell empty"></div><div class="net-cell" style="width:64px">bawah</div><div class="net-cell empty"></div><div class="net-cell empty"></div></div>',
                prism: '<div class="net-grid" style="grid-template-columns:repeat(5,64px);align-items:center"><div class="net-triangle"></div><div class="net-cell" style="width:64px">selimut</div><div class="net-cell" style="width:64px">selimut</div><div class="net-cell" style="width:64px">selimut</div><div class="net-triangle"></div></div>',
                pyramid: '<div class="net-grid" style="grid-template-columns:repeat(3,64px);align-items:center"><div class="net-cell empty"></div><div class="net-triangle"></div><div class="net-cell empty"></div><div class="net-triangle"></div><div class="net-cell" style="width:64px;height:64px">alas</div><div class="net-triangle"></div><div class="net-cell empty"></div><div class="net-triangle"></div><div class="net-cell empty"></div></div>',
                cylinder: '<div class="net-grid" style="grid-template-columns:repeat(3,86px);align-items:center"><div class="net-cell net-circle" style="width:74px;height:74px">alas</div><div class="net-cell" style="width:86px;height:118px">selimut</div><div class="net-cell net-circle" style="width:74px;height:74px">tutup</div></div>',
                cone: '<div class="net-grid" style="grid-template-columns:repeat(2,116px);align-items:center"><div class="net-cell net-circle" style="width:74px;height:74px">alas</div><div class="net-cell" style="width:116px;height:88px;border-radius:88px 88px 12px 12px">juring</div></div>'
            };
            document.getElementById('netPattern').innerHTML = pattern[shapeName];
        }

        function updateShapeInfo(shapeName) {
            const data = shapeData[shapeName];
            document.getElementById('shapeTitle').textContent = data.name;
            document.getElementById('shapeDescription').textContent = data.description;
            document.getElementById('shapeFaces').textContent = data.faces;
            document.getElementById('shapeEdges').textContent = data.edges;
            document.getElementById('shapeVertices').textContent = data.vertices;
            document.getElementById('shapeExamples').textContent = data.examples;
        }

        function buildShapeCards() {
            const holder = document.getElementById('shapeCards');
            holder.innerHTML = Object.entries(shapeData).map(([key, item]) => `
                <button class="shape-card text-center ${key === currentShapeName ? 'active' : ''}" data-shape="${key}">
                    ${explorationShapeIcon(key)}
                    <strong>${item.name}</strong>
                </button>
            `).join('');
            holder.querySelectorAll('.shape-card').forEach(card => card.addEventListener('click', () => changeShape(card.dataset.shape)));
        }

        function explorationShapeIcon(shapeKey) {
            const visualMap = {
                cube: 'kubus',
                cuboid: 'balok',
                prism: 'prisma',
                pyramid: 'limas',
                cylinder: 'tabung',
                cone: 'kerucut'
            };
            return `<div class="spatial-visual">${explorationShapeSvg(visualMap[shapeKey] || 'kubus')}</div>`;
        }

        function explorationShapeSvg(shapeId) {
            const svgMap = {
                kubus: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge top-blue" points="38,34 70,16 102,34 70,53"></polygon>
                        <polygon class="edge front-blue" points="38,34 70,53 70,90 38,70"></polygon>
                        <polygon class="edge side-blue" points="70,53 102,34 102,70 70,90"></polygon>
                        <path class="soft-edge" d="M70 16v37M38 34v36M102 34v36"></path>
                    </svg>
                `,
                balok: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge top-blue" points="24,40 72,18 118,35 70,60"></polygon>
                        <polygon class="edge front-blue" points="24,40 70,60 70,88 24,68"></polygon>
                        <polygon class="edge side-blue" points="70,60 118,35 118,63 70,88"></polygon>
                        <path class="soft-edge" d="M72 18 70 60M24 40v28M118 35v28"></path>
                    </svg>
                `,
                prisma: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge front-blue" points="28,82 54,30 80,82"></polygon>
                        <polygon class="edge side-blue" points="80,82 54,30 102,42 118,88"></polygon>
                        <polygon class="edge top-blue" points="54,30 102,42 118,88 80,82"></polygon>
                        <path class="soft-edge" d="M28 82h52M54 30l48 12M80 82l38 6"></path>
                    </svg>
                `,
                limas: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge front-blue" points="70,14 30,82 70,96"></polygon>
                        <polygon class="edge side-blue" points="70,14 70,96 110,82"></polygon>
                        <polygon class="edge top-blue" points="30,82 70,96 110,82 70,68"></polygon>
                        <path class="soft-edge" d="M70 14 70 68M30 82l40-14 40 14"></path>
                    </svg>
                `,
                tabung: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <path class="edge front-blue" d="M40 30 C40 16 100 16 100 30 L100 78 C100 92 40 92 40 78 Z"></path>
                        <ellipse class="edge top-blue" cx="70" cy="30" rx="30" ry="13"></ellipse>
                        <ellipse class="edge side-blue" cx="70" cy="78" rx="30" ry="13"></ellipse>
                        <path class="soft-edge" d="M40 30v48M100 30v48M40 78C40 66 100 66 100 78"></path>
                    </svg>
                `,
                kerucut: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <path class="edge front-blue" d="M70 14 L34 78 C44 94 96 94 106 78 Z"></path>
                        <path class="edge side-blue" d="M70 14 L106 78 C92 86 48 86 34 78 Z" opacity="0.72"></path>
                        <ellipse class="edge top-blue" cx="70" cy="78" rx="36" ry="13"></ellipse>
                        <path class="soft-edge" d="M34 78C44 66 96 66 106 78M70 14v64"></path>
                    </svg>
                `
            };
            return svgMap[shapeId] || svgMap.kubus;
        }

        const teamPhotoModal = document.getElementById('teamPhotoModal');
        const teamPhotoPreview = document.getElementById('teamPhotoPreview');
        const teamPhotoClose = document.getElementById('teamPhotoClose');
        const photoButtons = [
            { button: document.getElementById('mentorPhotoBtn'), src: 'mentor.jpeg', alt: 'I Wayan Januariawan, S.Pd., M.Si', rotated: false },
            { button: document.getElementById('nandaPhotoBtn'), src: 'Foto Nanda Kesumajaya.JPG', alt: 'I Made Nanda Kesumajaya', rotated: false },
            { button: document.getElementById('memberPhotoBtn'), src: 'foto Joe Hans (1).jpg', alt: 'Kadek Joe Devara', rotated: false }
        ];
        if (teamPhotoModal && teamPhotoPreview && teamPhotoClose) {
            const openTeamPhoto = photo => {
                teamPhotoPreview.src = photo.src;
                teamPhotoPreview.alt = photo.alt;
                teamPhotoModal.classList.add('active');
                teamPhotoModal.setAttribute('aria-hidden', 'false');
            };
            const closeTeamPhoto = () => {
                teamPhotoModal.classList.remove('active');
                teamPhotoModal.setAttribute('aria-hidden', 'true');
            };
            photoButtons.forEach(photo => {
                if (photo.button) photo.button.addEventListener('click', () => openTeamPhoto(photo));
            });
            teamPhotoClose.addEventListener('click', closeTeamPhoto);
            teamPhotoModal.addEventListener('click', event => {
                if (event.target === teamPhotoModal) closeTeamPhoto();
            });
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape') {
                    closeTeamPhoto();
                    if (typeof closeQuizIntro === 'function') closeQuizIntro();
                }
            });
        }

        const quizIntroModal = document.getElementById('quizIntroModal');
        const quizIntroClose = document.getElementById('quizIntroClose');
        const quizIntroStartBtn = document.getElementById('quizIntroStartBtn');
        const quizIntroCancelBtn = document.getElementById('quizIntroCancelBtn');
        function openQuizIntro() {
            quizIntroModal.classList.add('active');
            quizIntroModal.setAttribute('aria-hidden', 'false');
        }
        function closeQuizIntro() {
            quizIntroModal.classList.remove('active');
            quizIntroModal.setAttribute('aria-hidden', 'true');
        }
        function startActiveRecallQuiz() {
            closeQuizIntro();
            abilityState.quizHost = 'explorationQuizPanel';
            abilityState.quizSession = 1;
            abilityState.quizIndex = 0;
            document.getElementById('explorationQuizPanel').classList.remove('hidden-section');
            renderQuizGame();
            document.getElementById('explorationQuizPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (quizIntroModal && quizIntroClose && quizIntroStartBtn && quizIntroCancelBtn) {
            quizIntroClose.addEventListener('click', closeQuizIntro);
            quizIntroCancelBtn.addEventListener('click', closeQuizIntro);
            quizIntroStartBtn.addEventListener('click', startActiveRecallQuiz);
            quizIntroModal.addEventListener('click', event => {
                if (event.target === quizIntroModal) closeQuizIntro();
            });
        }

        document.getElementById('goExploreBtn').addEventListener('click', () => showSection('explorationPage'));
        document.getElementById('backHomeBtn').addEventListener('click', () => showSection('landingPage'));
        document.getElementById('goAbilityBtn').addEventListener('click', () => {
            resetAbilityHome();
            showSection('abilityPage');
        });
        document.getElementById('goQuizBtn').addEventListener('click', openQuizIntro);
        document.getElementById('backExploreBtn').addEventListener('click', () => showSection('explorationPage'));
        document.getElementById('resetViewBtn').addEventListener('click', resetView);
        document.getElementById('autoRotateBtn').addEventListener('click', toggleAutoRotate);
        document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => changeViewMode(button.dataset.mode)));
        document.querySelectorAll('.color-button').forEach(button => button.addEventListener('click', () => changeColor(button.dataset.color)));
        document.querySelectorAll('[data-rotate]').forEach(button => button.addEventListener('click', () => rotateShape(button.dataset.rotate)));
        window.addEventListener('resize', resizeRenderer);

        buildShapeCards();
        updateShapeInfo('cube');
        renderNetPattern('cube');
        window.addEventListener('load', initThreeJS);
    


        /* =========================
           JAVASCRIPT SECTION: VISUOSPATIAL GAMES + QUIZ
           ========================= */
        const abilityState = {
            score: 0,
            activeGame: null,
            memoryTarget: [],
            memorySelected: [],
            countdownTimer: null,
            memoryEndTimer: null,
            rotationQuestion: null,
            rotationSelected: '',
            lastRotationIndex: -1,
            lastRotationShape: '',
            rotationShapeTurn: 0,
            rotationNumber: 0,
            quizIndex: 0,
            quizSession: 1,
            quizSelected: '',
            quizHost: 'gamePanel',
            netTarget: 'cube',
            netChallenge: null,
            draggedPieceId: ''
        };

        const gameShapes = [
            { id: 'kubus', label: 'Kubus', icon: '🎲' },
            { id: 'balok', label: 'Balok', icon: '📦' },
            { id: 'prisma', label: 'Prisma', icon: '🏕️' },
            { id: 'limas', label: 'Limas', icon: '🏛️' },
            { id: 'tabung', label: 'Tabung', icon: '🥫' },
            { id: 'kerucut', label: 'Kerucut', icon: '🔺' }
        ];

        const memoryCombos = [
            ['kubus', 'balok', 'prisma'], ['kubus', 'limas', 'tabung'], ['kubus', 'kerucut', 'prisma'],
            ['balok', 'limas', 'kerucut'], ['balok', 'tabung', 'prisma'], ['prisma', 'limas', 'tabung'],
            ['prisma', 'kerucut', 'kubus'], ['limas', 'tabung', 'balok'], ['tabung', 'kerucut', 'kubus'],
            ['kerucut', 'balok', 'prisma'], ['kubus', 'balok', 'tabung'], ['limas', 'kerucut', 'tabung'],
            ['kubus', 'limas', 'kerucut'], ['balok', 'tabung', 'kerucut'], ['prisma', 'kubus', 'tabung'],
            ['limas', 'balok', 'prisma'], ['tabung', 'limas', 'kubus'], ['kerucut', 'prisma', 'tabung'],
            ['balok', 'kubus', 'limas'], ['prisma', 'balok', 'kerucut'], ['tabung', 'kubus', 'limas']
        ];

        const rotationQuestions = [
            { initial: 'front', instruction: 'Diputar 90° ke kanan', arrow: '↻', answer: 'right', explanation: 'Karena diputar 90° ke kanan, sisi depan berpindah ke kanan.' },
            { initial: 'front', instruction: 'Diputar 90° ke kiri', arrow: '↺', answer: 'left', explanation: 'Karena diputar 90° ke kiri, sisi depan berpindah ke kiri.' },
            { initial: 'front', instruction: 'Diputar ke atas', arrow: '⤴', answer: 'top', explanation: 'Saat kubus diputar ke atas, sisi depan bergerak menjadi sisi atas.' },
            { initial: 'front', instruction: 'Diputar ke bawah', arrow: '⤵', answer: 'bottom', explanation: 'Saat kubus diputar ke bawah, sisi depan bergerak menjadi sisi bawah.' },
            { initial: 'right', instruction: 'Diputar 90° ke kiri', arrow: '↺', answer: 'front', explanation: 'Sisi kanan bergerak ke depan ketika kubus diputar 90° ke kiri.' },
            { initial: 'left', instruction: 'Diputar 90° ke kanan', arrow: '↻', answer: 'front', explanation: 'Sisi kiri bergerak ke depan ketika kubus diputar 90° ke kanan.' },
            { initial: 'top', instruction: 'Diputar ke bawah', arrow: '⤵', answer: 'front', explanation: 'Sisi atas turun menuju posisi depan.' },
            { initial: 'bottom', instruction: 'Diputar ke atas', arrow: '⤴', answer: 'front', explanation: 'Sisi bawah naik menuju posisi depan.' },
            { initial: 'front', instruction: 'Diputar 180°', arrow: '⟳', answer: 'back', explanation: 'Rotasi 180° membuat sisi depan berpindah ke belakang.' },
            { initial: 'back', instruction: 'Diputar 180°', arrow: '⟳', answer: 'front', explanation: 'Rotasi 180° membuat sisi belakang berpindah ke depan.' },
            { initial: 'right', instruction: 'Diputar 180°', arrow: '⟳', answer: 'left', explanation: 'Rotasi 180° menukar posisi kanan dan kiri.' },
            { initial: 'left', instruction: 'Diputar 180°', arrow: '⟲', answer: 'right', explanation: 'Rotasi 180° menukar posisi kiri dan kanan.' },
            { initial: 'top', instruction: 'Diputar 180° vertikal', arrow: '⟳', answer: 'bottom', explanation: 'Rotasi vertikal 180° menukar sisi atas dan bawah.' },
            { initial: 'bottom', instruction: 'Diputar 180° vertikal', arrow: '⟳', answer: 'top', explanation: 'Rotasi vertikal 180° menukar sisi bawah dan atas.' },
            { initial: 'right', instruction: 'Diputar ke atas', arrow: '⤴', answer: 'right', explanation: 'Rotasi ke atas tidak mengubah posisi sisi kanan terhadap kanan-kiri kubus.' },
            { initial: 'left', instruction: 'Diputar ke bawah', arrow: '⤵', answer: 'left', explanation: 'Rotasi ke bawah tidak mengubah posisi sisi kiri terhadap kanan-kiri kubus.' },
            { initial: 'top', instruction: 'Diputar 90° ke kanan', arrow: '↻', answer: 'top', explanation: 'Rotasi ke kanan tidak mengubah sisi yang berada di atas.' },
            { initial: 'bottom', instruction: 'Diputar 90° ke kiri', arrow: '↺', answer: 'bottom', explanation: 'Rotasi ke kiri tidak mengubah sisi yang berada di bawah.' },
            { initial: 'back', instruction: 'Diputar 90° ke kanan', arrow: '↻', answer: 'left', explanation: 'Saat sisi belakang diputar ke kanan, posisinya bergerak ke kiri dari sudut pandang baru.' },
            { initial: 'back', instruction: 'Diputar 90° ke kiri', arrow: '↺', answer: 'right', explanation: 'Saat sisi belakang diputar ke kiri, posisinya bergerak ke kanan dari sudut pandang baru.' },
            { shape: 'cuboid', initial: 'front', instruction: 'Balok diputar 90° ke kanan', arrow: '↻', answer: 'right', explanation: 'Pada balok, sisi depan berpindah ke kanan saat diputar 90° ke kanan.' },
            { shape: 'cuboid', initial: 'right', instruction: 'Balok diputar 90° ke kiri', arrow: '↺', answer: 'front', explanation: 'Sisi kanan balok berpindah ke depan saat diputar 90° ke kiri.' },
            { shape: 'prism', initial: 'front', instruction: 'Prisma diputar ke atas', arrow: '⤴', answer: 'top', explanation: 'Bagian depan prisma bergerak ke atas ketika diputar ke atas.' },
            { shape: 'prism', initial: 'top', instruction: 'Prisma diputar ke bawah', arrow: '⤵', answer: 'front', explanation: 'Bagian atas prisma turun menuju depan.' },
            { shape: 'pyramid', initial: 'front', instruction: 'Limas diputar 90° ke kiri', arrow: '↺', answer: 'left', explanation: 'Sisi depan limas berpindah ke kiri saat diputar 90° ke kiri.' },
            { shape: 'pyramid', initial: 'left', instruction: 'Limas diputar 90° ke kanan', arrow: '↻', answer: 'front', explanation: 'Sisi kiri limas kembali ke depan saat diputar 90° ke kanan.' },
            { shape: 'cylinder', initial: 'front', instruction: 'Tabung diputar 180°', arrow: '⟳', answer: 'back', explanation: 'Bagian depan tabung berpindah ke belakang setelah rotasi 180°.' },
            { shape: 'cylinder', initial: 'top', instruction: 'Tabung diputar ke bawah', arrow: '⤵', answer: 'front', explanation: 'Bagian atas tabung dapat bergerak ke depan saat diputar ke bawah.' },
            { shape: 'cone', initial: 'front', instruction: 'Kerucut diputar 90° ke kanan', arrow: '↻', answer: 'right', explanation: 'Bagian depan kerucut berpindah ke kanan saat diputar 90° ke kanan.' },
            { shape: 'cone', initial: 'bottom', instruction: 'Kerucut diputar ke atas', arrow: '⤴', answer: 'front', explanation: 'Bagian bawah kerucut bergerak menuju depan saat diputar ke atas.' }
        ];

        const orientationLabels = {
            front: 'sisi biru di depan',
            right: 'sisi biru di kanan',
            left: 'sisi biru di kiri',
            top: 'sisi biru di atas',
            bottom: 'sisi biru di bawah',
            back: 'sisi biru di belakang'
        };

        const rotationShapeMeta = {
            cube: { label: 'Kubus' },
            cuboid: { label: 'Balok' },
            prism: { label: 'Prisma' },
            pyramid: { label: 'Limas' },
            cylinder: { label: 'Tabung' },
            cone: { label: 'Kerucut' }
        };

        const rotationShapeCycle = ['cube', 'cuboid', 'prism', 'pyramid', 'cylinder', 'cone'];

        const rotationOptionPools = {
            prism: ['front', 'right', 'top']
        };

        const builderChallenges = [
            { target: 'cube', explanation: 'Pola benar kubus: 1 sisi di atas pusat, 4 sisi berjajar di tengah, dan 1 sisi di bawah pusat.' },
            { target: 'cuboid', explanation: 'Pola benar balok: 1 sisi di atas pusat, 4 sisi berjajar di tengah, dan 1 sisi di bawah pusat.' },
            { target: 'prism', explanation: 'Pola benar prisma: dua segitiga sebagai alas dan tutup, lalu tiga selimut prisma berjajar di tengah.' },
            { target: 'pyramid', explanation: 'Pola benar limas: alas limas berada di tengah, lalu empat sisi limas menempel di atas, bawah, kiri, dan kanan alas.' },
            { target: 'cylinder', explanation: 'Pola benar tabung: alas lingkaran, selimut tabung, dan tutup lingkaran tersusun berjajar.' },
            { target: 'cone', explanation: 'Pola benar kerucut: selimut kerucut dipasangkan dengan satu alas lingkaran.' }
        ];

        const builderPatterns = {
            cube: {
                label: 'Kubus',
                shapeClass: '',
                slots: { 1: 'cube-side', 4: 'cube-side', 5: 'cube-side', 6: 'cube-side', 7: 'cube-side', 9: 'cube-side' },
                pieces: [['cube-side', 'Sisi Kubus 1'], ['cube-side', 'Sisi Kubus 2'], ['cube-side', 'Sisi Kubus 3'], ['cube-side', 'Sisi Kubus 4'], ['cube-side', 'Sisi Kubus 5'], ['cube-side', 'Sisi Kubus 6']],
                extras: [['cylinder-wrap', 'Selimut Tabung'], ['circle-side', 'Lingkaran'], ['triangle-side', 'Segitiga'], ['cone-wrap', 'Juring Kerucut'], ['pyramid-side', 'Sisi Limas'], ['prism-wrap', 'Selimut Prisma']],
                preview: 'cube',
                solution: 'Urutan benar: baris 1 kolom 2 = Sisi Kubus, baris 2 kolom 1-4 = empat Sisi Kubus, baris 3 kolom 2 = Sisi Kubus. Total 6 sisi kubus.'
            },
            cuboid: {
                label: 'Balok',
                shapeClass: 'rect',
                slots: { 1: 'cuboid-side', 4: 'cuboid-side', 5: 'cuboid-side', 6: 'cuboid-side', 7: 'cuboid-side', 9: 'cuboid-side' },
                pieces: [['cuboid-side', 'Sisi Balok 1'], ['cuboid-side', 'Sisi Balok 2'], ['cuboid-side', 'Sisi Balok 3'], ['cuboid-side', 'Sisi Balok 4'], ['cuboid-side', 'Sisi Balok 5'], ['cuboid-side', 'Sisi Balok 6']],
                extras: [['cylinder-wrap', 'Selimut Tabung'], ['circle-side', 'Lingkaran'], ['triangle-side', 'Segitiga'], ['cone-wrap', 'Juring Kerucut'], ['pyramid-side', 'Sisi Limas'], ['cube-side-extra', 'Sisi Kubus']],
                preview: 'cuboid',
                solution: 'Urutan benar: baris 1 kolom 2 = Sisi Balok, baris 2 kolom 1-4 = empat Sisi Balok, baris 3 kolom 2 = Sisi Balok. Total 6 sisi balok.'
            },
            prism: {
                label: 'Prisma',
                shapeClass: 'rect',
                slots: { 4: 'prism-triangle', 5: 'prism-wrap', 6: 'prism-wrap', 7: 'prism-wrap', 8: 'prism-triangle' },
                pieces: [['prism-triangle', 'Alas Segitiga'], ['prism-triangle', 'Tutup Segitiga'], ['prism-wrap', 'Selimut Prisma 1'], ['prism-wrap', 'Selimut Prisma 2'], ['prism-wrap', 'Selimut Prisma 3']],
                extras: [['cube-side', 'Sisi Kubus'], ['cylinder-wrap', 'Selimut Tabung'], ['cuboid-side', 'Sisi Balok'], ['circle-side', 'Lingkaran'], ['cone-wrap', 'Juring Kerucut'], ['pyramid-side', 'Sisi Limas']],
                preview: 'prism',
                solution: 'Urutan benar: baris 2 kolom 1 = Alas Segitiga, kolom 2-4 = Selimut Prisma 1-3, baris 3 kolom 1 = Tutup Segitiga. Total 5 sisi prisma.'
            },
            pyramid: {
                label: 'Limas',
                shapeClass: '',
                slots: { 1: 'pyramid-side', 4: 'pyramid-side', 5: 'pyramid-base', 6: 'pyramid-side', 9: 'pyramid-side' },
                pieces: [['pyramid-base', 'Alas Limas'], ['pyramid-side', 'Sisi Limas 1'], ['pyramid-side', 'Sisi Limas 2'], ['pyramid-side', 'Sisi Limas 3'], ['pyramid-side', 'Sisi Limas 4']],
                extras: [['cylinder-wrap', 'Selimut Tabung'], ['circle-side', 'Lingkaran'], ['cube-side', 'Sisi Kubus'], ['cuboid-side', 'Sisi Balok'], ['cone-wrap', 'Juring Kerucut'], ['prism-wrap', 'Selimut Prisma']],
                preview: 'pyramid',
                solution: 'Urutan benar: baris 1 kolom 2 = Sisi Limas, baris 2 kolom 1 = Sisi Limas, kolom 2 = Alas Limas, kolom 3 = Sisi Limas, baris 3 kolom 2 = Sisi Limas.'
            },
            cylinder: {
                label: 'Tabung',
                shapeClass: 'rect',
                slots: { 4: 'circle-side', 5: 'cylinder-wrap', 6: 'circle-side' },
                pieces: [['circle-side', 'Alas Lingkaran'], ['cylinder-wrap', 'Selimut Tabung'], ['circle-side', 'Tutup Lingkaran']],
                extras: [['cube-side', 'Sisi Kubus'], ['cuboid-side', 'Sisi Balok'], ['triangle-side', 'Segitiga'], ['cone-wrap', 'Juring Kerucut'], ['prism-wrap', 'Selimut Prisma'], ['pyramid-side', 'Sisi Limas']],
                preview: 'cylinder',
                solution: 'Urutan benar: baris 2 kolom 1 = Alas Lingkaran, kolom 2 = Selimut Tabung, kolom 3 = Tutup Lingkaran. Total 3 potongan utama tabung.'
            },
            cone: {
                label: 'Kerucut',
                shapeClass: 'rect',
                slots: { 5: 'cone-wrap', 6: 'circle-side' },
                pieces: [['cone-wrap', 'Selimut Kerucut'], ['circle-side', 'Alas Lingkaran']],
                extras: [['circle-extra', 'Lingkaran Lain'], ['cube-side', 'Sisi Kubus'], ['cuboid-side', 'Sisi Balok'], ['triangle-side', 'Segitiga'], ['cylinder-wrap', 'Selimut Tabung'], ['prism-wrap', 'Selimut Prisma']],
                preview: 'cone',
                solution: 'Urutan benar: baris 2 kolom 2 = Selimut Kerucut dan kolom 3 = Alas Lingkaran. Total 2 potongan utama kerucut.'
            }
        };

        const universalNetDistractors = [
            ['distractor-cube-1', 'Sisi Kubus 1'],
            ['distractor-cube-2', 'Sisi Kubus 2'],
            ['distractor-cuboid-1', 'Sisi Balok 1'],
            ['distractor-cuboid-2', 'Sisi Balok 2'],
            ['distractor-prism-wrap-1', 'Selimut Prisma 1'],
            ['distractor-prism-wrap-2', 'Selimut Prisma 2'],
            ['distractor-prism-wrap-3', 'Selimut Prisma 3'],
            ['distractor-pyramid-side-1', 'Sisi Limas 1'],
            ['distractor-pyramid-side-2', 'Sisi Limas 2'],
            ['distractor-pyramid-side-3', 'Sisi Limas 3'],
            ['distractor-pyramid-side-4', 'Sisi Limas 4'],
            ['distractor-circle-1', 'Alas Lingkaran'],
            ['distractor-circle-2', 'Tutup Lingkaran'],
            ['distractor-cylinder-wrap', 'Selimut Tabung'],
            ['distractor-cone-wrap', 'Selimut Kerucut'],
            ['distractor-cone-sector', 'Juring Kerucut'],
            ['distractor-triangle-1', 'Segitiga 1'],
            ['distractor-triangle-2', 'Segitiga 2'],
            ['distractor-rectangle-1', 'Persegi Panjang 1'],
            ['distractor-rectangle-2', 'Persegi Panjang 2']
        ];

        const quizQuestions = [
            { category: 'Ciri Bangun', question: 'Bangun ruang manakah yang memiliki 6 sisi berbentuk persegi sama besar?', options: ['Kubus', 'Balok', 'Prisma', 'Tabung'], answer: 'Kubus', explanation: 'Kubus memiliki 6 sisi persegi yang semuanya sama besar.' },
            { category: 'Ciri Bangun', question: 'Bangun ruang manakah yang tidak memiliki titik sudut?', options: ['Tabung', 'Kubus', 'Limas', 'Prisma'], answer: 'Tabung', explanation: 'Tabung memiliki sisi lengkung dan dua rusuk lengkung, tetapi tidak memiliki titik sudut.' },
            { category: 'Ciri Bangun', question: 'Jika sebuah bangun memiliki dua sisi lingkaran dan satu sisi lengkung, bangun itu adalah...', options: ['Tabung', 'Kerucut', 'Balok', 'Limas'], answer: 'Tabung', explanation: 'Tabung terdiri dari alas lingkaran, tutup lingkaran, dan selimut lengkung.' },
            { category: 'Jaring-Jaring', question: 'Jaring-jaring tabung terdiri atas...', options: ['Dua lingkaran dan satu persegi panjang', 'Enam persegi', 'Satu lingkaran dan satu segitiga', 'Empat segitiga'], answer: 'Dua lingkaran dan satu persegi panjang', explanation: 'Dua lingkaran menjadi alas dan tutup, sedangkan persegi panjang menjadi selimut tabung.' },
            { category: 'Contoh Nyata', question: 'Manakah contoh benda berbentuk balok?', options: ['Kotak sepatu', 'Dadu', 'Kaleng susu', 'Topi ulang tahun'], answer: 'Kotak sepatu', explanation: 'Kotak sepatu biasanya memiliki sisi-sisi berbentuk persegi panjang seperti balok.' },
            { category: 'Perbandingan', question: 'Perbedaan utama kubus dan balok adalah...', options: ['Kubus semua sisinya persegi sama besar, balok memiliki persegi panjang', 'Kubus tidak punya rusuk', 'Balok tidak punya titik sudut', 'Kubus memiliki alas lingkaran'], answer: 'Kubus semua sisinya persegi sama besar, balok memiliki persegi panjang', explanation: 'Keduanya punya 6 sisi, 12 rusuk, dan 8 titik sudut, tetapi bentuk dan ukuran sisinya berbeda.' },
            { category: 'Ciri Bangun', question: 'Bangun ruang yang memiliki satu titik puncak dan alas lingkaran adalah...', options: ['Kerucut', 'Tabung', 'Balok', 'Kubus'], answer: 'Kerucut', explanation: 'Kerucut memiliki alas lingkaran, selimut lengkung, dan satu titik puncak.' },
            { category: 'Tantangan Cepat', question: 'Jika semua rusuk sama panjang, bangun yang paling tepat adalah...', options: ['Kubus', 'Balok', 'Tabung', 'Kerucut'], answer: 'Kubus', explanation: 'Pada kubus, semua rusuk memiliki panjang yang sama.' },
            { category: 'Ciri Bangun', question: 'Bangun dengan 5 sisi, 8 rusuk, dan 5 titik sudut adalah...', options: ['Limas segiempat', 'Kubus', 'Tabung', 'Kerucut'], answer: 'Limas segiempat', explanation: 'Limas segiempat memiliki 1 alas, 4 sisi tegak, 8 rusuk, dan 5 titik sudut.' },
            { category: 'Jaring-Jaring', question: 'Jaring-jaring limas segiempat terdiri dari...', options: ['Satu persegi dan empat segitiga', 'Dua lingkaran dan satu persegi panjang', 'Enam persegi', 'Tiga persegi panjang dan dua segitiga'], answer: 'Satu persegi dan empat segitiga', explanation: 'Persegi menjadi alas, empat segitiga menjadi sisi tegak limas.' },
            { category: 'Ciri Bangun', question: 'Prisma segitiga memiliki berapa sisi?', options: ['5', '6', '4', '3'], answer: '5', explanation: 'Prisma segitiga memiliki 2 sisi segitiga dan 3 sisi persegi panjang.' },
            { category: 'Visualisasi', question: 'Jika sisi lengkung tabung dibentangkan, bentuknya menjadi...', options: ['Persegi panjang', 'Segitiga', 'Lingkaran', 'Trapesium'], answer: 'Persegi panjang', explanation: 'Selimut tabung jika dibuka akan tampak sebagai persegi panjang.' },
            { category: 'Contoh Nyata', question: 'Topi ulang tahun paling mirip dengan bangun ruang...', options: ['Kerucut', 'Kubus', 'Balok', 'Prisma'], answer: 'Kerucut', explanation: 'Topi ulang tahun memiliki alas lingkaran dan satu puncak seperti kerucut.' },
            { category: 'Ciri Bangun', question: 'Balok memiliki berapa rusuk?', options: ['12', '8', '6', '10'], answer: '12', explanation: 'Balok memiliki 12 rusuk seperti kubus.' },
            { category: 'Ciri Bangun', question: 'Kubus memiliki berapa titik sudut?', options: ['8', '6', '12', '4'], answer: '8', explanation: 'Kubus memiliki 8 titik sudut.' },
            { category: 'Jaring-Jaring', question: 'Jaring-jaring kubus selalu terdiri dari...', options: ['6 persegi', '4 persegi panjang', '2 lingkaran', '5 segitiga'], answer: '6 persegi', explanation: 'Karena kubus punya 6 sisi persegi, jaring-jaringnya juga terdiri dari 6 persegi.' },
            { category: 'Perbandingan', question: 'Bangun yang memiliki alas dan tutup berbentuk sama serta sejajar disebut...', options: ['Prisma', 'Kerucut', 'Limas', 'Bola'], answer: 'Prisma', explanation: 'Ciri penting prisma adalah alas dan tutupnya sejajar serta kongruen.' },
            { category: 'Tantangan Cepat', question: 'Bangun ruang yang memiliki 2 sisi, 1 rusuk, dan 1 titik sudut adalah...', options: ['Kerucut', 'Tabung', 'Kubus', 'Balok'], answer: 'Kerucut', explanation: 'Kerucut memiliki alas, selimut, satu rusuk lengkung, dan satu titik puncak.' },
            { category: 'Visualisasi', question: 'Jika sebuah limas segiempat dilihat dari bawah, bentuk alasnya adalah...', options: ['Persegi', 'Lingkaran', 'Segitiga', 'Persegi panjang selalu'], answer: 'Persegi', explanation: 'Limas segiempat memiliki alas berbentuk segiempat, pada materi ini divisualkan sebagai persegi.' },
            { category: 'Contoh Nyata', question: 'Kaleng minuman paling dekat dengan bentuk...', options: ['Tabung', 'Kubus', 'Limas', 'Prisma'], answer: 'Tabung', explanation: 'Kaleng minuman memiliki alas dan tutup lingkaran dengan selimut lengkung.' }
        ];

        const quizSessions = [
            quizQuestions,
            [
                { category: 'Sesi 2 - Analisis', question: 'Bangun dengan dua sisi segitiga kongruen dan tiga sisi persegi panjang adalah...', options: ['Prisma segitiga', 'Limas segitiga', 'Kerucut', 'Tabung'], answer: 'Prisma segitiga', explanation: 'Prisma segitiga memiliki alas dan tutup segitiga, lalu tiga sisi tegak berbentuk persegi panjang.' },
                { category: 'Sesi 2 - Analisis', question: 'Jika selimut tabung dibuka, ukuran panjang persegi panjangnya berkaitan dengan...', options: ['Keliling lingkaran alas', 'Tinggi titik puncak', 'Jumlah titik sudut', 'Panjang diagonal kubus'], answer: 'Keliling lingkaran alas', explanation: 'Selimut tabung membungkus lingkaran alas, sehingga panjangnya mengikuti keliling alas.' },
                { category: 'Sesi 2 - Jaring-Jaring', question: 'Potongan yang tidak mungkin menjadi bagian jaring-jaring kubus adalah...', options: ['Lingkaran', 'Persegi', 'Enam persegi', 'Persegi yang tersambung'], answer: 'Lingkaran', explanation: 'Kubus hanya tersusun dari sisi persegi, bukan lingkaran.' },
                { category: 'Sesi 2 - Perbandingan', question: 'Kubus dan balok sama-sama memiliki...', options: ['6 sisi, 12 rusuk, 8 titik sudut', '5 sisi, 8 rusuk, 5 titik sudut', '3 sisi dan 0 titik sudut', '2 sisi dan 1 rusuk'], answer: '6 sisi, 12 rusuk, 8 titik sudut', explanation: 'Perbedaan keduanya ada pada bentuk dan ukuran sisi, bukan jumlah unsur.' },
                { category: 'Sesi 2 - Visualisasi', question: 'Saat jaring-jaring limas segiempat dilipat, empat segitiga akan bertemu di...', options: ['Satu titik puncak', 'Dua lingkaran', 'Empat rusuk sejajar', 'Sisi bawah tabung'], answer: 'Satu titik puncak', explanation: 'Sisi tegak limas bertemu di satu titik puncak.' },
                { category: 'Sesi 2 - Ciri Bangun', question: 'Bangun ruang yang memiliki alas, tutup, dan selimut adalah...', options: ['Tabung', 'Kerucut', 'Limas', 'Kubus'], answer: 'Tabung', explanation: 'Tabung memiliki alas lingkaran, tutup lingkaran, dan selimut lengkung.' },
                { category: 'Sesi 2 - Tantangan', question: 'Bangun yang dapat memiliki alas segitiga dan tutup segitiga sejajar adalah...', options: ['Prisma', 'Limas', 'Kerucut', 'Kubus'], answer: 'Prisma', explanation: 'Prisma selalu memiliki alas dan tutup sejajar serta kongruen.' },
                { category: 'Sesi 2 - Jaring-Jaring', question: 'Jaring-jaring kerucut terdiri dari...', options: ['Satu lingkaran dan satu juring', 'Dua lingkaran dan satu persegi panjang', 'Enam persegi', 'Satu persegi dan empat segitiga'], answer: 'Satu lingkaran dan satu juring', explanation: 'Lingkaran menjadi alas, juring menjadi selimut kerucut.' },
                { category: 'Sesi 2 - Unsur', question: 'Limas segiempat memiliki jumlah sisi tegak sebanyak...', options: ['4', '3', '5', '6'], answer: '4', explanation: 'Karena alasnya segiempat, terdapat empat sisi tegak segitiga.' },
                { category: 'Sesi 2 - Contoh Nyata', question: 'Benda yang paling tepat untuk contoh prisma segitiga adalah...', options: ['Tenda pramuka', 'Kaleng', 'Dadu', 'Corong'], answer: 'Tenda pramuka', explanation: 'Tenda pramuka sering memiliki penampang segitiga seperti prisma segitiga.' },
                { category: 'Sesi 2 - Visualisasi', question: 'Jika kubus dibuka menjadi jaring-jaring, jumlah persegi yang tampak adalah...', options: ['6', '4', '8', '12'], answer: '6', explanation: 'Setiap sisi kubus menjadi satu persegi pada jaring-jaring.' },
                { category: 'Sesi 2 - Analisis', question: 'Bangun yang tidak mempunyai rusuk lurus adalah...', options: ['Tabung', 'Kubus', 'Balok', 'Prisma'], answer: 'Tabung', explanation: 'Rusuk tabung berupa lengkung pada tepi alas dan tutup.' },
                { category: 'Sesi 2 - Perbandingan', question: 'Balok berbeda dari kubus karena...', options: ['Tidak semua rusuknya harus sama panjang', 'Tidak memiliki titik sudut', 'Memiliki alas lingkaran', 'Semua sisinya segitiga'], answer: 'Tidak semua rusuknya harus sama panjang', explanation: 'Balok memiliki tiga ukuran rusuk: panjang, lebar, dan tinggi.' },
                { category: 'Sesi 2 - Ciri Bangun', question: 'Kerucut memiliki titik puncak sebanyak...', options: ['1', '0', '4', '8'], answer: '1', explanation: 'Selimut kerucut bertemu pada satu titik puncak.' },
                { category: 'Sesi 2 - Jaring-Jaring', question: 'Pada jaring-jaring balok, pasangan sisi yang berhadapan harus...', options: ['Berukuran sama', 'Selalu berbentuk lingkaran', 'Berjumlah tiga saja', 'Tidak sejajar saat dilipat'], answer: 'Berukuran sama', explanation: 'Sisi berhadapan pada balok memiliki ukuran yang sama.' },
                { category: 'Sesi 2 - Tantangan', question: 'Bangun ruang dengan alas lingkaran tetapi tidak memiliki tutup adalah...', options: ['Kerucut', 'Tabung', 'Kubus', 'Balok'], answer: 'Kerucut', explanation: 'Kerucut memiliki alas lingkaran dan satu puncak, tidak memiliki tutup lingkaran.' },
                { category: 'Sesi 2 - Unsur', question: 'Prisma segitiga memiliki titik sudut sebanyak...', options: ['6', '5', '8', '0'], answer: '6', explanation: 'Dua segitiga masing-masing punya tiga titik sudut, total enam.' },
                { category: 'Sesi 2 - Visualisasi', question: 'Sisi lengkung pada kerucut jika dibuka menjadi...', options: ['Juring lingkaran', 'Persegi', 'Dua segitiga', 'Balok kecil'], answer: 'Juring lingkaran', explanation: 'Selimut kerucut berbentuk juring saat dibentangkan.' },
                { category: 'Sesi 2 - Contoh Nyata', question: 'Rubik paling cocok digunakan untuk mengenalkan...', options: ['Kubus', 'Kerucut', 'Tabung', 'Limas'], answer: 'Kubus', explanation: 'Rubik berbentuk kubus dengan sisi-sisi persegi.' },
                { category: 'Sesi 2 - Tantangan', question: 'Bangun dengan alas segiempat dan satu titik puncak adalah...', options: ['Limas segiempat', 'Prisma segitiga', 'Tabung', 'Balok'], answer: 'Limas segiempat', explanation: 'Limas segiempat mempunyai alas segiempat dan satu titik puncak.' }
            ],
            [
                { category: 'Sesi 3 - Penalaran', question: 'Jika sebuah jaring-jaring terdiri dari 2 segitiga kongruen dan 3 persegi panjang, bangun yang terbentuk adalah...', options: ['Prisma segitiga', 'Limas segiempat', 'Kerucut', 'Tabung'], answer: 'Prisma segitiga', explanation: 'Komposisi itu tepat untuk prisma segitiga.' },
                { category: 'Sesi 3 - Penalaran', question: 'Sebuah bangun punya 5 sisi dan 6 titik sudut. Bangun yang paling mungkin adalah...', options: ['Prisma segitiga', 'Limas segiempat', 'Kerucut', 'Tabung'], answer: 'Prisma segitiga', explanation: 'Prisma segitiga memiliki 5 sisi dan 6 titik sudut.' },
                { category: 'Sesi 3 - Lipatan', question: 'Pada pola salib jaring-jaring kubus, satu persegi tengah biasanya menjadi...', options: ['Sisi penghubung lipatan', 'Alas lingkaran', 'Juring selimut', 'Titik sudut'], answer: 'Sisi penghubung lipatan', explanation: 'Persegi tengah menjadi pusat hubungan sisi-sisi lain saat dilipat.' },
                { category: 'Sesi 3 - Analisis', question: 'Mengapa tabung tidak memiliki titik sudut?', options: ['Tidak ada pertemuan tiga rusuk lurus', 'Karena semua sisinya persegi', 'Karena alasnya segitiga', 'Karena punya 8 titik'], answer: 'Tidak ada pertemuan tiga rusuk lurus', explanation: 'Titik sudut muncul dari pertemuan rusuk-rusuk, sedangkan tabung memiliki rusuk lengkung.' },
                { category: 'Sesi 3 - Transfer', question: 'Jika tinggi balok berubah tetapi panjang dan lebar tetap, yang pasti berubah adalah...', options: ['Ukuran beberapa sisi tegak', 'Jumlah titik sudut', 'Jumlah rusuk', 'Bentuk alas menjadi lingkaran'], answer: 'Ukuran beberapa sisi tegak', explanation: 'Jumlah unsur tetap, tetapi ukuran sisi tegak berubah mengikuti tinggi.' },
                { category: 'Sesi 3 - Jaring-Jaring', question: 'Kesalahan umum jaring-jaring kubus adalah...', options: ['Ada sisi yang bertumpuk saat dilipat', 'Semua sisi berupa persegi', 'Jumlah sisinya 6', 'Ada satu sisi pusat'], answer: 'Ada sisi yang bertumpuk saat dilipat', explanation: 'Jaring-jaring benar harus dapat dilipat tanpa sisi saling menumpuk.' },
                { category: 'Sesi 3 - Visualisasi', question: 'Jika alas kerucut dihilangkan dari jaring-jaring, hasil lipatan menjadi...', options: ['Selimut kerucut tanpa alas', 'Tabung utuh', 'Kubus terbuka', 'Balok sempurna'], answer: 'Selimut kerucut tanpa alas', explanation: 'Juring tetap membentuk selimut, tetapi alas lingkarannya tidak ada.' },
                { category: 'Sesi 3 - Unsur', question: 'Bangun dengan 8 titik sudut belum tentu kubus karena...', options: ['Balok juga memiliki 8 titik sudut', 'Tabung juga punya 8 titik', 'Kerucut punya 8 titik', 'Limas segiempat punya 8 titik'], answer: 'Balok juga memiliki 8 titik sudut', explanation: 'Kubus dan balok sama-sama memiliki 8 titik sudut.' },
                { category: 'Sesi 3 - Penalaran', question: 'Jika semua sisi bangun adalah persegi dan jumlahnya 6, bangun itu...', options: ['Kubus', 'Balok sembarang', 'Prisma segitiga', 'Limas'], answer: 'Kubus', explanation: 'Enam sisi persegi sama besar merupakan ciri kubus.' },
                { category: 'Sesi 3 - Kompleks', question: 'Sisi tegak limas segiempat berbentuk segitiga karena...', options: ['Setiap sisi menghubungkan satu rusuk alas ke puncak', 'Alasnya lingkaran', 'Ada dua tutup sejajar', 'Semua rusuknya lengkung'], answer: 'Setiap sisi menghubungkan satu rusuk alas ke puncak', explanation: 'Satu rusuk alas dan satu puncak membentuk bidang segitiga.' },
                { category: 'Sesi 3 - Perbandingan', question: 'Ciri yang membedakan prisma dan limas adalah...', options: ['Prisma punya alas dan tutup sejajar, limas punya satu puncak', 'Prisma selalu lingkaran', 'Limas tidak punya alas', 'Keduanya tidak punya rusuk'], answer: 'Prisma punya alas dan tutup sejajar, limas punya satu puncak', explanation: 'Ini perbedaan struktur paling mendasar.' },
                { category: 'Sesi 3 - Jaring-Jaring', question: 'Agar balok dapat dilipat benar, sisi atas dan bawah sebaiknya ditempatkan...', options: ['Menempel pada sisi pusat yang sesuai', 'Terpisah jauh tanpa koneksi', 'Di luar jumlah enam sisi', 'Diganti lingkaran'], answer: 'Menempel pada sisi pusat yang sesuai', explanation: 'Sisi harus saling terhubung melalui rusuk lipatan.' },
                { category: 'Sesi 3 - Visualisasi', question: 'Dua lingkaran pada jaring-jaring tabung berfungsi sebagai...', options: ['Alas dan tutup', 'Dua titik sudut', 'Dua selimut', 'Rusuk tegak'], answer: 'Alas dan tutup', explanation: 'Tabung memiliki dua bidang lingkaran sejajar.' },
                { category: 'Sesi 3 - Tantangan', question: 'Jika sebuah bangun memiliki satu sisi lengkung dan satu alas lingkaran, bangun itu...', options: ['Kerucut', 'Tabung', 'Kubus', 'Prisma'], answer: 'Kerucut', explanation: 'Kerucut memiliki satu alas lingkaran dan satu selimut lengkung.' },
                { category: 'Sesi 3 - Analisis', question: 'Mengapa prisma segitiga memiliki 9 rusuk?', options: ['Dua segitiga memberi 6 rusuk dan ada 3 rusuk penghubung', 'Karena punya 9 sisi', 'Karena semua sisinya lingkaran', 'Karena punya 9 titik sudut'], answer: 'Dua segitiga memberi 6 rusuk dan ada 3 rusuk penghubung', explanation: 'Total rusuknya 3 + 3 + 3 = 9.' },
                { category: 'Sesi 3 - Kompleks', question: 'Jika sebuah benda memiliki panjang, lebar, dan tinggi berbeda, bangun yang paling tepat adalah...', options: ['Balok', 'Kubus', 'Kerucut', 'Tabung'], answer: 'Balok', explanation: 'Balok dapat memiliki tiga ukuran berbeda.' },
                { category: 'Sesi 3 - Lipatan', question: 'Jaring-jaring disebut benar apabila...', options: ['Dapat dilipat menjadi bangun ruang tanpa tumpang tindih', 'Selalu berwarna sama', 'Memiliki banyak potongan acak', 'Tidak memiliki sisi'], answer: 'Dapat dilipat menjadi bangun ruang tanpa tumpang tindih', explanation: 'Kriteria utama jaring-jaring adalah bisa dilipat menjadi bangun ruang utuh.' },
                { category: 'Sesi 3 - Visualisasi', question: 'Saat limas segiempat dilihat dari samping, bidang yang dominan tampak adalah...', options: ['Segitiga', 'Lingkaran', 'Persegi panjang', 'Juring'], answer: 'Segitiga', explanation: 'Sisi tegak limas berbentuk segitiga.' },
                { category: 'Sesi 3 - Transfer', question: 'Kemasan cokelat segitiga panjang paling tepat dimodelkan sebagai...', options: ['Prisma segitiga', 'Kerucut', 'Tabung', 'Kubus'], answer: 'Prisma segitiga', explanation: 'Penampangnya segitiga dan memanjang seperti prisma.' },
                { category: 'Sesi 3 - Evaluasi', question: 'Jika sebuah pilihan jaring-jaring balok memiliki 7 potongan sisi, maka...', options: ['Tidak tepat karena balok hanya punya 6 sisi', 'Pasti benar', 'Menjadi tabung', 'Menjadi kerucut'], answer: 'Tidak tepat karena balok hanya punya 6 sisi', explanation: 'Balok memiliki 6 sisi, sehingga jaring-jaringnya juga terdiri dari 6 potongan sisi.' }
            ]
        ];

        const gamePanel = document.getElementById('gamePanel');

        function updateAbilityScore() {
            document.getElementById('abilityScore').textContent = abilityState.score;
            document.getElementById('abilityLevel').textContent = abilityState.score >= 9 ? 'Spatial Master' : abilityState.score >= 6 ? 'Architect' : abilityState.score >= 3 ? 'Builder' : 'Explorer';
        }

        function addAbilityPoint() {
            abilityState.score += 1;
            updateAbilityScore();
        }

        function shuffleItems(items) {
            return [...items].sort(() => Math.random() - 0.5);
        }

        function setActiveGame(game) {
            abilityState.activeGame = game;
            document.querySelectorAll('.game-card').forEach(card => card.classList.toggle('active', card.dataset.game === game));
        }

        function stopMemoryTimers() {
            clearInterval(abilityState.countdownTimer);
            clearTimeout(abilityState.memoryEndTimer);
            abilityState.countdownTimer = null;
            abilityState.memoryEndTimer = null;
        }

        function resetAbilityHome() {
            stopMemoryTimers();
            abilityState.activeGame = null;
            abilityState.rotationSelected = '';
            abilityState.lastRotationShape = '';
            abilityState.memorySelected = [];
            abilityState.draggedPieceId = '';
            document.querySelectorAll('.game-card').forEach(card => card.classList.remove('active'));
            gamePanel.innerHTML = '<p class="text-slate-300 text-center">Pilih salah satu tantangan untuk mulai bermain.</p>';
        }

        function getShapeById(id) {
            return gameShapes.find(shape => shape.id === id);
        }

        function spatialShapeHtml(shapeId) {
            return `<div class="spatial-visual">${spatialShapeSvg(shapeId)}</div>`;
        }

        function spatialShapeSvg(shapeId) {
            const svgMap = {
                kubus: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge top-blue" points="38,34 70,16 102,34 70,53"></polygon>
                        <polygon class="edge front-blue" points="38,34 70,53 70,90 38,70"></polygon>
                        <polygon class="edge side-blue" points="70,53 102,34 102,70 70,90"></polygon>
                        <path class="soft-edge" d="M70 16v37M38 34v36M102 34v36"></path>
                    </svg>
                `,
                balok: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge top-blue" points="24,40 72,18 118,35 70,60"></polygon>
                        <polygon class="edge front-blue" points="24,40 70,60 70,88 24,68"></polygon>
                        <polygon class="edge side-blue" points="70,60 118,35 118,63 70,88"></polygon>
                        <path class="soft-edge" d="M72 18 70 60M24 40v28M118 35v28"></path>
                    </svg>
                `,
                prisma: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge front-blue" points="28,82 54,30 80,82"></polygon>
                        <polygon class="edge side-blue" points="80,82 54,30 102,42 118,88"></polygon>
                        <polygon class="edge top-blue" points="54,30 102,42 118,88 80,82"></polygon>
                        <path class="soft-edge" d="M28 82h52M54 30l48 12M80 82l38 6"></path>
                    </svg>
                `,
                limas: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <polygon class="edge front-blue" points="70,14 30,82 70,96"></polygon>
                        <polygon class="edge side-blue" points="70,14 70,96 110,82"></polygon>
                        <polygon class="edge top-blue" points="30,82 70,96 110,82 70,68"></polygon>
                        <path class="soft-edge" d="M70 14 70 68M30 82l40-14 40 14"></path>
                    </svg>
                `,
                tabung: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <path class="edge front-blue" d="M40 30 C40 16 100 16 100 30 L100 78 C100 92 40 92 40 78 Z"></path>
                        <ellipse class="edge top-blue" cx="70" cy="30" rx="30" ry="13"></ellipse>
                        <ellipse class="edge side-blue" cx="70" cy="78" rx="30" ry="13"></ellipse>
                        <path class="soft-edge" d="M40 30v48M100 30v48M40 78C40 66 100 66 100 78"></path>
                    </svg>
                `,
                kerucut: `
                    <svg class="spatial-svg" viewBox="0 0 140 110" aria-hidden="true">
                        <path class="edge front-blue" d="M70 14 L34 78 C44 94 96 94 106 78 Z"></path>
                        <path class="edge side-blue" d="M70 14 L106 78 C92 86 48 86 34 78 Z" opacity="0.72"></path>
                        <ellipse class="edge top-blue" cx="70" cy="78" rx="36" ry="13"></ellipse>
                        <path class="soft-edge" d="M34 78C44 66 96 66 106 78M70 14v64"></path>
                    </svg>
                `
            };
            return svgMap[shapeId] || '';
        }

        function faceColor(face, orientation, shade = 'base') {
            if (face === orientation) {
                return '#2faef7';
            }
            if (shade === 'light') return '#8b98aa';
            if (shade === 'dark') return '#556171';
            return '#6f7d90';
        }

        function visibleRotationFace(orientation, groups) {
            return Object.keys(groups).find(face => groups[face].includes(orientation)) || 'front';
        }

        function rotationVisual(shape, orientation) {
            const svg = {
                cube: rotationCubeSvg,
                cuboid: rotationCuboidSvg,
                prism: rotationPrismSvg,
                pyramid: rotationPyramidSvg,
                cylinder: rotationCylinderSvg,
                cone: rotationConeSvg
            }[shape] || rotationCubeSvg;

            return `
                <div class="rotation-object" aria-hidden="true">
                    ${svg(orientation)}
                </div>
            `;
        }

        function rotationCubeSvg(o) {
            const blue = '#2faef7';
            const visible = visibleRotationFace(o, {
                top: ['top', 'back'],
                front: ['front', 'left'],
                right: ['right', 'bottom']
            });
            return `
                <svg class="rotation-svg" viewBox="0 0 180 140" role="img">
                    <polygon class="edge" points="50,46 92,24 134,46 92,68" fill="${visible === 'top' ? blue : faceColor('none', o, 'light')}"/>
                    <polygon class="edge" points="50,46 92,68 92,116 50,94" fill="${visible === 'front' ? blue : faceColor('none', o)}"/>
                    <polygon class="edge" points="92,68 134,46 134,94 92,116" fill="${visible === 'right' ? blue : faceColor('none', o, 'dark')}"/>
                </svg>
            `;
        }

        function rotationCuboidSvg(o) {
            const blue = '#2faef7';
            const visible = visibleRotationFace(o, {
                top: ['top', 'back'],
                front: ['front', 'left'],
                right: ['right', 'bottom']
            });
            return `
                <svg class="rotation-svg" viewBox="0 0 190 140" role="img">
                    <polygon class="edge" points="34,48 92,24 160,46 104,72" fill="${visible === 'top' ? blue : faceColor('none', o, 'light')}"/>
                    <polygon class="edge" points="34,48 104,72 104,112 34,88" fill="${visible === 'front' ? blue : faceColor('none', o)}"/>
                    <polygon class="edge" points="104,72 160,46 160,86 104,112" fill="${visible === 'right' ? blue : faceColor('none', o, 'dark')}"/>
                </svg>
            `;
        }

        function rotationPrismSvg(o) {
            const blue = '#2faef7';
            const frontFill = o === 'front' ? blue : faceColor('none', o);
            const topFill = o === 'top' ? blue : faceColor('none', o, 'light');
            const rightFill = o === 'right' ? blue : faceColor('none', o, 'dark');
            return `
                <svg class="rotation-svg" viewBox="0 0 190 140" role="img">
                    <polygon class="edge" points="74,38 146,54 172,106 108,96" fill="${topFill}"/>
                    <polygon class="edge" points="42,96 74,38 108,96" fill="${frontFill}"/>
                    <polygon class="edge" points="146,54 172,106 108,96" fill="${rightFill}"/>
                </svg>
            `;
        }

        function rotationPyramidSvg(o) {
            const blue = '#2faef7';
            const visible = visibleRotationFace(o, {
                front: ['front', 'left'],
                right: ['right', 'back'],
                bottom: ['top', 'bottom']
            });
            return `
                <svg class="rotation-svg" viewBox="0 0 190 140" role="img">
                    <polygon class="edge" points="94,18 38,104 96,122" fill="${visible === 'front' ? blue : faceColor('none', o)}"/>
                    <polygon class="edge" points="94,18 96,122 154,104" fill="${visible === 'right' ? blue : faceColor('none', o, 'dark')}"/>
                    <polygon class="edge" points="38,104 96,122 154,104 96,88" fill="${visible === 'bottom' ? blue : faceColor('none', o, 'dark')}"/>
                </svg>
            `;
        }

        function rotationCylinderSvg(o) {
            const blue = '#2faef7';
            const side = ['front', 'left', 'right', 'back'].includes(o) ? blue : faceColor('none', o);
            const sideOverlay = {
                front: 'M65 38 C65 50 125 50 125 38 L125 96 C125 108 65 108 65 96 Z',
                left: 'M65 38 C76 48 76 106 65 96 Z',
                right: 'M125 38 C114 48 114 106 125 96 Z',
                back: 'M78 38 C88 31 108 31 118 38 L118 96 C108 89 88 89 78 96 Z'
            }[o];
            return `
                <svg class="rotation-svg" viewBox="0 0 190 140" role="img">
                    <path class="edge" d="M58 36 C58 22 132 22 132 36 L132 98 C132 114 58 114 58 98 Z" fill="${side}"/>
                    ${sideOverlay ? `<path class="edge" d="${sideOverlay}" fill="${blue}"/>` : ''}
                    <path class="edge" d="M58 36 C58 22 132 22 132 36 C132 50 58 50 58 36 Z" fill="${o === 'top' ? blue : faceColor('none', o, 'light')}"/>
                    <path class="edge" d="M58 98 C58 114 132 114 132 98 C132 84 58 84 58 98 Z" fill="${o === 'bottom' ? blue : faceColor('none', o, 'dark')}"/>
                </svg>
            `;
        }

        function rotationConeSvg(o) {
            const blue = '#2faef7';
            const side = ['front', 'left', 'right', 'back', 'top'].includes(o) ? blue : faceColor('none', o);
            const sideOverlay = {
                left: 'M95 18 L48 102 C60 110 73 112 92 114 Z',
                right: 'M95 18 L142 102 C130 110 117 112 98 114 Z',
                front: 'M95 18 L56 102 C66 116 124 116 134 102 Z',
                back: 'M95 18 L72 100 C82 94 108 94 118 100 Z',
                top: 'M95 18 L56 102 C66 116 124 116 134 102 Z'
            }[o];
            return `
                <svg class="rotation-svg" viewBox="0 0 190 140" role="img">
                    <path class="edge" d="M95 18 L48 102 C58 122 132 122 142 102 Z" fill="${side}"/>
                    ${sideOverlay ? `<path class="edge" d="${sideOverlay}" fill="${blue}"/>` : ''}
                    <ellipse class="edge" cx="95" cy="102" rx="47" ry="17" fill="${o === 'bottom' ? blue : faceColor('none', o, 'dark')}"/>
                </svg>
            `;
        }

        function pickRotationQuestion() {
            const targetShape = rotationShapeCycle[abilityState.rotationShapeTurn % rotationShapeCycle.length];
            abilityState.rotationShapeTurn += 1;
            const shapedPool = rotationQuestions
                .map((question, index) => ({ question, index, shape: question.shape || 'cube' }))
                .filter(item => item.shape === targetShape && item.index !== abilityState.lastRotationIndex);
            const pool = shapedPool.length
                ? shapedPool
                : rotationQuestions.map((question, index) => ({ question, index, shape: question.shape || 'cube' })).filter(item => item.shape === targetShape);
            const picked = pool[Math.floor(Math.random() * pool.length)];
            const index = picked.index;
            abilityState.lastRotationIndex = index;
            abilityState.lastRotationShape = picked.shape;
            abilityState.rotationNumber += 1;
            return picked.question;
        }

        document.querySelectorAll('.game-card').forEach(card => {
            card.addEventListener('click', () => {
                stopMemoryTimers();
                setActiveGame(card.dataset.game);
                if (card.dataset.game === 'memory') renderMemoryGame();
                if (card.dataset.game === 'rotation') renderRotationGame();
                if (card.dataset.game === 'quiz') {
                    abilityState.quizHost = 'gamePanel';
                    renderQuizGame();
                }
                if (card.dataset.game === 'netbuilder') renderNetBuilderGame();
            });
        });

        function renderMemoryGame() {
            stopMemoryTimers();
            abilityState.memoryTarget = [];
            abilityState.memorySelected = [];
            gamePanel.innerHTML = `
                <h2 class="text-2xl font-bold text-cyan-200">Spatial Memory Challenge</h2>
                <p class="text-slate-300 mt-2">Tiga bangun ruang akan muncul selama 3 detik dan bertukar posisi setiap detik. Ingat semua bentuknya.</p>
                <div id="memoryStage" class="memory-stage">Tekan tombol mulai untuk menampilkan bangun.</div>
                <div id="memoryChoices"></div>
                <p id="memoryFeedback" class="feedback"></p>
                <div class="flex flex-wrap gap-3">
                    <button id="memoryStartBtn" class="btn">Mulai Ronde</button>
                    <button id="memoryCheckBtn" class="btn" disabled>Cek Jawaban</button>
                    <button id="memoryNextBtn" class="btn hidden-section">Ronde Berikutnya</button>
                </div>`;
            document.getElementById('memoryStartBtn').addEventListener('click', startMemoryRound);
            document.getElementById('memoryCheckBtn').addEventListener('click', checkMemoryAnswer);
            document.getElementById('memoryNextBtn').addEventListener('click', renderMemoryGame);
        }

        function startMemoryRound() {
            const combo = memoryCombos[Math.floor(Math.random() * memoryCombos.length)];
            abilityState.memoryTarget = combo.map(getShapeById);
            abilityState.memorySelected = [];
            const endAt = Date.now() + 3000;
            let count = 3;
            document.getElementById('memoryStartBtn').disabled = true;
            document.getElementById('memoryFeedback').textContent = '';
            const renderStage = () => {
                count = Math.max(1, Math.ceil((endAt - Date.now()) / 1000));
                document.getElementById('memoryStage').innerHTML = `
                    <div>
                        <div class="countdown">${count}</div>
                        <div class="grid sm:grid-cols-3 gap-4 mt-3">
                            ${shuffleItems(abilityState.memoryTarget).map(shape => `<div class="choice-card">${spatialShapeHtml(shape.id)}<strong>${shape.label}</strong></div>`).join('')}
                        </div>
                    </div>`;
            };
            renderStage();
            abilityState.countdownTimer = setInterval(() => {
                renderStage();
            }, 350);
            abilityState.memoryEndTimer = setTimeout(() => {
                clearInterval(abilityState.countdownTimer);
                document.getElementById('memoryStage').innerHTML = '<strong class="text-xl">Tiga bangun apa saja yang kamu lihat?</strong>';
                renderMemoryChoices();
            }, 3000);
        }

        function renderMemoryChoices() {
            document.getElementById('memoryChoices').innerHTML = `<div class="choice-grid">${shuffleItems(gameShapes).map(shape => `<button class="choice-card memory-choice" data-id="${shape.id}">${spatialShapeHtml(shape.id)}<strong>${shape.label}</strong></button>`).join('')}</div>`;
            document.querySelectorAll('.memory-choice').forEach(choice => choice.addEventListener('click', () => toggleMemoryChoice(choice)));
        }

        function toggleMemoryChoice(choice) {
            const id = choice.dataset.id;
            if (abilityState.memorySelected.includes(id)) {
                abilityState.memorySelected = abilityState.memorySelected.filter(item => item !== id);
                choice.classList.remove('selected');
            } else if (abilityState.memorySelected.length < 3) {
                abilityState.memorySelected.push(id);
                choice.classList.add('selected');
            }
            document.getElementById('memoryCheckBtn').disabled = abilityState.memorySelected.length !== 3;
        }

        function checkMemoryAnswer() {
            const answerIds = abilityState.memoryTarget.map(shape => shape.id).sort();
            const selectedIds = [...abilityState.memorySelected].sort();
            const isCorrect = answerIds.join('|') === selectedIds.join('|');
            document.querySelectorAll('.memory-choice').forEach(choice => {
                const isAnswer = answerIds.includes(choice.dataset.id);
                choice.disabled = true;
                if (isAnswer) choice.classList.add('correct');
                if (choice.classList.contains('selected') && !isAnswer) choice.classList.add('wrong');
            });
            document.getElementById('memoryFeedback').textContent = isCorrect ? 'Benar! Kamu berhasil mengingat 3 bangun ruang yang berpindah posisi.' : 'Belum tepat, coba perhatikan bentuk yang muncul dan perpindahan posisinya.';
            if (isCorrect) addAbilityPoint();
            document.getElementById('memoryCheckBtn').disabled = true;
            document.getElementById('memoryNextBtn').classList.remove('hidden-section');
        }

        function renderRotationGame() {
            abilityState.rotationSelected = '';
            abilityState.rotationQuestion = pickRotationQuestion();
            const q = abilityState.rotationQuestion;
            const shape = q.shape || 'cube';
            const shapeLabel = rotationShapeMeta[shape].label;
            const optionPool = rotationOptionPools[shape] || Object.keys(orientationLabels);
            const allowedOptions = optionPool.includes(q.answer) ? optionPool : [q.answer, ...optionPool];
            const wrongOptions = shuffleItems(allowedOptions.filter(item => item !== q.answer)).slice(0, Math.min(3, allowedOptions.length - 1));
            const options = shuffleItems([q.answer, ...wrongOptions]);
            gamePanel.innerHTML = `
                <div class="quiz-meta mb-3">
                    <span class="quiz-badge">Soal ${abilityState.rotationNumber}</span>
                </div>
                <h2 class="text-2xl font-bold text-purple-200">Mental Rotation Challenge</h2>
                <div class="rotation-layout">
                    <div class="rotation-box"><div><p class="text-slate-400 mb-2">Bentuk Awal</p>${rotationVisual(shape, q.initial)}<strong>${shapeLabel} — ${orientationLabels[q.initial]}</strong></div></div>
                    <div class="text-center"><div class="rotation-arrow">${q.arrow}</div><strong>${q.instruction}</strong></div>
                    <div class="rotation-box" id="rotationResultBox"><div><p class="text-slate-400 mb-2">Hasil Rotasi</p><div class="text-7xl leading-none">?</div></div></div>
                </div>
                <div class="choice-grid">${options.map(option => `<button class="choice-card rotation-choice" data-id="${option}">${rotationVisual(shape, option)}<strong>${shapeLabel} — ${orientationLabels[option]}</strong></button>`).join('')}</div>
                <p id="rotationFeedback" class="feedback"></p>
                <p id="rotationExplanation" class="text-slate-300 min-h-[28px]"></p>
                <div class="flex flex-wrap gap-3 mt-3"><button id="rotationCheckBtn" class="btn" disabled>Cek Jawaban</button><button id="rotationNextBtn" class="btn hidden-section">Soal Rotasi Berikutnya</button></div>`;
            document.querySelectorAll('.rotation-choice').forEach(choice => choice.addEventListener('click', () => {
                document.querySelectorAll('.rotation-choice').forEach(item => item.classList.remove('selected'));
                choice.classList.add('selected');
                abilityState.rotationSelected = choice.dataset.id;
                const resultBox = document.getElementById('rotationResultBox');
                resultBox.classList.remove('correct', 'wrong');
                resultBox.innerHTML = `<div><p class="text-slate-400 mb-2">Hasil Pilihanmu</p>${rotationVisual(shape, choice.dataset.id)}<strong>${shapeLabel} — ${orientationLabels[choice.dataset.id]}</strong></div>`;
                document.getElementById('rotationCheckBtn').disabled = false;
            }));
            document.getElementById('rotationCheckBtn').addEventListener('click', checkRotationAnswer);
            document.getElementById('rotationNextBtn').addEventListener('click', renderRotationGame);
        }

        function checkRotationAnswer() {
            const q = abilityState.rotationQuestion;
            const isCorrect = abilityState.rotationSelected === q.answer;
            document.querySelectorAll('.rotation-choice').forEach(choice => {
                choice.disabled = true;
                if (choice.dataset.id === q.answer) choice.classList.add('correct');
                if (choice.classList.contains('selected') && !isCorrect) choice.classList.add('wrong');
            });
            const resultBox = document.getElementById('rotationResultBox');
            resultBox.classList.toggle('correct', isCorrect);
            resultBox.classList.toggle('wrong', !isCorrect);
            document.getElementById('rotationFeedback').textContent = isCorrect ? 'Tepat! Kamu berhasil membayangkan hasil rotasi.' : 'Belum tepat. Perhatikan arah rotasi dan posisi sisi biru.';
            document.getElementById('rotationExplanation').textContent = q.explanation;
            if (isCorrect) addAbilityPoint();
            document.getElementById('rotationCheckBtn').disabled = true;
            document.getElementById('rotationNextBtn').classList.remove('hidden-section');
        }

        function renderNetBuilderGame() {
            abilityState.netChallenge = builderChallenges[Math.floor(Math.random() * builderChallenges.length)];
            abilityState.netTarget = abilityState.netChallenge.target;
            const targetPattern = builderPatterns[abilityState.netTarget];
            gamePanel.innerHTML = `
                <h2 class="text-2xl font-bold text-blue-200">Net Builder Challenge</h2>
                <p class="text-slate-300 mt-2">Pilih potongan sisi yang tepat, susun di area grid, lalu lihat hasil jaring-jaringmu benar atau tidak.</p>
                <div class="glass p-4 mt-4">
                    <p class="small-label">Target Bangun Ruang</p>
                    <h3 id="netTargetTitle" class="text-2xl font-bold mt-1">${targetPattern.label}</h3>
                    <div class="fold-preview hologram mt-4">${foldPreviewSvg(targetPattern.preview, 'target')}</div>
                </div>
                <div class="builder-layout">
                    <div class="piece-bank">
                        <h3 class="font-bold text-cyan-200 mb-3">Bank Potongan Sisi</h3>
                        <div id="pieceList" class="piece-list"></div>
                    </div>
                    <div class="build-area">
                        <h3 class="font-bold text-cyan-200 mb-3">Area Susun</h3>
                        <div id="buildGrid" class="build-grid"></div>
                    </div>
                </div>
                <p id="netBuilderFeedback" class="feedback"></p>
                <p id="netBuilderExplanation" class="text-slate-300 min-h-[32px]"></p>
                <div class="flex flex-wrap gap-3 mt-3">
                    <button id="netStartBtn" class="btn">Mulai Tantangan</button>
                    <button id="netCheckBtn" class="btn" disabled>Cek Jaring-Jaring</button>
                    <button id="netNextBtn" class="btn hidden-section">Tantangan Berikutnya</button>
                </div>`;
            document.getElementById('netStartBtn').addEventListener('click', startNetBuilderChallenge);
            document.getElementById('netCheckBtn').addEventListener('click', checkNetBuilderAnswer);
            document.getElementById('netNextBtn').addEventListener('click', renderNetBuilderGame);
        }

        function startNetBuilderChallenge() {
            const pattern = builderPatterns[abilityState.netTarget];
            const pieceList = document.getElementById('pieceList');
            const buildGrid = document.getElementById('buildGrid');
            const allPieces = getNetBuilderBank(pattern);
            pieceList.innerHTML = allPieces.map(([role, label], index) => `
                <div class="net-piece ${pattern.shapeClass} side-piece-${role}" draggable="true" data-piece="piece-${index + 1}" data-role="${role}">${label}</div>
            `).join('');
            buildGrid.innerHTML = Array.from({ length: 16 }, (_, index) => `
                <div class="build-slot" data-slot="${index}" data-expected="${pattern.slots[index] || ''}"></div>
            `).join('');
            document.getElementById('netBuilderFeedback').textContent = '';
            document.getElementById('netBuilderExplanation').textContent = '';
            document.getElementById('netCheckBtn').disabled = true;
            document.getElementById('netNextBtn').classList.add('hidden-section');
            document.getElementById('netStartBtn').disabled = true;
            wireNetBuilderDragDrop();
        }

        function getNetBuilderBank(pattern) {
            const maxPieceCount = 18;
            const neededRoles = new Set(pattern.pieces.map(([role]) => role));
            const neededLabels = new Set(pattern.pieces.map(([, label]) => label));
            const distractors = [
                ...(pattern.extras || []),
                ...universalNetDistractors
            ].filter(([role, label]) => !neededRoles.has(role) && !neededLabels.has(label));
            const uniqueDistractors = [];
            const seenRoles = new Set();
            const seenLabels = new Set(neededLabels);
            distractors.forEach(piece => {
                if (!seenRoles.has(piece[0]) && !seenLabels.has(piece[1])) {
                    seenRoles.add(piece[0]);
                    seenLabels.add(piece[1]);
                    uniqueDistractors.push(piece);
                }
            });
            const distractorCount = Math.max(0, maxPieceCount - pattern.pieces.length);
            return shuffleItems([
                ...pattern.pieces,
                ...shuffleItems(uniqueDistractors).slice(0, distractorCount)
            ]);
        }

        function wireNetBuilderDragDrop() {
            document.querySelectorAll('.net-piece').forEach(piece => {
                piece.addEventListener('click', () => {
                    document.querySelectorAll('.net-piece').forEach(item => item.classList.remove('selected'));
                    piece.classList.add('selected');
                    abilityState.draggedPieceId = piece.dataset.piece;
                });
                piece.addEventListener('dragstart', event => {
                    abilityState.draggedPieceId = piece.dataset.piece;
                    piece.classList.add('dragging');
                    event.dataTransfer.setData('text/plain', piece.dataset.piece);
                });
                piece.addEventListener('dragend', () => piece.classList.remove('dragging'));
            });

            document.querySelectorAll('.build-slot').forEach(slot => {
                slot.addEventListener('dragover', event => {
                    event.preventDefault();
                    slot.classList.add('over');
                });
                slot.addEventListener('dragleave', () => slot.classList.remove('over'));
                slot.addEventListener('drop', event => {
                    event.preventDefault();
                    slot.classList.remove('over');
                    const pieceId = event.dataTransfer.getData('text/plain') || abilityState.draggedPieceId;
                    moveNetPieceToSlot(pieceId, slot);
                });
                slot.addEventListener('click', () => {
                    if (abilityState.draggedPieceId) moveNetPieceToSlot(abilityState.draggedPieceId, slot);
                });
            });

            document.getElementById('pieceList').addEventListener('dragover', event => event.preventDefault());
            document.getElementById('pieceList').addEventListener('drop', event => {
                event.preventDefault();
                const pieceId = event.dataTransfer.getData('text/plain') || abilityState.draggedPieceId;
                const piece = document.querySelector(`[data-piece="${pieceId}"]`);
                if (piece) {
                    document.getElementById('pieceList').appendChild(piece);
                    piece.classList.remove('selected');
                }
                updateNetBuilderCheckState();
            });
        }

        function moveNetPieceToSlot(pieceId, slot) {
            const piece = document.querySelector(`[data-piece="${pieceId}"]`);
            if (!piece || slot.children.length) return;
            slot.appendChild(piece);
            piece.classList.remove('selected');
            abilityState.draggedPieceId = '';
            updateNetBuilderCheckState();
        }

        function updateNetBuilderCheckState() {
            const expectedCount = builderPatterns[abilityState.netTarget].pieces.length;
            document.getElementById('netCheckBtn').disabled = document.querySelectorAll('.build-slot .net-piece').length !== expectedCount;
        }

        function checkNetBuilderAnswer() {
            const pattern = builderPatterns[abilityState.netTarget];
            let isCorrect = true;
            document.querySelectorAll('.build-slot').forEach(slot => {
                const piece = slot.querySelector('.net-piece');
                const expected = slot.dataset.expected;
                const slotCorrect = expected ? piece?.dataset.role === expected : !piece;
                if (!slotCorrect) isCorrect = false;
                slot.classList.toggle('correct', !!expected && slotCorrect);
                slot.classList.toggle('wrong', !slotCorrect && !!piece);
            });
            document.getElementById('netBuilderFeedback').textContent = isCorrect
                ? 'Benar! Susunan jaring-jaringmu sudah bisa dilipat menjadi bangun ruang.'
                : 'Belum tepat. Ada potongan yang belum berada di posisi lipatan yang sesuai.';
            document.getElementById('netBuilderExplanation').textContent = `${abilityState.netChallenge.explanation} ${pattern.solution}`;
            if (isCorrect) addAbilityPoint();
            document.getElementById('netCheckBtn').disabled = true;
            document.getElementById('netNextBtn').classList.remove('hidden-section');
        }

        function renderNetBuilderPreview(pattern, isCorrect) {
            const preview = document.getElementById('netPreview');
            preview.classList.remove('hidden-section');
            preview.innerHTML = `
                <div class="net-preview-panel">
                    <h3 class="font-bold text-cyan-200">Hasil Bangun dari Susunanmu</h3>
                    <div class="fold-preview hologram ${isCorrect ? '' : 'invalid'}">${foldPreviewSvg(pattern.preview, isCorrect ? 'student' : 'attempt')}</div>
                    <p class="text-slate-300 text-sm">${isCorrect ? 'Susunanmu dapat dilipat menjadi bangun ruang utuh.' : 'Ilustrasi hologram menunjukkan bentuk yang dituju, tetapi susunan sisi belum valid untuk dilipat.'}</p>
                </div>
                <div class="net-preview-panel">
                    <h3 class="font-bold text-cyan-200">Bentuk Target</h3>
                    <div class="fold-preview hologram">${foldPreviewSvg(pattern.preview, 'target')}</div>
                    <p class="text-slate-300 text-sm">Target dibuat abu-abu agar tidak memberi petunjuk warna jawaban.</p>
                </div>
            `;
        }

        function foldPreviewSvg(type, mode = 'student') {
            const isTarget = mode === 'target';
            const isAttempt = mode === 'attempt';
            const main = isTarget ? '#7b8797' : isAttempt ? '#60a5fa' : '#2faef7';
            const light = isTarget ? '#a7b0bd' : isAttempt ? '#93c5fd' : '#75d5ff';
            const mid = isTarget ? '#8793a3' : isAttempt ? '#60a5fa' : '#38bdf8';
            const dark = isTarget ? '#5f6b7a' : isAttempt ? '#3b82f6' : '#2563eb';
            const base = isTarget ? '#6f7b8b' : isAttempt ? '#64748b' : '#64748b';
            const opacity = isAttempt ? '0.68' : '1';
            const svgs = {
                cube: `<svg viewBox="0 0 240 170" opacity="${opacity}"><polygon class="fold-edge" points="66,54 120,26 174,54 120,84" fill="${light}"/><polygon class="fold-edge" points="66,54 120,84 120,142 66,112" fill="${mid}"/><polygon class="fold-edge" points="120,84 174,54 174,112 120,142" fill="${dark}"/></svg>`,
                cuboid: `<svg viewBox="0 0 240 170" opacity="${opacity}"><polygon class="fold-edge" points="42,64 110,34 196,62 126,96" fill="${light}"/><polygon class="fold-edge" points="42,64 126,96 126,136 42,104" fill="${mid}"/><polygon class="fold-edge" points="126,96 196,62 196,102 126,136" fill="${dark}"/></svg>`,
                prism: `<svg viewBox="0 0 240 170" opacity="${opacity}"><polygon class="fold-edge" points="42,126 82,42 124,126" fill="${mid}"/><polygon class="fold-edge" points="124,126 82,42 166,58 202,134" fill="${dark}"/><polygon class="fold-edge" points="82,42 166,58 202,134 124,126" fill="${light}"/></svg>`,
                pyramid: `<svg viewBox="0 0 240 170" opacity="${opacity}"><polygon class="fold-edge" points="120,24 48,126 120,150" fill="${mid}"/><polygon class="fold-edge" points="120,24 120,150 192,126" fill="${dark}"/><polygon class="fold-edge" points="48,126 120,150 192,126 120,96" fill="${base}"/></svg>`,
                cylinder: `<svg viewBox="0 0 240 170" opacity="${opacity}"><path class="fold-edge" d="M70 44 C70 24 170 24 170 44 L170 122 C170 142 70 142 70 122 Z" fill="${mid}"/><path class="fold-edge" d="M70 44 C70 24 170 24 170 44 C170 64 70 64 70 44 Z" fill="${light}"/><path class="fold-edge" d="M70 122 C70 142 170 142 170 122 C170 102 70 102 70 122 Z" fill="${dark}"/></svg>`,
                cone: `<svg viewBox="0 0 240 170" opacity="${opacity}"><path class="fold-edge" d="M120 22 L54 120 C68 148 172 148 186 120 Z" fill="${mid}"/><ellipse class="fold-edge" cx="120" cy="120" rx="66" ry="24" fill="${dark}"/><path class="fold-edge" d="M120 22 L88 122 C104 132 136 132 152 122 Z" fill="${main}" opacity="0.62"/></svg>`
            };
            return svgs[type] || svgs.cube;
        }

        function renderQuizGame() {
            abilityState.quizSelected = '';
            const sessionQuestions = quizSessions[abilityState.quizSession - 1] || quizSessions[0];
            const index = Math.min(abilityState.quizIndex, sessionQuestions.length - 1);
            const quiz = sessionQuestions[index];
            const answerOrder = getQuizOptionOrder(abilityState.quizSession, index, quiz.options.length);
            const orderedOptions = answerOrder.map(optionIndex => quiz.options[optionIndex]);
            const isLastQuestion = index >= sessionQuestions.length - 1;
            const progress = Math.round(((index + 1) / sessionQuestions.length) * 100);
            const quizPanel = document.getElementById(abilityState.quizHost) || gamePanel;
            quizPanel.innerHTML = `
                <h2 class="text-2xl font-bold text-blue-200 text-center">Active Recall Quiz</h2>
                <div class="quiz-meta mt-3">
                    <span class="quiz-badge">Sesi ${abilityState.quizSession}/3</span>
                    <span class="quiz-badge">Soal ${index + 1}/${sessionQuestions.length}</span>
                    <span class="quiz-badge">${quiz.category}</span>
                    <span id="quizResultBadge" class="quiz-badge hidden-section">✓ Benar</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
                <h3 class="text-xl md:text-2xl font-bold mt-5">${quiz.question}</h3>
                <div class="choice-grid">${orderedOptions.map(option => `<button class="choice-card quiz-choice" data-answer="${option}"><strong>${option}</strong></button>`).join('')}</div>
                <p id="quizFeedback" class="feedback"></p>
                <p id="quizExplanation" class="text-slate-300 min-h-[32px]"></p>
                <div class="flex flex-wrap justify-center gap-3 mt-5"><button id="quizCheckBtn" class="btn" disabled>Cek Jawaban</button><button id="quizNextBtn" class="btn hidden-section">${isLastQuestion ? 'Akhiri Sesi' : 'Soal Berikutnya'}</button></div>`;
            document.querySelectorAll('.quiz-choice').forEach(choice => choice.addEventListener('click', () => {
                document.querySelectorAll('.quiz-choice').forEach(item => item.classList.remove('selected'));
                choice.classList.add('selected');
                abilityState.quizSelected = choice.dataset.answer;
                document.getElementById('quizCheckBtn').disabled = false;
            }));
            document.getElementById('quizCheckBtn').addEventListener('click', checkQuizAnswer);
            document.getElementById('quizNextBtn').addEventListener('click', () => {
                if (abilityState.quizIndex >= sessionQuestions.length - 1) {
                    renderQuizSessionComplete();
                } else {
                    abilityState.quizIndex += 1;
                    renderQuizGame();
                }
            });
        }

        function getQuizOptionOrder(session, index, optionCount) {
            const targetAnswerSlot = (index + session - 1) % optionCount;
            const order = Array.from({ length: optionCount }, (_, itemIndex) => itemIndex);
            const answerIndex = 0;
            order.splice(answerIndex, 1);
            order.splice(targetAnswerSlot, 0, answerIndex);
            return order;
        }

        function checkQuizAnswer() {
            const sessionQuestions = quizSessions[abilityState.quizSession - 1] || quizSessions[0];
            const quiz = sessionQuestions[abilityState.quizIndex];
            const isCorrect = abilityState.quizSelected === quiz.answer;
            document.querySelectorAll('.quiz-choice').forEach(choice => {
                choice.disabled = true;
                if (choice.dataset.answer === quiz.answer) choice.classList.add('correct');
                if (choice.classList.contains('selected') && !isCorrect) choice.classList.add('wrong');
            });
            document.getElementById('quizFeedback').textContent = isCorrect ? 'Benar! Jawabanmu tepat.' : 'Belum tepat. Cek pembahasannya dan coba soal berikutnya.';
            document.getElementById('quizExplanation').textContent = quiz.explanation;
            if (isCorrect) {
                addAbilityPoint();
                document.getElementById('quizResultBadge').classList.remove('hidden-section');
            }
            document.getElementById('quizCheckBtn').disabled = true;
            document.getElementById('quizNextBtn').classList.remove('hidden-section');
        }

        function renderQuizSessionComplete() {
            const quizPanel = document.getElementById(abilityState.quizHost) || gamePanel;
            const hasNextSession = abilityState.quizSession < quizSessions.length;
            quizPanel.innerHTML = `
                <div class="text-center max-w-3xl mx-auto">
                    <span class="quiz-badge">Sesi ${abilityState.quizSession} selesai</span>
                    <h2 class="text-3xl font-bold text-cyan-200 mt-4">Kerja bagus, sesi ini selesai.</h2>
                    <p class="text-slate-300 mt-3">${hasNextSession ? 'Kamu bisa lanjut ke sesi berikutnya dengan soal yang lebih menantang.' : 'Semua sesi Active Recall sudah selesai.'}</p>
                    <div class="flex flex-wrap justify-center gap-3 mt-6">
                        ${hasNextSession ? '<button id="quizNextSessionBtn" class="btn btn-primary">Next Sesi</button>' : ''}
                        <button id="quizBackBtn" class="btn">Kembali ke Eksplorasi</button>
                    </div>
                </div>`;
            const nextSessionBtn = document.getElementById('quizNextSessionBtn');
            if (nextSessionBtn) {
                nextSessionBtn.addEventListener('click', () => {
                    abilityState.quizSession += 1;
                    abilityState.quizIndex = 0;
                    renderQuizGame();
                });
            }
            document.getElementById('quizBackBtn').addEventListener('click', () => {
                if (abilityState.quizHost === 'explorationQuizPanel') {
                    document.getElementById('explorationQuizPanel').classList.add('hidden-section');
                    document.getElementById('goQuizBtn').scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    resetAbilityHome();
                }
            });
        }

        updateAbilityScore();
    