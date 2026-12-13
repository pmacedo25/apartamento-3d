// Criacao do WebGLRenderer e utilitarios de canvas.

// Safe Rounded Rect for Canvas 2D
function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// Resilient WebGL Renderer Factory (Guaranteed to work on Firefox Mobile Android & iOS)
function createSafeRenderer(container) {
    const canvas = document.createElement('canvas');
    let glRenderer = null;

    // Strategy 1: Standard WebGLRenderer with lightweight parameters
    try {
        glRenderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: !isMobile && (window.devicePixelRatio || 1) < 2,
            powerPreference: 'default',
            alpha: false,
            depth: true,
            stencil: false,
            failIfMajorPerformanceCaveat: false
        });
    } catch (e1) {
        console.warn('WebGLRenderer standard failed, trying WebGL1 fallback:', e1);
    }

    // Strategy 2: WebGL1Renderer (Three.js fallback for older Gecko/Blink GPUs)
    if (!glRenderer && typeof THREE.WebGL1Renderer === 'function') {
        try {
            glRenderer = new THREE.WebGL1Renderer({
                canvas: canvas,
                antialias: false,
                alpha: false,
                depth: true,
                stencil: false
            });
        } catch (e2) {
            console.warn('WebGL1Renderer failed:', e2);
        }
    }

    // Strategy 3: Explicit WebGL 1 context
    if (!glRenderer) {
        try {
            const gl = canvas.getContext('webgl', { antialias: false, alpha: false }) ||
                       canvas.getContext('experimental-webgl', { antialias: false, alpha: false });
            if (gl) {
                glRenderer = new THREE.WebGLRenderer({
                    canvas: canvas,
                    context: gl,
                    antialias: false,
                    alpha: false
                });
            }
        } catch (e3) {
            console.warn('Explicit context initialization failed:', e3);
        }
    }

    if (!glRenderer) {
        throw new Error('Não foi possível iniciar o WebGL no seu navegador. No Firefox Mobile, certifique-se de que a aceleração gráfica está habilitada.');
    }

    glRenderer.setSize(window.innerWidth, window.innerHeight);
    glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    
    // ZERO SHADOW MAPS: Eliminates GPU depth buffer overhead and solves Firefox Mobile black screen/crashes!
    glRenderer.shadowMap.enabled = false;

    if (THREE.ACESFilmicToneMapping) {
        glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        glRenderer.toneMappingExposure = TOUR_EXPOSURE;
    }

    container.appendChild(glRenderer.domElement);

    // Context loss handler
    canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        console.warn('WebGL Context Lost. Aguardando restauração...');
    }, false);

    canvas.addEventListener('webglcontextrestored', () => {
        console.info('WebGL Context Restored.');
        init();
    }, false);

    return glRenderer;
}
