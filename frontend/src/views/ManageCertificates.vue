<template>
  <div class="wrap">
    <h1>Manage Certificate</h1>
    <p class="sub">Set the logo and organization name shown on every certificate PDF.</p>

    <div class="grid">
      <!-- Settings -->
      <div class="card">
        <h2>Settings</h2>

        <div class="field">
          <label>Certificate logo</label>
          <div
            class="drop"
            :class="{ over: dragOver }"
            @click="fileInput.click()"
            @dragover.prevent="dragOver = true"
            @dragleave="dragOver = false"
            @drop.prevent="onDrop"
          >
            <img v-if="logoPreview" :src="logoPreview" alt="logo" />
            <div>{{ logoPreview ? 'Click or drag to replace' : 'Click or drag an image here' }}</div>
          </div>
          <input ref="fileInput" type="file" accept="image/png,image/jpeg" hidden @change="onPick" />
          <div class="hint">PNG or JPG, max 2MB. A square or wide logo with a transparent background works best.</div>
        </div>

        <div class="field">
          <label for="org">Organization name</label>
          <input id="org" v-model="orgName" type="text" placeholder="EBOOK LEARNING PLATFORM" />
        </div>

        <div class="row">
          <button class="primary" :disabled="saving" @click="save">
            {{ saving ? 'Saving...' : 'Save changes' }}
          </button>
          <button class="danger" :disabled="!logoPreview" @click="removeLogo">Remove logo</button>
        </div>
      </div>

      <!-- Preview -->
      <div class="card">
        <h2>Preview</h2>
        <div class="cert">
          <div class="logo"><img v-if="logoPreview" :src="logoPreview" alt="logo" /></div>
          <div class="org">{{ (orgName.trim() || 'EBOOK LEARNING PLATFORM').toUpperCase() }}</div>
          <div class="t1">CERTIFICATE</div>
          <div class="t2">OF COMPLETION</div>
          <div class="muted">This certificate is proudly presented to</div>
          <div class="name">Student Name</div>
          <div class="muted">For successfully completing the ebook course</div>
          <div class="book">Ebook Title</div>
        </div>
      </div>
    </div>

    <div v-if="toast.msg" class="toast" :class="toast.ok ? 'ok' : 'err'">{{ toast.msg }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'

// ---- Config ----
const API_BASE = import.meta.env.VITE_API_URL || '' // e.g. http://localhost:5000
const API = `${API_BASE}/api/certificates/settings`
const authHeaders = () => {
  const t = localStorage.getItem('token') // adjust to how you store the admin token
  return t ? { Authorization: `Bearer ${t}` } : {}
}

const fileInput = ref(null)
const orgName = ref('')
const logoPreview = ref(null)
const pendingFile = ref(null)
const dragOver = ref(false)
const saving = ref(false)
const toast = reactive({ msg: '', ok: true })
let toastTimer = null
let objectUrl = null

function showToast(msg, ok = true) {
  toast.msg = msg
  toast.ok = ok
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.msg = ''), 3000)
}

function revokeObjectUrl() {
  if (objectUrl) URL.revokeObjectURL(objectUrl)
  objectUrl = null
}

async function load() {
  try {
    const r = await fetch(API)
    const j = await r.json()
    if (!j.success) throw new Error(j.message)
    orgName.value = j.data.organization_name || ''
    logoPreview.value = j.data.logo_url ? API_BASE + j.data.logo_url : null
    pendingFile.value = null
    revokeObjectUrl()
  } catch (e) {
    showToast('Load failed: ' + e.message, false)
  }
}

function pick(file) {
  if (!file) return
  if (!['image/png', 'image/jpeg'].includes(file.type)) return showToast('Only PNG or JPG allowed', false)
  if (file.size > 2 * 1024 * 1024) return showToast('Image must be under 2MB', false)
  pendingFile.value = file
  revokeObjectUrl()
  objectUrl = URL.createObjectURL(file)
  logoPreview.value = objectUrl
}

const onPick = (e) => pick(e.target.files[0])
const onDrop = (e) => {
  dragOver.value = false
  pick(e.dataTransfer.files[0])
}

async function save() {
  saving.value = true
  try {
    const fd = new FormData()
    fd.append('organization_name', orgName.value.trim())
    if (pendingFile.value) fd.append('logo', pendingFile.value)
    const r = await fetch(API, { method: 'PUT', headers: authHeaders(), body: fd })
    const j = await r.json()
    if (!j.success) throw new Error(j.message)
    showToast('Saved')
    await load()
  } catch (e) {
    showToast('Save failed: ' + e.message, false)
  }
  saving.value = false
}

async function removeLogo() {
  if (!confirm('Remove the current logo?')) return
  try {
    // A logo that is only picked (not saved yet) just gets discarded locally
    if (pendingFile.value) {
      await load()
      return
    }
    const r = await fetch('http://localhost:5000/logo', { method: 'DELETE', headers: authHeaders() })
    const j = await r.json()
    if (!j.success) throw new Error(j.message)
    showToast('Logo removed')
    await load()
  } catch (e) {
    showToast('Failed: ' + e.message, false)
  }
}

onMounted(load)
onBeforeUnmount(() => {
  revokeObjectUrl()
  clearTimeout(toastTimer)
})
</script>

<style scoped>
.wrap { --gold:#c5a059; --ink:#0f172a; --muted:#64748b; --danger:#dc2626; max-width:960px; margin:0 auto; padding:24px 16px 48px; color:var(--ink); font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Khmer",sans-serif; }
h1 { margin:0 0 4px; font-size:24px; }
.sub { color:var(--muted); margin:0 0 24px; }
.grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
@media (max-width:760px) { .grid { grid-template-columns:1fr; } }
.card { background:#fff; border-radius:12px; padding:20px; box-shadow:0 1px 3px rgba(0,0,0,.08); }
.card h2 { margin:0 0 16px; font-size:16px; }
label { display:block; font-size:13px; font-weight:600; margin:0 0 6px; }
input[type=text] { width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:8px; font-size:14px; box-sizing:border-box; }
input[type=text]:focus { outline:2px solid var(--gold); border-color:transparent; }
.field { margin-bottom:16px; }
.drop { border:2px dashed #cbd5e1; border-radius:10px; padding:18px; text-align:center; cursor:pointer; color:var(--muted); font-size:14px; transition:.15s; }
.drop:hover, .drop.over { border-color:var(--gold); background:#fef9e7; }
.drop img { max-width:140px; max-height:100px; display:block; margin:0 auto 8px; }
.hint { font-size:12px; color:var(--muted); margin-top:6px; }
.row { display:flex; gap:10px; flex-wrap:wrap; margin-top:8px; }
button { padding:10px 16px; border:0; border-radius:8px; font-size:14px; font-weight:600; cursor:pointer; }
button:disabled { opacity:.5; cursor:not-allowed; }
.primary { background:var(--gold); color:#fff; }
.danger { background:#fee2e2; color:var(--danger); }
.toast { position:fixed; right:16px; bottom:16px; padding:12px 16px; border-radius:8px; color:#fff; font-size:14px; }
.toast.ok { background:#16a34a; }
.toast.err { background:var(--danger); }

.cert { aspect-ratio:210/297; background:#fff; border:3px solid var(--gold); outline:1px solid var(--gold); outline-offset:-8px; padding:8% 10%; text-align:center; display:flex; flex-direction:column; align-items:center; font-size:clamp(8px,1.5vw,13px); }
.cert .logo { height:72px; display:flex; align-items:center; justify-content:center; margin-bottom:8px; }
.cert .logo img { max-height:72px; max-width:110px; }
.cert .org { color:#777; letter-spacing:2px; font-size:.85em; }
.cert .t1 { color:var(--gold); font-size:2.2em; margin-top:1em; }
.cert .t2 { letter-spacing:2px; font-size:1.3em; color:#333; }
.cert .name { font-size:1.8em; margin:1.2em 0 .3em; border-bottom:2px solid var(--gold); padding:0 1em .2em; }
.cert .muted { color:#555; margin-top:1em; }
.cert .book { font-size:1.5em; color:#1e293b; margin-top:.4em; }
</style>