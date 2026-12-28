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
      back: '返回',
      premium: '高级版',
      open: '打开'
    },
    purchase: {
      title: '购买高级版',
      hint: '手机扫码购买高级版',
      tip: '付款后按私信兑换码激活'
    },
    home: {
      title: 'Ev表盘',
      settings: '设置',
      allFaces: '全部表盘'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    },
    faces: {
      metal: {
        name: '仿古金属',
        desc: '罗马刻度'
      },
      classic: {
        name: '经典',
        desc: '白底大字'
      },
      chrono: {
        name: '计时码表',
        desc: '双小盘日期'
      },
      evpointer: {
        name: '青铜罗盘',
        desc: '地支刻度'
      },
      flip: {
        name: '翻转钟',
        desc: '数字翻滚'
      },
      mac: {
        name: '白卡指针',
        desc: '极简圆盘'
      }
    },
    list: {
      title: '表盘',
      total: '共 {n} 款',
      back: '返回',
      empty: '当前屏形暂无适配表盘'
    },
    tags: {
      '指针': '指针',
      '数字': '数字',
      '信息': '信息',
      '其他': '其他'
    }
  },
  en: {
    settings: {
      title: 'Settings',
      language: 'Lang',
      version: 'Ver',
      quit: 'Quit',
      back: 'Back',
      premium: 'Pro',
      open: 'On'
    },
    purchase: {
      title: 'Get Pro',
      hint: 'Scan to buy Pro',
      tip: 'Redeem code by DM'
    },
    home: {
      title: 'Ev表盘',
      settings: 'Setup',
      allFaces: 'All Faces'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    },
    faces: {
      metal: {
        name: 'Metal',
        desc: 'Roman'
      },
      classic: {
        name: 'Classic',
        desc: 'Bold'
      },
      chrono: {
        name: 'Chrono',
        desc: 'Dual'
      },
      evpointer: {
        name: 'Compass',
        desc: 'Zodiac'
      },
      flip: {
        name: 'Flip',
        desc: 'Rolling'
      },
      mac: {
        name: 'White',
        desc: 'Minimal'
      }
    },
    list: {
      title: 'Faces',
      total: '{n} faces',
      back: 'Back',
      empty: 'No faces for this screen'
    },
    tags: {
      '指针': 'Hands',
      '数字': 'Digits',
      '信息': 'Info',
      '其他': 'Other'
    }
  },
  ja: {
    settings: {
      title: '設定',
      language: '言語',
      version: '版',
      quit: '終了',
      back: '戻る',
      premium: '有料版',
      open: '開く'
    },
    purchase: {
      title: '有料版購入',
      hint: 'QRで有料版を購入',
      tip: 'DMのコードで有効化'
    },
    home: {
      title: 'Ev表盘',
      settings: '設定',
      allFaces: '全文字盤'
    },
    lang: {
      auto: 'Auto',
      zh: '中文',
      en: 'EN',
      ja: '日本語'
    },
    faces: {
      metal: {
        name: '金属',
        desc: 'ローマ'
      },
      classic: {
        name: '古典',
        desc: '大文字'
      },
      chrono: {
        name: 'クロノ',
        desc: '二盤'
      },
      evpointer: {
        name: '羅盤',
        desc: '十二支'
      },
      flip: {
        name: 'フリップ',
        desc: '回転'
      },
      mac: {
        name: '白カード',
        desc: '極簡'
      }
    },
    list: {
      title: '文字盤',
      total: '{n} 種類',
      back: '戻る',
      empty: 'この画面に対応する文字盤なし'
    },
    tags: {
      '指针': '針',
      '数字': '数字',
      '信息': '情報',
      '其他': 'その他'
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

/* 模块级偏好缓存：设置页切语言后返回首页时，storage.get 的异步回调不可靠，
   首页 onShow 先同步读这里立即刷新，再用 storage 结果覆盖兜底。
   同一快应用内所有页面共享模块实例，故可行。 */
let MEM_PREF = null
function setPref(pref) { MEM_PREF = pref }
function getPref() { return MEM_PREF }

module.exports = {
  DICT: DICT,
  getT: getT,
  norm: norm,
  langFromPref: langFromPref,
  resolveLang: resolveLang,
  forPref: forPref,
  setPref: setPref,
  getPref: getPref
}
