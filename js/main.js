import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let scene, camera, renderer, controls, carModel;

// 1. تشغيل الـ 3D
function init3D() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1e);
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(5, 3, 8);
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("scene"), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    scene.add(new THREE.AmbientLight(0xffffff, 2));
    controls = new OrbitControls(camera, renderer.domElement);
    function anim() { requestAnimationFrame(anim); controls.update(); renderer.render(scene, camera); }
    anim();
}

// 2. التحقق من الدفع عند تشغيل الصفحة (الحل الجذري)
function checkStatus() {
    if (localStorage.getItem('dz_paid') === 'true') {
        document.getElementById('guestActions').style.display = 'none';
        document.getElementById('car-step').style.display = 'block';
    }
}

// 3. دوال الواجهة
window.openM = () => document.getElementById('payModal').style.display = 'flex';
window.closeM = () => document.getElementById('payModal').style.display = 'none';
window.selectP = (role, price, el) => {
    window.selectedRole = role;
    document.querySelectorAll('.plan').forEach(p => p.classList.remove('active-plan'));
    el.classList.add('active-plan');
};

window.confirmP = async () => {
    const name = document.getElementById('u_name').value;
    if (!name || !window.selectedRole) return alert("عمر البيانات!");

    // حفظ الحالة في المتصفح فوراً قبل أي Refresh
    localStorage.setItem('dz_paid', 'true');
    localStorage.setItem('user_name', name);

    // إرسال البيانات للبايثون (اختياري، حتى لو فشل المشروع يكمل)
    try {
        await fetch('http://127.0.0.1:8000/register-subscription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ first_name: name, plan: window.selectedRole })
        });
    } catch (e) { console.log("سيرفر البايثون طافي، بصح معليش!"); }

    // تغيير الواجهة
    document.getElementById('payModal').style.display = 'none';
    document.getElementById('guestActions').style.display = 'none';
    document.getElementById('car-step').style.display = 'block';
};

window.loadCar3D = () => {
    const carName = document.getElementById('carInput').value;
    if (!carName) return alert("اكتب اسم السيارة!");
    
    document.getElementById('car-step').style.display = 'none';
    document.getElementById('ai-step').style.display = 'block';

    new GLTFLoader().load('assets/car.glb', (gltf) => {
        if(carModel) scene.remove(carModel);
        carModel = gltf.scene;
        scene.add(carModel);
    });
};

window.runAI = () => {
    const btn = document.getElementById('aiBtn');
    btn.innerText = "جاري التوليد...";
    const prompt = `${document.getElementById('carInput').value}, ${document.getElementById('aiInput').value}, 8k realistic`;
    const img = document.getElementById('aiResult');
    img.src = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?nologo=true&seed=${Math.random()}`;
    img.style.display = "block";
    img.onload = () => btn.innerText = "تعديل جديد";
};

// زر الخروج لمسح الذاكرة والبدء من جديد
window.resetApp = () => {
    localStorage.clear();
    location.reload();
};

init3D();
checkStatus();