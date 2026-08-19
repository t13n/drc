/* Dynamic Run Club — shared site behaviour
   Language toggle + consent/deletion submission to Supabase.
   Only the ANON key belongs here. It is public by design; the `consents` and
   `deletion_requests` tables have insert-only policies and read nothing back.
   Never put the service_role key in this file. */

const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-PUBLIC-ANON-KEY';

/* ---------------- language ---------------- */
const LANG_KEY = 'drc-lang';

function setLang(lang) {
  document.documentElement.lang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  document.querySelectorAll('.lang button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.setLang === lang));
  });
  document.querySelectorAll('[data-title-tr]').forEach((el) => {
    document.title = lang === 'en' && el.dataset.titleEn ? el.dataset.titleEn : el.dataset.titleTr;
  });
}

function initLang() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  const nav = (navigator.language || 'tr').slice(0, 2).toLowerCase();
  setLang(saved || (nav === 'en' ? 'en' : 'tr'));
  document.querySelectorAll('.lang button').forEach((b) => {
    b.addEventListener('click', () => setLang(b.dataset.setLang));
  });
}

/* ---------------- supabase insert ---------------- */
async function insertRows(table, rows) {
  if (SUPABASE_URL.includes('YOUR-PROJECT')) {
    throw new Error('Supabase is not configured yet (see assets/site.js).');
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
}

function showStatus(form, kind, msg) {
  const el = form.querySelector('.status');
  el.className = `status ${kind}`;
  el.textContent = msg;
}

const T = {
  sending: { tr: 'Gönderiliyor…', en: 'Sending…' },
  consentOk: {
    tr: 'İzniniz kaydedildi. Teşekkürler.',
    en: 'Your consent has been recorded. Thank you.',
  },
  deleteOk: {
    tr: 'Talebiniz alındı. 30 gün içinde işleme alınacak ve size e-posta ile bilgi verilecektir.',
    en: 'Your request has been received. It will be processed within 30 days and you will be notified by email.',
  },
  err: {
    tr: 'Gönderilemedi. Lütfen tekrar deneyin veya bize e-posta yazın.',
    en: 'Could not send. Please try again or email us.',
  },
  needConsent: {
    tr: 'Devam etmek için zorunlu alanları onaylamanız gerekir.',
    en: 'You must accept the required items to continue.',
  },
};

const t = (key) => T[key][document.documentElement.lang === 'en' ? 'en' : 'tr'];

/* ---------------- consent form ---------------- */
function initConsentForm() {
  const form = document.getElementById('consent-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const fullName = String(data.get('full_name') || '').trim();

    const boxes = [...form.querySelectorAll('input[type=checkbox][data-doc]')];
    const required = boxes.filter((b) => b.required);
    if (required.some((b) => !b.checked)) {
      showStatus(form, 'err', t('needConsent'));
      return;
    }

    const rows = boxes.map((b) => ({
      email,
      full_name: fullName,
      doc_type: b.dataset.doc,
      document_version: b.dataset.version,
      granted: b.checked,
      source: 'web',
      user_agent: navigator.userAgent.slice(0, 400),
    }));

    showStatus(form, 'ok', t('sending'));
    try {
      await insertRows('consents', rows);
      showStatus(form, 'ok', t('consentOk'));
      form.reset();
    } catch (err) {
      console.error(err);
      showStatus(form, 'err', t('err'));
    }
  });
}

/* ---------------- deletion request form ---------------- */
function initDeleteForm() {
  const form = document.getElementById('delete-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const confirmBox = form.querySelector('input[name=confirm]');
    if (!confirmBox.checked) {
      showStatus(form, 'err', t('needConsent'));
      return;
    }

    showStatus(form, 'ok', t('sending'));
    try {
      await insertRows('deletion_requests', [{
        email: String(data.get('email') || '').trim(),
        reason: String(data.get('reason') || '').trim() || null,
        source: 'web',
      }]);
      showStatus(form, 'ok', t('deleteOk'));
      form.reset();
    } catch (err) {
      console.error(err);
      showStatus(form, 'err', t('err'));
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLang();
  initConsentForm();
  initDeleteForm();
});
