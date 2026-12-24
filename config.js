// ==========================================
// 1. إعدادات الربط المباشر بـ Supabase
// ==========================================
const SUPABASE_URL = "https://nzdcdhjxpevtbfjbjviy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56ZGNkaGp4cGV2dGJmamJqdml5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NDk1OTEsImV4cCI6MjEwMTUyNTU5MX0.9Ne6YpZOONVyvqyaH66-MBJpsPw67rAqP_5ELZqJ-1Q";

function getSupabase() {
    if (window.supabaseClient) return window.supabaseClient;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
        try {
            window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
                auth: { persistSession: true, autoRefreshToken: true }
            });
            return window.supabaseClient;
        } catch (err) {
            console.error("❌ حدث خطأ أثناء إنشاء اتصال Supabase:", err);
            return null;
        }
    }
    return null;
}

// ==========================================
// 2. الإعدادات الافتراضية + التحميل الديناميكي من Supabase
// ==========================================
const COLOR_THEMES = {
    blue:    { badge: 'bg-blue-100 text-blue-800 border border-blue-300', cell: 'bg-blue-600 text-white font-black border-l border-blue-700', optBg: '#e0f2fe', optText: '#0369a1' },
    emerald: { badge: 'bg-emerald-100 text-emerald-800 border border-emerald-300', cell: 'bg-emerald-600 text-white font-black border-l border-emerald-700', optBg: '#d1fae5', optText: '#047857' },
    red:     { badge: 'bg-red-100 text-red-800 border border-red-300', cell: 'bg-red-500 text-white font-black border-l border-red-600', optBg: '#fee2e2', optText: '#b91c1c' },
    amber:   { badge: 'bg-amber-100 text-amber-800 border border-amber-300', cell: 'bg-amber-500 text-white font-black border-l border-amber-600', optBg: '#fef3c7', optText: '#b45309' },
    purple:  { badge: 'bg-purple-100 text-purple-800 border border-purple-300', cell: 'bg-purple-600 text-white font-black border-l border-purple-700', optBg: '#f3e8ff', optText: '#6b21a8' },
    indigo:  { badge: 'bg-indigo-100 text-indigo-800 border border-indigo-300', cell: 'bg-indigo-600 text-white font-black border-l border-indigo-700', optBg: '#e0e7ff', optText: '#4338ca' },
    rose:    { badge: 'bg-rose-100 text-rose-800 border border-rose-300', cell: 'bg-rose-600 text-white font-black border-l border-rose-700', optBg: '#ffe4e6', optText: '#be123c' },
    teal:    { badge: 'bg-teal-100 text-teal-800 border border-teal-300', cell: 'bg-teal-600 text-white font-black border-l border-teal-700', optBg: '#ccfbf1', optText: '#115e59' },
    slate:   { badge: 'bg-slate-100 text-slate-800 border border-slate-300', cell: 'bg-slate-600 text-white font-black border-l border-slate-700', optBg: '#f1f5f9', optText: '#334155' }
};

function parseEntryTypeConfig(extraStr, label = '') {
    const defaultCfg = {
        emoji: '',
        fields: {
            doctorName: true,
            clinic: true,
            branches: true,
            substituteDoctor: true,
            notes: true
        },
        scheduleMode: label === 'اعتذار فترة' ? 'period' : 'daily',
        customFields: []
    };

    if (!extraStr) return defaultCfg;
    const str = String(extraStr).trim();
    if (str.startsWith('{')) {
        try {
            const parsed = JSON.parse(str);
            return {
                emoji: parsed.emoji || '',
                fields: { ...defaultCfg.fields, ...(parsed.fields || {}) },
                scheduleMode: parsed.scheduleMode || defaultCfg.scheduleMode,
                customFields: Array.isArray(parsed.customFields) ? parsed.customFields : []
            };
        } catch (e) {
            return { ...defaultCfg, emoji: str };
        }
    }
    return { ...defaultCfg, emoji: str };
}

const DEFAULT_APP_SETTINGS = {
    branches: [
        { label: 'فرع الثورة', color_style: 'emerald', extra: '🟩' },
        { label: 'فرع الحجاز', color_style: 'indigo', extra: '🟦' },
        { label: 'فرع الغردقه', color_style: 'rose', extra: '🟥' },
        { label: 'فرع الجونة', color_style: 'amber', extra: '🟨' },
        { label: 'فرع سوما باي', color_style: 'teal', extra: '🌊' }
    ],
    clinics: [
        { label: 'عياده', color_style: 'blue', extra: '🟦' },
        { label: 'فحص', color_style: 'amber', extra: '🟨' },
        { label: 'عمليات', color_style: 'purple', extra: '🟪' }
    ],
    exams: [
        'OCT 1', 'OCT 2', 'Optos', 'Ultrasound', 'BIO', 'PentaCam', 'Specular',
        'VEP/ERG', 'Hess Screen Test', 'Fluorescein', 'Field of Vision', 'IPL',
        'طبقة الدموع', 'حساسية التباين', 'Corvis'
    ].map(label => ({ label, color_style: 'slate', extra: '' })),
    entry_types: [
        { label: 'اعتذار', color_style: 'red', extra: '🔴' },
        { label: 'اعتذار فترة', color_style: 'purple', extra: '🟣' },
        { label: 'إضافة', color_style: 'emerald', extra: '🟢' },
        { label: 'تعديل', color_style: 'amber', extra: '🟠' }
    ],
    times: [
        { label: '08:00 صباحاً', extra: '☀️' }, { label: '09:00 صباحاً', extra: '☀️' },
        { label: '10:00 صباحاً', extra: '☀️' }, { label: '11:00 صباحاً', extra: '☀️' },
        { label: '12:00 ظهراً', extra: '🌤️' }, { label: '01:00 مساءً', extra: '🌙' },
        { label: '02:00 مساءً', extra: '🌙' }, { label: '03:00 مساءً', extra: '🌙' },
        { label: '04:00 مساءً', extra: '🌙' }, { label: '05:00 مساءً', extra: '🌙' },
        { label: '06:00 مساءً', extra: '🌙' }, { label: '07:00 مساءً', extra: '🌙' },
        { label: '08:00 مساءً', extra: '🌙' }, { label: '09:00 مساءً', extra: '🌙' },
        { label: '10:00 مساءً', extra: '🌙' }, { label: '11:00 مساءً', extra: '🌙' },
        { label: '12:00 منتصف الليل', extra: '🌌' }
    ],
    admin_messages: [],
    system: {
        page_title: 'جدول إجراءات واعتذارات الأطباء',
        page_subtitle: 'المستشفى الوطني للعيون (WEH) - نظام الإدارة اللحظي وتوثيق الطلبات',
        delay_seconds: '360',
        vanish_seconds: '120',
        edit_notice: 'تنبيه هام: يرجى ضرورة إبلاغ قسم خدمة العملاء بأي تعديلات يتم إجراؤها على مواعيد أو طلبات الأطباء فوراً!'
    }
};

window.appSettings = JSON.parse(localStorage.getItem('appSettingsCache')) || JSON.parse(JSON.stringify(DEFAULT_APP_SETTINGS));

function buildBadgeHTML(label, colorStyle = 'blue', extra = '') {
    const theme = COLOR_THEMES[colorStyle] || COLOR_THEMES.blue;
    const prefix = extra ? `${extra} ` : '';
    return `<span class="${theme.badge} px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">${prefix}${label}</span>`;
}

async function loadAppSettings(forceRefresh = false) {
    const client = getSupabase();
    if (!client) return window.appSettings;

    const { data, error } = await client
        .from('app_settings')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true });

    if (!error && data && data.length > 0) {
        const parsed = {
            branches: [], clinics: [], exams: [], entry_types: [], times: [], admin_messages: [],
            system: { ...DEFAULT_APP_SETTINGS.system }
        };

        data.forEach(row => {
            if (row.category === 'system') {
                parsed.system[row.label] = row.extra;
            } else if (parsed[row.category]) {
                parsed[row.category].push({
                    id: row.id,
                    label: row.label,
                    color_style: row.color_style || 'blue',
                    extra: row.extra || '',
                    created_at: row.created_at
                });
            }
        });

        if (parsed.branches.length === 0) parsed.branches = DEFAULT_APP_SETTINGS.branches;
        if (parsed.clinics.length === 0) parsed.clinics = DEFAULT_APP_SETTINGS.clinics;
        if (parsed.exams.length === 0) parsed.exams = DEFAULT_APP_SETTINGS.exams;
        if (parsed.entry_types.length === 0) parsed.entry_types = DEFAULT_APP_SETTINGS.entry_types;
        if (parsed.times.length === 0) parsed.times = DEFAULT_APP_SETTINGS.times;

        window.appSettings = parsed;
        localStorage.setItem('appSettingsCache', JSON.stringify(parsed));
    }

    return window.appSettings;
}

// ==========================================
// 📢 نظام رسائل الإدارة العلوية (Top Banner)
// ==========================================
function getDismissedMessagesKey() {
    const u = JSON.parse(localStorage.getItem('currentUser'));
    return `dismissedAdminMsgs_${u ? (u.username || u.id || 'guest') : 'guest'}`;
}

function getDismissedAdminMsgIds() {
    try {
        return JSON.parse(localStorage.getItem(getDismissedMessagesKey())) || [];
    } catch (e) { return []; }
}

function dismissAdminMessage(msgId) {
    const dismissed = getDismissedAdminMsgIds();
    const idStr = String(msgId);
    if (!dismissed.includes(idStr)) {
        dismissed.push(idStr);
        localStorage.setItem(getDismissedMessagesKey(), JSON.stringify(dismissed));
    }
    renderAdminMessagesBanner();
}

function renderAdminMessagesBanner() {
    const u = JSON.parse(localStorage.getItem('currentUser'));
    if (!u || window.location.pathname.endsWith('login.html')) return;

    let container = document.getElementById('adminMessagesBannerContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'adminMessagesBannerContainer';
        container.className = 'fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[95%] max-w-3xl flex flex-col gap-2 no-print';
        document.body.appendChild(container);
    }

    const msgs = window.appSettings?.admin_messages || [];
    const dismissed = getDismissedAdminMsgIds();
    const visibleMsgs = msgs.filter(m => !dismissed.includes(String(m.id)));

    container.innerHTML = '';
    if (visibleMsgs.length === 0) return;

    const bannerStyles = {
        blue:    'bg-blue-950 text-white border-blue-400',
        amber:   'bg-amber-500 text-slate-950 border-amber-700',
        red:     'bg-red-700 text-white border-red-300',
        emerald: 'bg-emerald-700 text-white border-emerald-300'
    };

    visibleMsgs.forEach(m => {
        const styleClass = bannerStyles[m.color_style] || bannerStyles.blue;
        const timeStr = m.created_at ? new Date(m.created_at).toLocaleString('en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }) : '';
        const card = document.createElement('div');
        card.className = `${styleClass} border-r-4 rounded-2xl shadow-2xl px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-md`;
        card.innerHTML = `
            <div class="flex items-start gap-3">
                <span class="text-2xl mt-0.5">📢</span>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-black text-sm">${m.label || 'رسالة من الإدارة'}</span>
                        ${timeStr ? `<span class="text-[10px] opacity-80 font-mono">${timeStr}</span>` : ''}
                    </div>
                    <p class="text-xs md:text-sm font-bold mt-0.5 leading-relaxed">${m.extra}</p>
                </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="dismissAdminMessage('${m.id}')" class="bg-white/90 hover:bg-white text-slate-900 font-black text-xs px-3 py-1.5 rounded-xl shadow transition">تمام ✓</button>
                <button onclick="dismissAdminMessage('${m.id}')" class="bg-black/20 hover:bg-black/35 text-current font-black text-xs px-2.5 py-1.5 rounded-xl transition" title="إغلاق">✕</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function setupAdminMessagesRealtime() {
    const client = getSupabase();
    if (!client) return;
    const ch = 'admin-msgs-live-' + Math.random().toString(36).slice(2);
    client.channel(ch)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, async (payload) => {
            await loadAppSettings(true);
            renderAdminMessagesBanner();
            if (payload.eventType === 'INSERT' && payload.new?.category === 'admin_messages') {
                playNotificationSound();
            }
        })
        .subscribe();
}

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', async () => {
        const u = JSON.parse(localStorage.getItem('currentUser'));
        if (u && !window.location.pathname.endsWith('login.html')) {
            renderAdminMessagesBanner();
            await loadAppSettings();
            renderAdminMessagesBanner();
            setupAdminMessagesRealtime();
        }
    });
}

const clinicBadges = {
    'عياده': '<span class="bg-blue-100 text-blue-800 border border-blue-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟦 عياده</span>',
    'فحص': '<span class="bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟨 فحص</span>',
    'عمليات': '<span class="bg-purple-100 text-purple-800 border border-purple-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟪 عمليات</span>'
};

const branchBadges = {
    'فرع الثورة': '<span class="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟩 فرع الثورة</span>',
    'فرع الحجاز': '<span class="bg-indigo-100 text-indigo-800 border border-indigo-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟦 فرع الحجاز</span>',
    'فرع الغردقه': '<span class="bg-rose-100 text-rose-800 border border-rose-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟥 فرع الغردقه</span>',
    'فرع الجونة': '<span class="bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🟨 فرع الجونة</span>',
    'فرع سوما باي': '<span class="bg-teal-100 text-teal-800 border border-teal-300 px-2.5 py-1 rounded-full font-black text-xs md:text-sm shadow-sm inline-block">🌊 فرع سوما باي</span>'
};

function renderBranchBadges(branchStr) {
    if (!branchStr || branchStr === '-') return '-';
    const branches = branchStr.split(/[،,]/).map(b => b.trim()).filter(Boolean);
    return branches.map(b => {
        const dynamicItem = (window.appSettings?.branches || []).find(item => item.label === b);
        if (dynamicItem) return buildBadgeHTML(dynamicItem.label, dynamicItem.color_style, dynamicItem.extra);
        return branchBadges[b] || `<span class="bg-gray-100 text-gray-800 border border-gray-300 px-2 py-0.5 rounded-full font-black text-xs shadow-sm inline-block">${b}</span>`;
    }).join(' ');
}

const rolesBadges = {
    admin: '<span class="text-red-700 bg-red-100 border border-red-200 px-2.5 py-1 rounded-full text-xs font-black">🔴 مدير النظام</span>',
    subadmin: '<span class="text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full text-xs font-black">🟠 مشرف</span>',
    editor: '<span class="text-blue-700 bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-full text-xs font-bold">🔵 مدخل بيانات</span>',
    callcenter: '<span class="text-purple-700 bg-purple-100 border border-purple-200 px-2.5 py-1 rounded-full text-xs font-bold">🟣 كول سينتر</span>',
    viewer: '<span class="text-green-700 bg-green-100 border border-green-200 px-2.5 py-1 rounded-full text-xs font-bold">🟢 استقبـال / طبيب</span>'
};

let lastSoundPlayTime = 0;

function playNotificationSound() {
    const now = Date.now();
    if (now - lastSoundPlayTime < 2000) return;
    lastSoundPlayTime = now;
    try {
        const audio = new Audio('./assets/mixkit-software-interface-start-2574.wav');
        audio.volume = 0.6;
        audio.play().catch(() => playFallbackChime());
    } catch (e) { playFallbackChime(); }
}

function playFallbackChime() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1046.50, ctx.currentTime);
        gain1.gain.setValueAtTime(0.2, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc1.connect(gain1); gain1.connect(ctx.destination);
        osc1.start(ctx.currentTime); osc1.stop(ctx.currentTime + 0.15);
    } catch (err) { console.log("Audio play error:", err); }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-emerald-600' : 'bg-red-600';
    toast.className = `${bgClass} text-white px-5 py-3 rounded-xl shadow-2xl font-bold text-sm flex items-center gap-2 transform transition-all duration-300 translate-y-5 opacity-0 border border-white/20`;
    toast.innerHTML = `<span>🔔</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.remove('translate-y-5', 'opacity-0'), 50);
    setTimeout(() => { toast.classList.add('translate-y-5', 'opacity-0'); setTimeout(() => toast.remove(), 300); }, 4000);
}

document.addEventListener('click', function(e) {
    const notifContainer = document.getElementById('notifContainer');
    const notifMenu = document.getElementById('notifMenu');
    if (notifContainer && notifMenu && !notifMenu.classList.contains('hidden')) {
        if (!notifContainer.contains(e.target)) notifMenu.classList.add('hidden');
    }
});

function toggleNotificationsMenu(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const menu = document.getElementById('notifMenu');
    if (menu) menu.classList.toggle('hidden');
}

function checkAuth(allowedRoles = null) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) { window.location.href = 'login.html'; return null; }

    const currentPage = window.location.pathname.split('/').pop();
    if (currentUser.role === 'viewer' && currentPage !== 'reports.html') {
        window.location.href = 'reports.html';
        return null;
    }

    if (allowedRoles) {
        const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        if (!rolesArray.includes(currentUser.role)) {
            alert('عذراً، ليس لديك صلاحية للوصول لهذه الصفحة!');
            window.location.href = currentUser.role === 'viewer' ? 'reports.html' : 'index.html';
            return null;
        }
    }
    return currentUser;
}

async function logout() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) await createLog('تسجيل خروج', `قام (${currentUser.name}) بتسجيل الخروج من النظام`);
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

async function createLog(actionType, details) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userName = currentUser ? currentUser.name : (document.getElementById('username')?.value || 'مستخدم');
    const logEntry = { id: Date.now(), user_name: userName, action: actionType, details: details, created_at: new Date().toISOString() };

    let logs = JSON.parse(localStorage.getItem('appLogs')) || [];
    logs.unshift(logEntry);
    localStorage.setItem('appLogs', JSON.stringify(logs));

    const client = getSupabase();
    if (client) {
        const { error } = await client.from('audit_logs').insert([{ user_name: userName, action: actionType, details: details }]);
        if (error) console.error("⚠️ خطأ حفظ اللوج:", error.message);
    }
}

async function addNotification(text) {
    playNotificationSound();
    showToast(text, 'success');
    const client = getSupabase();
    if (client) await client.from('notifications').insert([{ text: text, is_read: false }]);
}

async function fetchNotifications() {
    const client = getSupabase();
    let localNotifs = JSON.parse(localStorage.getItem('appNotifications')) || [];
    if (client) {
        const { data, error } = await client.from('notifications').select('*').order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
            notifications = data;
            localStorage.setItem('appNotifications', JSON.stringify(notifications));
        } else { notifications = localNotifs; }
    } else { notifications = localNotifs; }
    renderNotifications();
}

async function markAllNotificationsRead() {
    notifications.forEach(n => n.is_read = true);
    localStorage.setItem('appNotifications', JSON.stringify(notifications));
    renderNotifications();
    const client = getSupabase();
    if (client) await client.from('notifications').update({ is_read: true }).neq('id', 0);
}

function renderNotifications() {
    const list = document.getElementById('notifList');
    const badge = document.getElementById('notifBadge');
    if (!list) return;
    const unreadCount = notifications.filter(n => !n.is_read).length;
    if (unreadCount > 0) { badge.innerText = unreadCount; badge.classList.remove('hidden'); }
    else badge.classList.add('hidden');

    list.innerHTML = '';
    if (notifications.length === 0) {
        list.innerHTML = `<div class="p-3 text-center text-gray-400 font-bold">لا توجد إشعارات حالياً</div>`;
        return;
    }

    notifications.forEach(n => {
        const timeFormatted = n.created_at ? new Date(n.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';
        const item = document.createElement('div');
        item.className = `p-2.5 rounded-lg border-b ${n.is_read ? 'bg-white text-gray-600' : 'bg-blue-50 text-blue-950 font-bold border-red-100'}`;
        item.innerHTML = `<div class="flex justify-between items-start"><span>${n.text}</span><span class="text-[10px] text-gray-400 mr-2">${timeFormatted}</span></div>`;
        list.appendChild(item);
    });
}

function copyWhatsAppText(docName, entryType, clinic, branch, date, endDate, day, timeFrom, timeTo, substituteDoctor, notes) {
    let text = `📢 *تنبيه بشأن جدول الأطباء*\n\n`;
    text += `🔹 *نوع الإجراء:* ${entryType}\n`;
    if (docName && docName !== '-') text += `👨‍⚕️ *الطبيب:* ${docName}\n`;
    if (branch && branch !== '-') text += `🏥 *الفرع:* ${branch}\n`;
    if (clinic && clinic !== '-') text += `🩺 *النوع:* ${clinic}\n`;
    if (date && date !== '-') {
        text += (entryType === 'اعتذار فترة' && endDate) ? `📅 *الفترة:* من ${date} إلى ${endDate}\n` : `📅 *التاريخ:* ${date} (${day || ''})\n`;
    }
    if (timeFrom && timeFrom !== 'طوال الفترة' && timeFrom !== '-') text += `⏰ *الوقت:* من ${timeFrom} إلى ${timeTo}\n`;
    if (substituteDoctor && substituteDoctor !== '-' && substituteDoctor.trim() !== '') text += `🔄 *الطبيب البديل:* ${substituteDoctor}\n`;
    if (notes && notes !== '-') text += `📝 *ملاحظات:* ${notes}\n`;

    navigator.clipboard.writeText(text).then(() => {
        showToast('📱 تم نسخ التنبيه المنسق للواتساب بنجاح!', 'success');
    }).catch(() => alert("الرسالة:\n" + text));
}