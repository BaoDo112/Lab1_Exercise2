// Current mode: 'drum' or 'piano'
var currentMode = 'drum';

// Create Web Audio API context
var audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Function to switch between drum and piano mode
function switchMode(mode) {
    currentMode = mode;
    
    // Hide both sections first
    document.getElementById('drumSection').classList.remove('active-mode');
    document.getElementById('pianoSection').classList.remove('active-mode');
    
    // Remove active class from both buttons
    document.getElementById('drumModeBtn').classList.remove('active');
    document.getElementById('pianoModeBtn').classList.remove('active');
    
    // Show selected section and activate button
    if (mode === 'drum') {
        document.getElementById('drumSection').classList.add('active-mode');
        document.getElementById('drumModeBtn').classList.add('active');
    } else {
        document.getElementById('pianoSection').classList.add('active-mode');
        document.getElementById('pianoModeBtn').classList.add('active');
    }
}

// ===== DRUM KIT FUNCTIONALITY =====

// Function to create drum sounds using Web Audio API
function createDrumSound(type) {
    var oscillator = audioContext.createOscillator();
    var gainNode = audioContext.createGain();
    var filter = audioContext.createBiquadFilter();
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    var now = audioContext.currentTime;
    
    // Different sound characteristics for each drum type
    if (type === 'kick') {
        // Kick drum - low frequency boom
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.3);
        gainNode.gain.setValueAtTime(1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
    } else if (type === 'snare') {
        // Snare - white noise with decay
        oscillator.type = 'triangle';
        filter.type = 'highpass';
        filter.frequency.value = 1000;
        oscillator.frequency.value = 200;
        gainNode.gain.setValueAtTime(0.5, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    } else if (type === 'hihat') {
        // Hi-hat - high frequency short sound
        oscillator.type = 'square';
        filter.type = 'highpass';
        filter.frequency.value = 7000;
        oscillator.frequency.value = 250;
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.start(now);
        oscillator.stop(now + 0.1);
    } else if (type === 'crash') {
        // Crash cymbal - sustained high frequencies
        oscillator.type = 'sawtooth';
        filter.type = 'highpass';
        filter.frequency.value = 3000;
        oscillator.frequency.value = 300;
        gainNode.gain.setValueAtTime(0.4, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        oscillator.start(now);
        oscillator.stop(now + 0.8);
    } else if (type.indexOf('tom') === 0) {
        // Tom drums - mid frequency with decay
        var frequency = 150;
        if (type === 'tom1') frequency = 180;
        if (type === 'tom2') frequency = 150;
        if (type === 'tom3') frequency = 120;
        if (type === 'tom4') frequency = 90;
        
        oscillator.frequency.setValueAtTime(frequency, now);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.5, now + 0.3);
        gainNode.gain.setValueAtTime(0.7, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
    }
}

// Get all drum buttons
var drumButtons = document.querySelectorAll("#drumSection .drum");

// Add click event listener to each drum
for (var i = 0; i < drumButtons.length; i++) {
    drumButtons[i].addEventListener("click", function() {
        var key = this.getAttribute("data-key");
        var drumType = this.getAttribute("data-drum");
        createDrumSound(drumType);
        animateDrum(key);
    });
}

// Function to animate drum when hit
function animateDrum(key) {
    var drum = document.querySelector("#drumSection .drum[data-key='" + key + "']");
    
    if (drum) {
        drum.classList.add("pressed");
        
        setTimeout(function() {
            drum.classList.remove("pressed");
        }, 150);
    }
}

// ===== PIANO FUNCTIONALITY =====

// Get all piano keys
var pianoKeys = document.querySelectorAll("#pianoSection .piano-key");

// Add click event listener to each piano key
for (var i = 0; i < pianoKeys.length; i++) {
    pianoKeys[i].addEventListener("click", function() {
        var key = this.getAttribute("data-key");
        var frequency = parseFloat(this.getAttribute("data-freq"));
        playPianoSound(frequency);
        animatePianoKey(key);
    });
}

// Function to play realistic piano sound using Web Audio API
function playPianoSound(frequency) {
    var now = audioContext.currentTime;
    
    // Create multiple oscillators for harmonics (more realistic piano sound)
    var oscillators = [];
    var gains = [];
    
    // Fundamental frequency (main note)
    var osc1 = audioContext.createOscillator();
    var gain1 = audioContext.createGain();
    osc1.frequency.value = frequency;
    osc1.type = 'triangle'; // Triangle wave sounds more piano-like
    
    // Second harmonic (adds richness)
    var osc2 = audioContext.createOscillator();
    var gain2 = audioContext.createGain();
    osc2.frequency.value = frequency * 2;
    osc2.type = 'triangle';
    
    // Third harmonic (adds brightness)
    var osc3 = audioContext.createOscillator();
    var gain3 = audioContext.createGain();
    osc3.frequency.value = frequency * 3;
    osc3.type = 'sine';
    
    // Connect oscillators to gains
    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);
    
    // Create a master gain for overall volume
    var masterGain = audioContext.createGain();
    gain1.connect(masterGain);
    gain2.connect(masterGain);
    gain3.connect(masterGain);
    masterGain.connect(audioContext.destination);
    
    // Set individual oscillator volumes
    gain1.gain.value = 0.4; // Main note
    gain2.gain.value = 0.2; // Second harmonic
    gain3.gain.value = 0.1; // Third harmonic
    
    // Create realistic piano envelope (ADSR)
    // Attack
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.8, now + 0.005);
    
    // Decay
    masterGain.gain.linearRampToValueAtTime(0.6, now + 0.1);
    
    // Sustain
    masterGain.gain.linearRampToValueAtTime(0.4, now + 0.3);
    
    // Release
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    
    // Start all oscillators
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    
    // Stop all oscillators
    osc1.stop(now + 1.5);
    osc2.stop(now + 1.5);
    osc3.stop(now + 1.5);
}

// Function to animate piano key when pressed
function animatePianoKey(key) {
    var pianoKey = document.querySelector("#pianoSection .piano-key[data-key='" + key + "']");
    
    if (pianoKey) {
        pianoKey.classList.add("pressed");
        
        setTimeout(function() {
            pianoKey.classList.remove("pressed");
        }, 150);
    }
}

// ===== KEYBOARD EVENT LISTENER =====

// Add keyboard event listener for both modes
document.addEventListener("keypress", function(event) {
    var key = event.key.toLowerCase();
    
    // Check which mode is active and play appropriate sound
    if (currentMode === 'drum') {
        // Drum mode - find the drum element
        var drum = document.querySelector("#drumSection .drum[data-key='" + key + "']");
        if (drum) {
            var drumType = drum.getAttribute("data-drum");
            createDrumSound(drumType);
            animateDrum(key);
        }
    } else {
        // Piano mode - find the key element and play its sound
        var pianoKey = document.querySelector("#pianoSection .piano-key[data-key='" + key + "']");
        if (pianoKey) {
            var frequency = parseFloat(pianoKey.getAttribute("data-freq"));
            playPianoSound(frequency);
            animatePianoKey(key);
        }
    }
});
