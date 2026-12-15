/* SubLingo 界面语言层
 *
 * 用 chrome.i18n 的标准 _locales/<lang>/messages.json 做文案源，
 * 但语言由用户在 popup 里自己选（auto / zh_CN / en），不强制跟随浏览器：
 * 直接 fetch 对应语言包，这样切换语言不用重启扩展。
 */
const I18N = (() => {
    let dict = null;
    let current = 'zh_CN';

    function normalize(lang) {
        const s = String(lang || '').toLowerCase();
        if (s.indexOf('zh') === 0) return 'zh_CN';
        if (s.indexOf('en') === 0) return 'en';
        return '';
    }

    function browserLang() {
        let ui = '';
        try { ui = chrome.i18n.getUILanguage(); } catch (e) { /* 预览页可能没有扩展 API */ }
        return normalize(ui) || normalize(navigator.language) || 'en';
    }

    async function load(lang) {
        const rel = '_locales/' + lang + '/messages.json';
        // 扩展里走 chrome:// 绝对 URL；本地静态预览（调试用）走相对 URL
        const url = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL)
            ? chrome.runtime.getURL(rel)
            : new URL(rel, document.baseURI).href;
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            /* 语言包为空/损坏时不要挂掉整个弹窗：保留上一版 dict（若有），
               否则退回空字典，t() 会走 chrome.i18n.getMessage 兜底。 */
            if (data && typeof data === 'object') dict = data;
        } catch (e) {
            console.warn('[SubLingo] 语言包加载失败，使用内置兜底文案：', lang, e);
        }
        current = lang;
        document.documentElement.lang = (lang === 'zh_CN' ? 'zh-CN' : 'en');
    }

    function t(key, params) {
        let s = (dict && dict[key] && dict[key].message) || '';
        if (!s) {
            try { s = chrome.i18n.getMessage(key) || ''; } catch (e) { s = ''; }
        }
        if (!s) return key;
        if (params && params.length) {
            params.forEach((p, i) => { s = s.replace('$' + (i + 1), String(p)); });
        }
        return s;
    }

    function apply() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = t(el.getAttribute('data-i18n'));
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            el.title = t(el.getAttribute('data-i18n-title'));
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
        });
    }

    async function init() {
        let saved = '';
        try {
            saved = await new Promise(resolve => {
                chrome.storage.sync.get('uiLang', d => resolve(d && d.uiLang));
            });
        } catch (e) { /* 静态预览页没有扩展 API */ }
        /* ?lang=en 仅用于本地预览/调试；扩展弹窗没有 query，走用户偏好 → 浏览器语言 */
        let query = '';
        try { query = new URLSearchParams(location.search).get('lang') || ''; } catch (e) { /* ignore */ }
        const lang = normalize(query) || normalize(saved) || browserLang();
        await load(lang);
        apply();
    }

    async function set(value) {
        try {
            await new Promise(resolve => chrome.storage.sync.set({ uiLang: value }, resolve));
        } catch (e) { /* 静态预览页忽略 */ }
        await load(value === 'auto' ? browserLang() : normalize(value));
        apply();
    }

    return { init, t, apply, set, get lang() { return current; } };
})();
