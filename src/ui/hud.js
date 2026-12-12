// Mensagens na tela e menu lateral.

function showErrorOnScreen(msg) {
    let errDiv = document.getElementById('webgl-error');
    if (!errDiv) {
        errDiv = document.createElement('div');
        errDiv.id = 'webgl-error';
        errDiv.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#221818;border:2px solid #e04444;color:#fff;padding:24px;border-radius:12px;z-index:9999;font-family:sans-serif;max-width:90%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,0.8);';
        document.body.appendChild(errDiv);
    }
    errDiv.innerHTML = `
        <h3 style="color:#ff6b6b;margin-bottom:10px;">Erro ao carregar o 3D</h3>
        <p style="font-size:14px;color:#ccc;margin-bottom:14px;">${msg}</p>
        <button onclick="location.reload()" style="background:#c5a882;border:0;color:#121316;padding:8px 18px;border-radius:6px;font-weight:700;cursor:pointer;">Recarregar</button>
    `;
    errDiv.style.display = 'block';
}

function showDoorToast(msg) {
    let toast = document.getElementById('door-toast');
    if (!toast) return;
    toast.innerText = msg;
    toast.style.display = 'block';
    toast.style.opacity = '1';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => { toast.style.display = 'none'; }, 300);
    }, 1400);
}

// Sidebar Drawer Toggle for Mobile
function toggleSidebar() {
    const aside = document.querySelector('aside');
    if (!aside) return;
    if (window.innerWidth > 768) {
        aside.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-collapsed', aside.classList.contains('collapsed'));
        updateCameraFov();
        if (currentMode !== 'fps') frameApartment(true);
    } else {
        aside.classList.toggle('open');
    }
}

function closeSidebar() {
    const aside = document.querySelector('aside');
    if (aside) aside.classList.remove('open');
}
