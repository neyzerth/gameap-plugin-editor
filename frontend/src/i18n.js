// Shared strings for the editor plugin. The panel resolves `@:` keys of the
// PluginDefinition with the same window.gameapLang, so both paths stay in sync.
export const DICT = {
    en: {
        editor_name: 'Code editor',
        menu_edit: 'Edit with Code editor',
        wrap: 'Wrap',
        saved: 'Saved',
        dirty: 'Unsaved changes',
        shortcut: 'Ctrl+S to save',
        plain: 'Plain text',
        language: 'Language',
        auto: 'Auto',
        loading: 'Loading editor…',
        load_error: 'Could not load the editor module.',
    },
    'es-MX': {
        editor_name: 'Editor de código',
        menu_edit: 'Editar con el editor de código',
        wrap: 'Ajustar líneas',
        saved: 'Guardado',
        dirty: 'Cambios sin guardar',
        shortcut: 'Ctrl+S para guardar',
        plain: 'Texto plano',
        language: 'Lenguaje',
        auto: 'Auto',
        loading: 'Cargando editor…',
        load_error: 'No se pudo cargar el editor.',
    },
    ru: {
        editor_name: 'Редактор кода',
        menu_edit: 'Изменить в редакторе кода',
        wrap: 'Перенос строк',
        saved: 'Сохранено',
        dirty: 'Несохранённые изменения',
        shortcut: 'Ctrl+S — сохранить',
        plain: 'Обычный текст',
        language: 'Язык',
        auto: 'Авто',
        loading: 'Загрузка редактора…',
        load_error: 'Не удалось загрузить модуль редактора.',
    },
}
DICT.es = DICT['es-MX']

function resolveDict() {
    const lang = typeof window !== 'undefined' && window.gameapLang
        ? String(window.gameapLang).toLowerCase()
        : ''
    if (lang.startsWith('es')) return DICT['es-MX']
    if (lang.startsWith('ru')) return DICT.ru
    return DICT.en
}

const dict = resolveDict()

export function t(key) {
    return dict[key] ?? key
}
