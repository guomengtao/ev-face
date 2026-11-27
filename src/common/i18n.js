/**
 * Ev表盘 应用内词表（自建 t）
 *
 * 为什么不用框架 $t / configuration.setLocale：1050 与 1060 上 setLocale 均为静默 no-op，
 * 界面语言只跟系统走。要「点了就变」只能自己查表渲染。
 * 同族实现见 ev/countdown/src/common/i18n.js，坑与做法一致。
 *
 * 词条与 src/i18n/*.json 同源生成，不手抄；本文件除 DICT 段外均可手改。
 * 加语言 = DICT 加一个顶层键 + 页面 LOCALES 加一项，模板零改动。
 */
const DICT = {
  zh: {
    settings: {
      title: '设置',
      language: '语言',
      version: '版本',
      quit: '退出应用',
      back: '返回'
    },
    home: {
      settings: '设置'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    }
  },
  en: {
    settings: {
      title: 'Settings',
      language: 'Lang',
      version: 'Ver',
      quit: 'Quit',
      back: 'Back'
    },
    home: {
      settings: 'Setup'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    }
  },
  ja: {
    settings: {
      title: '設定',
      language: '言語',
      version: '版',
      quit: '終了',
      back: '戻る'
    },
    home: {
      settings: '設定'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    }
  }
}

// 只按字面量取属性
function getT(lang) {
  return DICT[lang] || DICT.zh
}

/* 语言标签归一：'zh-CN' / 'zh_CN' / 'zh-Hans' 都收成 'zh'。
   归一而不是精确匹配，是因为不同运行时返回的 tag 形态不一致
   （模拟器给 zh-CN，真机给 zh，旧固件给 zh_CN）。 */
function norm(tag) {
  const s = String(tag || '').toLowerCase()
  if (s.indexOf('zh') === 0) return 'zh'
  if (s.indexOf('ja') === 0) return 'ja'
  if (s.indexOf('en') === 0) return 'en'
  return ''
}

/* 偏好 → 语言。auto 跟随系统，系统语言不认识时兜底中文
   （中文用户为主；兜底 en 会让中文用户看到英文，更糟）。 */
function langFromPref(pref, sysLang) {
  const p = String(pref || 'auto')
  if (p !== 'auto') {
    const n = norm(p)
    if (n) return n
  }
  return norm(sysLang) || 'zh'
}

/* 读系统语言。configuration 可能未在 manifest.features 声明或运行时不实现，
   任何异常都吞掉走兜底 —— 语言探测失败绝不能影响页面渲染。 */
function resolveLang(pref) {
  let sysLang = ''
  try {
    const c = require('@system.configuration')
    const loc = c.getLocale()
    if (loc && loc.language) sysLang = String(loc.language)
  } catch (e) {}
  return langFromPref(pref, sysLang)
}

// 各页统一入口：给偏好，返回该用的字典。页面只写一行 I18N.forPref(pref)
function forPref(pref) {
  return getT(resolveLang(pref))
}

module.exports = {
  DICT: DICT,
  getT: getT,
  norm: norm,
  langFromPref: langFromPref,
  resolveLang: resolveLang,
  forPref: forPref
}
