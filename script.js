/* ============================================
   InterviewPro - JavaScript Functionality
   ============================================ */

let meetingSeconds = 0;
let tabSwitchCount = 0;
let hotkeyAttemptCount = 0;
let isChatOpen = true;

// Meeting Timer
function startMeetingTimer() {
    setInterval(() => {
        meetingSeconds++;
        const hours = Math.floor(meetingSeconds / 3600);
        const minutes = Math.floor((meetingSeconds % 3600) / 60);
        const seconds = meetingSeconds % 60;
        document.getElementById('meetingTime').textContent = 
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

// Notification System
function showNotification(message) {
    const toast = document.getElementById('notificationToast');
    document.getElementById('notificationMessage').textContent = message;
    toast.classList.add('show');
    setTimeout(() => hideNotification(), 5000);
}

function hideNotification() {
    document.getElementById('notificationToast').classList.remove('show');
}

// Tab Detection (Page Visibility API)
function setupTabDetection() {
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            tabSwitchCount++;
            showNotification(`Tab switching is not allowed! Warning #${tabSwitchCount}. Interviewer notified.`);
            addSystemMessage(`⚠️ Tab switch detected (Violation #${tabSwitchCount})`);
        }
    });

    window.addEventListener('blur', function() {
        if (!document.hidden) {
            tabSwitchCount++;
            showNotification(`Window focus lost! Please stay on this tab. Warning #${tabSwitchCount}`);
        }
    });
}

// Hotkey Prevention
function setupHotkeyPrevention() {
    const blockedCombos = [
        { ctrl: true, key: 'c' }, { ctrl: true, key: 'v' }, { ctrl: true, key: 'a' },
        { ctrl: true, key: 'x' }, { ctrl: true, key: 'u' }, { ctrl: true, key: 's' },
        { ctrl: true, key: 'p' }, { ctrl: true, key: 'f' }, { ctrl: true, key: 'r' },
        { ctrl: true, key: 't' }, { ctrl: true, key: 'n' }, { ctrl: true, key: 'w' },
        { ctrl: true, shift: true, key: 'i' }, { ctrl: true, shift: true, key: 'j' },
        { ctrl: true, shift: true, key: 'c' }, { key: 'F12' }, { key: 'F5' }
    ];

    document.addEventListener('keydown', function(e) {
        const key = e.key.toLowerCase();
        for (const combo of blockedCombos) {
            const ctrlMatch = combo.ctrl ? (e.ctrlKey || e.metaKey) : true;
            const shiftMatch = combo.shift ? e.shiftKey : !combo.shift;
            const keyMatch = combo.key.toLowerCase() === key || combo.key === e.key;

            if (ctrlMatch && shiftMatch && keyMatch && (combo.ctrl || combo.shift || ['F12', 'F5'].includes(e.key))) {
                e.preventDefault();
                e.stopPropagation();
                hotkeyAttemptCount++;
                const comboString = [
                    e.ctrlKey || e.metaKey ? 'Ctrl' : '',
                    e.shiftKey ? 'Shift' : '',
                    e.key.toUpperCase()
                ].filter(Boolean).join(' + ');
                showNotification(`Keyboard shortcut "${comboString}" is disabled during the interview!`);
                addSystemMessage(`⚠️ Blocked shortcut: ${comboString}`);
                return false;
            }
        }
    }, true);

    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        showNotification('Right-click is disabled during the interview!');
        return false;
    });
}

// Chat System
function setupChatSystem() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatMessages = document.getElementById('chatMessages');

    function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message sent';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <img src="https://ui-avatars.com/api/?name=You&background=10b981&color=fff" alt="You">
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">You</span>
                    <span class="message-time">${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                </div>
                <p class="message-text">${escapeHtml(message)}</p>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        chatInput.value = '';
        document.getElementById('chatBadge').style.display = 'none';
    }

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
}

function addSystemMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message system';
    messageDiv.innerHTML = `
        <div class="message-content" style="max-width: 100%; margin: 0 auto;">
            <p class="message-text" style="background: rgba(239, 68, 68, 0.2); color: #fca5a5; text-align: center; font-size: 12px;">${text}</p>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Sidebar Toggle
function setupSidebarToggle() {
    const chatToggleBtn = document.getElementById('chatToggleBtn');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebar = document.getElementById('chatSidebar');

    chatToggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('hidden');
        if (!sidebar.classList.contains('hidden')) {
            document.getElementById('chatBadge').style.display = 'none';
        }
    });
    closeSidebar.addEventListener('click', () => sidebar.classList.add('hidden'));
}

// Control Toggles
function setupControlToggles() {
    const mainMicBtn = document.getElementById('mainMicBtn');
    const micToggle = document.getElementById('micToggle');
    const mainCamBtn = document.getElementById('mainCamBtn');
    const camToggle = document.getElementById('camToggle');
    let isMicOn = true, isCamOn = true;

    function toggleMic() {
        isMicOn = !isMicOn;
        const icon = isMicOn ? 'fa-microphone' : 'fa-microphone-slash';
        mainMicBtn.querySelector('i').className = `fas ${icon}`;
        micToggle.querySelector('i').className = `fas ${icon}`;
        [mainMicBtn, micToggle].forEach(btn => btn.classList.toggle('active', isMicOn));
    }

    function toggleCam() {
        isCamOn = !isCamOn;
        const icon = isCamOn ? 'fa-video' : 'fa-video-slash';
        mainCamBtn.querySelector('i').className = `fas ${icon}`;
        camToggle.querySelector('i').className = `fas ${icon}`;
        [mainCamBtn, camToggle].forEach(btn => btn.classList.toggle('active', isCamOn));
        document.getElementById('candidateVideo').style.opacity = isCamOn ? '1' : '0.3';
    }

    mainMicBtn.addEventListener('click', toggleMic);
    micToggle.addEventListener('click', toggleMic);
    mainCamBtn.addEventListener('click', toggleCam);
    camToggle.addEventListener('click', toggleCam);

    // Captions toggle
    const captionsBtn = document.getElementById('captionsBtn');
    const subtitlesSection = document.querySelector('.subtitles-section');
    let isCaptionsOn = true;
    captionsBtn.addEventListener('click', () => {
        isCaptionsOn = !isCaptionsOn;
        subtitlesSection.style.display = isCaptionsOn ? 'block' : 'none';
        captionsBtn.classList.toggle('active', isCaptionsOn);
    });

    // Tool buttons
    ['codeIdeBtn', 'sandboxBtn', 'whiteboardBtn'].forEach(id => {
        document.getElementById(id).addEventListener('click', function() {
            this.classList.toggle('active');
            showNotification(`Opening ${this.querySelector('span').textContent}... (Demo)`);
        });
    });
}

// Subtitle Animation
function setupSubtitleAnimation() {
    const subtitles = [
        '"Welcome to the interview session. Let\'s start with your introduction..."',
        '"Can you tell me about your experience with distributed systems?"',
        '"How would you approach designing a scalable microservices architecture?"',
        '"What\'s your experience with cloud platforms like AWS or GCP?"',
        '"Let\'s move on to a coding problem. Please share your screen when ready."'
    ];
    let currentIndex = 0;
    const subtitleText = document.getElementById('subtitleText');
    subtitleText.style.transition = 'opacity 0.3s ease';

    setInterval(() => {
        currentIndex = (currentIndex + 1) % subtitles.length;
        subtitleText.style.opacity = '0';
        setTimeout(() => {
            subtitleText.textContent = subtitles[currentIndex];
            subtitleText.style.opacity = '1';
        }, 300);
    }, 8000);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    startMeetingTimer();
    setupTabDetection();
    setupHotkeyPrevention();
    setupChatSystem();
    setupSidebarToggle();
    setupControlToggles();
    setupSubtitleAnimation();

    // Play videos
    document.getElementById('interviewerVideo').play().catch(() => {});
    document.getElementById('candidateVideo').play().catch(() => {});

    setTimeout(() => showNotification('Interview session started. Tab switching and shortcuts are monitored.'), 1000);
});
