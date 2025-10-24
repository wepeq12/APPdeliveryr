// app.js

(() => {
    // --- 1. אלמנטים ומצב גלובלי ---
    const loginForm = document.getElementById('loginForm');
    const loginScreen = document.getElementById('loginScreen');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const roleSelect = document.getElementById('userRole');
    const connectionStatus = document.getElementById('connectionStatus');
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    let maps = {}; // לוחות מפות Leaflet
    let currentRole = null;
    let isOnShift = false;

    // --- 2. פונקציות עזר כלליות ---

    function showMessage(message, type = 'info') {
        // פונקציה להצגת הודעות למשתמש
        console.log(`[${type.toUpperCase()}] ${message}`);
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification ${type}`;
        notificationEl.textContent = message;
        document.body.appendChild(notificationEl);
        
        setTimeout(() => {
            notificationEl.classList.add('show');
        }, 50);
        setTimeout(() => {
            notificationEl.classList.remove('show');
            setTimeout(() => notificationEl.remove(), 500);
        }, 3000);
    }

    function updateConnectionStatus(status) {
        if (!connectionStatus) return;
        connectionStatus.className = `connection-status ${status}`;
        connectionStatus.querySelector('span').textContent = status === 'connected' ? 'מחובר' : 'לא מחובר';
    }

    function toggleTheme() {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggle.textContent = isDark ? '☀️' : '🌙';
    }
    
    // --- 3. לוגיקת דשבורד ותצוגה ---

    function initMap(id, role) {
        if (maps[role]) maps[role].remove();

        const container = document.getElementById(id);
        if (!container) return;

        // מרכז ברירת מחדל: תל אביב
        const map = L.map(id).setView([32.0853, 34.7818], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
        }).addTo(map);

        maps[role] = map;
        
        // יצירת סימולציה של מרקרים (להחלפה בנתוני שרת)
        if (role === 'admin') {
             const sampleLocations = [
                 [32.0853, 34.7818, 'מרכז'],
                 [32.090, 34.780, 'שליח A'],
                 [32.070, 34.775, 'מסעדה 1']
             ];
             sampleLocations.forEach(loc => {
                 L.marker([loc[0], loc[1]]).addTo(map).bindPopup(loc[2]);
             });
        }
    }

    function openDashboard(user) {
        currentRole = user.role;
        if (loginScreen) loginScreen.style.display = 'none';

        document.querySelectorAll('.dashboard').forEach(d => d.style.display = 'none');
        const dashboard = document.getElementById(`${user.role}Dashboard`);
        if (dashboard) dashboard.style.display = 'block';

        const greetingEl = document.getElementById(`${user.role}Greeting`);
        if (greetingEl) greetingEl.textContent = `שלום, ${user.name}`;

        // אתחול מפה רק אם הדשבורד המתאים הוצג
        if (!maps[user.role] && dashboard) {
            initMap(`${user.role}Map`, user.role);
        }
        
        // אם מדובר בשליח, עדכן כפתור משמרת
        if (user.role === 'courier') {
            const savedShift = localStorage.getItem('courierShift') === 'true';
            isOnShift = savedShift;
            updateShiftButton();
        }
        
        // הפעלת עדכונים אוטומטיים (Polling)
        startPolling();
    }
    
    // --- פונקציות עדכון (DEMO/Placeholder) ---
    
    function updateAdminDigitalDisplay() {
        // TODO: קריאת API לנתוני מנהל (/api/stats)
        console.log('מעדכן נתוני מנהל...');
        const statsEl = document.getElementById('adminStats');
        if (statsEl) {
             statsEl.innerHTML = `
                <div class="stat-box" style="border-left-color: var(--success-color);"><h3>הזמנות הושלמו היום</h3><p>125</p></div>
                <div class="stat-box" style="border-left-color: var(--info-color);"><h3>שליחים פעילים</h3><p>15</p></div>
                <div class="stat-box" style="border-left-color: var(--warning-color);"><h3>הזמנות ממתינות</h3><p>5</p></div>
                <div class="stat-box" style="border-left-color: var(--danger-color);"><h3>תלונות פתוחות</h3><p>0</p></div>
             `;
        }
    }
    
    function updateRestaurantDigitalDisplay() {
        console.log('מעדכן נתוני מסעדה...');
    }
    
    function updateCourierDigitalDisplay() {
        console.log('מעדכן נתוני שליח...');
    }
    
    function startPolling() {
        // מריץ את העדכונים האוטומטיים כל 5 שניות
        setInterval(() => {
            if (currentRole) {
                if (currentRole === 'admin') {
                    updateAdminDigitalDisplay();
                } else if (currentRole === 'restaurant') {
                    updateRestaurantDigitalDisplay();
                } else if (currentRole === 'courier') {
                    updateCourierDigitalDisplay();
                }
            }
        }, 5000); 
    }
    
    // --- 4. לוגיקת התחברות (התיקון המרכזי) ---

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = usernameInput.value;
            const password = passwordInput.value;
            const role = roleSelect.value;
            
            // *** חיבור לשרת (server.js) באמצעות fetch ***
            fetch('/api/login', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ username, password, role })
            })
            .then(res => {
                if (!res.ok) {
                    return res.json().then(data => {
                        throw new Error(data.message || 'שם משתמש/סיסמה או תפקיד שגויים');
                    });
                }
                return res.json();
            })
            .then(data => {
                // הצלחה: הנתונים אושרו על ידי השרת
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                showMessage(`ברוך הבא, ${data.user.name}`, 'success');
                openDashboard(data.user);
            })
            .catch(error => {
                // שגיאה
                showMessage(`שגיאת התחברות: ${error.message}`, 'error');
                updateConnectionStatus('disconnected');
            });
        });
    }

    // --- 5. אתחול והפעלת אירועים ---
    
    // שחזור ערכת נושא
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        themeToggle.textContent = '🌙';
    }
    
    themeToggle.addEventListener('click', toggleTheme);

    // לוגיקת כפתור משמרת של שליח
    const toggleShiftBtn = document.getElementById('toggleShiftBtn');
    if (toggleShiftBtn) {
        toggleShiftBtn.addEventListener('click', () => {
            isOnShift = !isOnShift;
            updateShiftButton();
            // TODO: שלח עדכון סטטוס משמרת לשרת
            showMessage(isOnShift ? 'התחלת משמרת' : 'סיימת משמרת', 'info');
        });
    }

    function updateShiftButton() {
        if (toggleShiftBtn) {
            toggleShiftBtn.textContent = isOnShift ? 'סיים משמרת' : 'התחל משמרת';
            toggleShiftBtn.className = `btn ${isOnShift ? 'btn-danger' : 'btn-success'}`;
        }
        localStorage.setItem('courierShift', isOnShift.toString());
    }

    // שחזור סשן אם קיים
    (function restoreSession() {
        const saved = localStorage.getItem('currentUser');
        if (saved) {
            try {
                const user = JSON.parse(saved);
                openDashboard(user);
                updateConnectionStatus('connected');
            } catch (e) { 
                localStorage.removeItem('currentUser');
                updateConnectionStatus('disconnected');
            }
        } else {
            updateConnectionStatus('disconnected');
        }
    })();
    
    // הוספת לוגיקה ליציאה (Logout) לכל הכפתורים
    document.querySelectorAll('[id^="logoutBtn"]').forEach(btn => {
        btn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.reload(); 
        });
    });

})();