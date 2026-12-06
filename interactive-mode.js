// Threshold slider
// left = threshold 1.05 (no pass through), right = threshold 0.5. Bar fills up as the threshold goes down.
const THRESH_KEY = 'threshold';
// Where the slider sits before a page's Hydra code calls thresholdFor(), so it
// doesn't jump on load. Keep in step with the pageDefault the pages pass.
const INITIAL_THRESHOLD = 1.0;
let threshold = null;

function loadSavedThreshold() {
    try {
        const saved = parseFloat(localStorage.getItem(THRESH_KEY));
        if (!isNaN(saved)) threshold = saved;
    } catch (e) {}
}

const threshControl = document.createElement('div');
threshControl.id = 'threshControl';
const threshSlider = document.createElement('input');
threshSlider.type = 'range';
threshSlider.id = 'threshSlider';
threshSlider.setAttribute('aria-label', 'Threshold');
threshSlider.min = '0.45';
threshSlider.max = '1.0';
threshSlider.step = '0.01';
threshSlider.value = (1.5 - INITIAL_THRESHOLD).toFixed(2);
threshControl.appendChild(threshSlider);
btn.insertAdjacentElement('afterend', threshControl);

function syncThreshSlider() {
    if (threshold !== null) threshSlider.value = (1.5 - threshold).toFixed(2);
}

threshSlider.addEventListener('input', () => {
    threshold = 1.5 - parseFloat(threshSlider.value);
    try { localStorage.setItem(THRESH_KEY, threshold); } catch (e) {}
});

// Pick up changes made on another page: when returning with the back button
// (page restored from cache) or when another open tab moves its slider.
window.addEventListener('pageshow', (e) => {
    if (e.persisted) { loadSavedThreshold(); syncThreshSlider(); }
});
window.addEventListener('storage', (e) => {
    if (e.key === THRESH_KEY) { loadSavedThreshold(); syncThreshSlider(); }
});

loadSavedThreshold();
syncThreshSlider();

// Use in Hydra code as .thresh(thresholdFor(.7)), where .7 is this page's
// default when the visitor hasn't set a value yet.
function thresholdFor(pageDefault) {
    if (threshold === null) threshold = pageDefault;
    syncThreshSlider();
    return () => threshold;
}

function enableInteractiveMode() {
            localStorage.setItem('camModeActive', 'true');
            camVideo = document.createElement("video");
            camVideo.autoplay = true;
            camVideo.playsInline = true;
            camVideo.muted = true;
            camVideo.style.display = "none"; 
            document.body.appendChild(camVideo);

            navigator.mediaDevices.getUserMedia({ video: true })
                .then(mediaStream => {
                    stream = mediaStream;
                    camVideo.srcObject = stream;
                    camVideo.onloadedmetadata = () => {
                        camVideo.play();
                        s0.init({ src: camVideo });
                        console.log("Camera initialized in Hydra.");
                        btn.textContent = "[Exit Cam Mode]";
                        btn.classList.add("active");
                        interactiveMode = true;
                    };
                })
                .catch(err => {
                    console.warn("Camera not available:", err);
                    btn.textContent = "[Camera Not Available]";
                    setTimeout(() => {
                        btn.textContent = "[Enter Cam Mode]";
                    }, 2000);
                });
        }

        function disableInteractiveMode() {
            localStorage.removeItem('camModeActive');
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                stream = null;
            }
            if (camVideo) {
                camVideo.srcObject = null;
                camVideo.remove();
                camVideo = null;
            }
            
            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
            if (!isIOS) {
                s0.initVideo("https://upload.wikimedia.org/wikipedia/commons/6/6b/Dieta_digital_pode_ser_sa%C3%ADda_para_uso_seguro_da_internet%2C_diz_diretor_da_Safernet.webm");
            }

            btn.textContent = "[Enter Cam Mode]";
            btn.classList.remove("active");
            interactiveMode = false;
            console.log("Interactive mode disabled.");
        }

        btn.addEventListener('click', () => {
            if (!interactiveMode) {
                enableInteractiveMode();
            } else {
                disableInteractiveMode();
            }
        });


       window.onload = () => {
            initHydra();
            
            // Auto-enable cam mode if it was active
            if (localStorage.getItem('camModeActive') === 'true') {
                enableInteractiveMode();
            }
        };