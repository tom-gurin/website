// Interactive toggle + threshold slider
// The OFF/ON toggle sits at the top right. OFF = threshold 1.1 (no pass through)
// and hides the cam button and slider. ON shows them and uses the slider value
// (default 0.89). Slider: left = threshold 1.0, right = threshold 0.5.
const THRESH_KEY = 'threshold';
const TOGGLE_KEY = 'interactiveOn';
const OFF_THRESHOLD = 1.1;
const ON_DEFAULT_THRESHOLD = 0.89;

let interactiveOn = false;
let userThreshold = ON_DEFAULT_THRESHOLD;
// Effective threshold read by the Hydra code.
let threshold = OFF_THRESHOLD;

function loadSavedState() {
    try {
        const saved = parseFloat(localStorage.getItem(THRESH_KEY));
        userThreshold = isNaN(saved) ? ON_DEFAULT_THRESHOLD : saved;
        interactiveOn = localStorage.getItem(TOGGLE_KEY) === 'true';
    } catch (e) {}
}

// Build the controls: toggle on top, cam button + slider in a panel below.
const interactiveControls = document.createElement('div');
interactiveControls.id = 'interactiveControls';
btn.insertAdjacentElement('beforebegin', interactiveControls);

const interactiveToggle = document.createElement('button');
interactiveToggle.id = 'interactiveToggle';
interactiveToggle.setAttribute('aria-label', 'Interactive mode');
interactiveToggle.innerHTML = '<span class="off">OFF</span>/<span class="on">ON</span>';
interactiveControls.appendChild(interactiveToggle);

const interactivePanel = document.createElement('div');
interactivePanel.id = 'interactivePanel';
interactiveControls.appendChild(interactivePanel);

const threshControl = document.createElement('div');
threshControl.id = 'threshControl';
const threshSlider = document.createElement('input');
threshSlider.type = 'range';
threshSlider.id = 'threshSlider';
threshSlider.setAttribute('aria-label', 'Threshold');
threshSlider.min = '0.5';
threshSlider.max = '1.0';
threshSlider.step = '0.01';
threshControl.appendChild(threshSlider);
interactivePanel.appendChild(threshControl);
interactivePanel.appendChild(btn);

function applyState() {
    threshold = interactiveOn ? userThreshold : OFF_THRESHOLD;
    threshSlider.value = (1.5 - userThreshold).toFixed(2);
    interactiveToggle.classList.toggle('on', interactiveOn);
    interactiveToggle.setAttribute('aria-pressed', interactiveOn);
    interactivePanel.hidden = !interactiveOn;
}

threshSlider.addEventListener('input', () => {
    userThreshold = 1.5 - parseFloat(threshSlider.value);
    try { localStorage.setItem(THRESH_KEY, userThreshold); } catch (e) {}
    applyState();
});

interactiveToggle.addEventListener('click', () => {
    interactiveOn = !interactiveOn;
    try { localStorage.setItem(TOGGLE_KEY, interactiveOn); } catch (e) {}
    // Turning interactive mode off also leaves cam mode.
    if (!interactiveOn && interactiveMode) disableInteractiveMode();
    applyState();
});

// Pick up changes made on another page: when returning with the back button
// (page restored from cache) or when another open tab changes the controls.
window.addEventListener('pageshow', (e) => {
    if (e.persisted) { loadSavedState(); applyState(); }
});
window.addEventListener('storage', (e) => {
    if (e.key === THRESH_KEY || e.key === TOGGLE_KEY) { loadSavedState(); applyState(); }
});

loadSavedState();
applyState();

// Use in Hydra code as .thresh(thresholdFor(.7)). The argument is kept for
// compatibility but no longer used: the toggle and slider decide the value.
function thresholdFor(pageDefault) {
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
                        btn.textContent = "[Stop Webcam]";
                        btn.classList.add("active");
                        interactiveMode = true;
                    };
                })
                .catch(err => {
                    console.warn("Camera not available:", err);
                    btn.textContent = "[Camera Not Available]";
                    setTimeout(() => {
                        btn.textContent = "[Use Webcam]";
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

            btn.textContent = "[Use Webcam]";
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
            if (interactiveOn && localStorage.getItem('camModeActive') === 'true') {
                enableInteractiveMode();
            }
        };