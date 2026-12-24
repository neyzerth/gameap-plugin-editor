<template>
  <div class="gpe-root">
    <div class="gpe-bar">
      <span class="gpe-file" :title="filePath || fileName">{{ fileName || filePath }}</span>
      <GMenu class="gpe-langmenu">
        <GMenuButton
          class="gpe-langbtn"
          :title="t('language')"
          :aria-label="t('language')"
        >
          <span class="gpe-lang-label">{{ languageChoiceLabel }}</span>
          <span class="gpe-lang-caret" aria-hidden="true">▾</span>
        </GMenuButton>
        <GMenuItems class="gpe-langitems">
          <GMenuItem v-for="opt in languageOptions" :key="opt.id" v-slot="{ active, close }">
            <a
                class="gpe-langitem"
                :class="{ 'is-active': active, 'is-selected': opt.id === languageChoice }"
                href="#"
                role="menuitem"
                @click.prevent="selectLanguage(opt.id, close)"
            >{{ opt.label }}</a>
          </GMenuItem>
        </GMenuItems>
      </GMenu>
      <span v-if="dirty" class="gpe-dirty" :title="t('dirty')">●</span>
      <span v-if="saved" class="gpe-saved">{{ t('saved') }}</span>
      <span class="gpe-spacer"></span>
      <GButton
        class="gpe-toggle"
        :color="wrap ? 'black' : 'white'"
        size="small"
        :aria-pressed="wrap"
        @click="toggleWrap"
      >{{ t('wrap') }}</GButton>
      <span class="gpe-hint">{{ t('shortcut') }}</span>
    </div>
    <div class="gpe-body">
      <div ref="host" class="gpe-editor"></div>
      <div v-if="!ready" class="gpe-state">{{ loadError ? t('load_error') : t('loading') }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { detectLanguage } from './detect.js'
import { isLanguageId, languageLabel, languageOptionsList } from './labels.js'
import { loadEditorModule } from './editorLoader.js'
import { t } from './i18n.js'

const props = defineProps({
  content: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileName: { type: String, default: '' },
  extension: { type: String, default: '' },
  gameCode: { type: String, default: '' },
  gameName: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  fileMtime: { type: Number, default: 0 },
  disk: { type: String, default: '' },
  pluginId: { type: String, default: '' },
})

const emit = defineEmits(['save', 'close'])

const AUTO = '__auto__'

const host = ref(null)
const ready = ref(false)
const loadError = ref(false)
const dirty = ref(false)
const saved = ref(false)
const wrap = ref(false)

const autoLanguageId = computed(() => detectLanguage(
  props.fileName,
  typeof props.content === 'string' ? props.content : '',
))
const storageKey = computed(() => `gpe.lang:${props.disk || ''}:${props.filePath || props.fileName || ''}`)
const languageChoice = ref(readStoredLanguage())

const activeLanguageId = computed(() => (
  languageChoice.value === AUTO ? autoLanguageId.value : languageChoice.value
))
const autoLanguageLabel = computed(() => languageLabel(autoLanguageId.value, props.fileName))
const languageChoiceLabel = computed(() => {
  if (languageChoice.value === AUTO) {
    return `${t('auto')} · ${autoLanguageLabel.value}`
  }
  return languageLabel(activeLanguageId.value, props.fileName)
})
const languageOptions = computed(() => [
  { id: AUTO, label: `${t('auto')} · ${autoLanguageLabel.value}` },
  ...languageOptionsList(),
])

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(storageKey.value)
    if (stored && isLanguageId(stored)) {
      return stored
    }
  } catch {
    // localStorage can be unavailable (privacy mode); fall back to Auto.
  }
  return AUTO
}

function persistLanguage(id) {
  try {
    if (id === AUTO) {
      window.localStorage.removeItem(storageKey.value)
    } else {
      window.localStorage.setItem(storageKey.value, id)
    }
  } catch {
    // ignore storage failures; the choice still applies to this open editor
  }
}

function selectLanguage(id, close) {
  if (id !== AUTO && !isLanguageId(id)) {
    return
  }

  languageChoice.value = id
  persistLanguage(id)

  if (editor) {
    editor.setLanguage(activeLanguageId.value)
  }

  if (typeof close === 'function') {
    close()
  }
}

let alive = true
let editor = null

onMounted(async () => {
  let createEditor

  try {
    ({ createEditor } = await loadEditorModule())
  } catch (err) {
    console.error('editor plugin: cannot load the editor module', err)
    if (alive) {
      loadError.value = true
    }
    return
  }

  if (!alive || !host.value) {
    return
  }

  // CodeMirror measures its container when it is created, so wait for the
  // element to be laid out inside the modal.
  requestAnimationFrame(() => {
    if (!alive || !host.value) {
      return
    }

    const text = typeof props.content === 'string' ? props.content : ''

    editor = createEditor({
      parent: host.value,
      text,
      languageId: activeLanguageId.value,
      onSave: save,
      onChange: () => {
        dirty.value = true
        saved.value = false
      },
    })

    ready.value = true
    editor.view.focus()
  })
})

onBeforeUnmount(() => {
  alive = false
  if (editor) {
    editor.destroy()
    editor = null
  }
})

function save() {
  if (!editor) {
    return
  }

  emit('save', editor.getText())
}

function onSaved() {
  dirty.value = false
  saved.value = true
}

function toggleWrap() {
  wrap.value = !wrap.value
  if (editor) {
    editor.setLineWrapping(wrap.value)
  }
}

defineExpose({ save, onSaved })
</script>
