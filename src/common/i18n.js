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
      open: '打开',
      backup: '备份',
      donate: '打赏',
      grpPerson: '个人',
      grpData: '数据',
      grpAbout: '关于'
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
    },
    purchase: {
      title: '购买高级版',
      hint: '手机扫码购买高级版',
      tip: '付款后按私信兑换码激活'
    },
    backup: {
      title: '数据备份',
      new: '新建备份',
      empty: '暂无备份',
      items: '项数据',
      restore: '恢复',
      del: '删除',
      done: '已备份',
      restored: '已恢复',
      delDone: '已删除'
    },
    donate: {
      title: '打赏支持',
      wx: '微信',
      ali: '支付宝',
      afd: '爱发电',
      tip: '手机扫码打赏',
      thanks: '谢谢支持'
    },
    skin: {
      title: '主题配合',
      hint: '选择应用主题色',
      classic: '经典',
      blue: '深空蓝',
      green: '翡翠绿',
      amber: '琥珀金',
      saved: '已保存'
    },
    activation: {
      title: '高级版',
      statusHint: '当前：标准版',
      buyTitle: '购买兑换码',
      buySub: '手机扫码付'
    }
,
    redeem: {
      title: '兑换码',
      idpre: '本机后四位',
      need: '需要18位数字',
      fmt: '兑换码格式无效',
      prod: '这不是Ev表盘的兑换码',
      dev: '该码绑定其他设备',
      used: '该码已在本机用过',
      save: '保存失败请重试',
      perm: '永久激活',
      ok: '激活成功，有效期至',
      online: '已联网核验',
      netfail: '联网核验未通过',
      offline: '未联网核验',
      toast: '激活成功'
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
      open: 'On',
      backup: 'Backup',
      donate: 'Donate',
      grpPerson: 'Personal',
      grpData: 'Data',
      grpAbout: 'About'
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
    },
    purchase: {
      title: 'Get Pro',
      hint: 'Scan to buy Pro',
      tip: 'Redeem code by DM'
    },
    backup: {
      title: 'Backup',
      new: 'New backup',
      empty: 'No backups',
      items: ' items',
      restore: 'Restore',
      del: 'Delete',
      done: 'Saved',
      restored: 'Restored',
      delDone: 'Deleted'
    },
    donate: {
      title: 'Donate',
      wx: 'WeChat',
      ali: 'Alipay',
      afd: 'Afdian',
      tip: 'Scan to donate',
      thanks: 'Thank you'
    },
    skin: {
      title: 'Theme',
      hint: 'Pick accent theme',
      classic: 'Classic',
      blue: 'Deep blue',
      green: 'Emerald',
      amber: 'Amber',
      saved: 'Saved'
    },
    activation: {
      title: 'Premium',
      statusHint: 'Current: Standard',
      buyTitle: 'Buy Code',
      buySub: 'Scan to pay'
    }
,
    redeem: {
      title: 'Code',
      idpre: 'ID last4',
      need: '18 digits required',
      fmt: 'Invalid code format',
      prod: 'Wrong app code',
      dev: 'Code bound to another device',
      used: 'Code already used here',
      save: 'Save failed, retry',
      perm: 'Lifetime',
      ok: 'Valid until',
      online: 'Verified online',
      netfail: 'Online check failed',
      offline: 'Not verified online',
      toast: 'Success'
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
      open: '開く',
      backup: '保管',
      donate: '支援',
      grpPerson: '個人',
      grpData: 'データ',
      grpAbout: '情報'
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
    },
    purchase: {
      title: '有料版購入',
      hint: 'QRで有料版を購入',
      tip: 'DMのコードで有効化'
    },
    backup: {
      title: 'データ保管',
      new: '新規保管',
      empty: '保管なし',
      items: '件',
      restore: '復元',
      del: '削除',
      done: '保管済み',
      restored: '復元済み',
      delDone: '削除済み'
    },
    donate: {
      title: '支援',
      wx: 'WeChat',
      ali: 'Alipay',
      afd: 'Afdian',
      tip: 'QRで支援',
      thanks: 'ありがとう'
    },
    skin: {
      title: 'テーマ',
      hint: 'テーマ色を選択',
      classic: 'クラシック',
      blue: 'ディープブルー',
      green: 'エメラルド',
      amber: 'アンバー',
      saved: '保存済み'
    },
    activation: {
      title: 'プレミアム',
      statusHint: '現在：標準版',
      buyTitle: 'コード購入',
      buySub: 'スマホで支払う'
    },
    redeem: {
      title: 'コード',
      idpre: '端末下4桁',
      need: '18桁必要',
      fmt: 'コード形式が無効',
      prod: 'EvFaceのコードではありません',
      dev: '別端末に紐付け済み',
      used: 'この端末で使用済み',
      save: '保存失敗、再試行',
      perm: '永久版',
      ok: '有効期限',
      online: 'オンライン確認済み',
      netfail: 'オンライン確認失敗',
      offline: 'オフライン確認なし',
      toast: '有効化成功'
    }
  }
}

function getT(lang) {
  const k = String(lang || '').split('-')[0]
  return DICT[k] || DICT.zh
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

/* ---- __settings_compat__ 设置页对齐 Ev课程表（2026-12-30）：补 st 词表 + LOCALES/readPref/writePref
   2026-12-30 二修：本产品原生词典只分 zh / en / ja 三支（zh-TW 原被归一成 zh），
   设置页/备份页需要四语（简体 / 繁體 / English / 日本語）精确切换，故在此做四语 locale 归一。 ---- */
var __ST = require("../data/settings-st.js")

/* 任意语言标签 → 四语规范 locale（zh-CN / zh-TW / en / ja-JP）；识别不了返回 '' */
function __normFull(tag) {
  var s = String(tag || '').toLowerCase()
  if (s === 'zh-tw' || s === 'zh_tw' || s === 'zh-hk' || s === 'zh-hant' || s.indexOf('zh-hant') === 0 || s.indexOf('zh-tw') === 0 || s.indexOf('zh-hk') === 0) return 'zh-TW'
  if (s.indexOf('zh') === 0) return 'zh-CN'
  if (s.indexOf('ja') === 0) return 'ja-JP'
  if (s.indexOf('en') === 0) return 'en'
  return ''
}

var __getTBase = getT
var __TW = null   // zh-TW 独立包装对象：与 DICT.zh 共用原生词条，但 st 不写回 DICT.zh，避免简体/繁體互相污染
getT = function (lang) {
  var d = __getTBase(lang)   // __getTBase 内部已按主语言段截取，四语标签都能落到 zh/en/ja 原生词典
  if (!d) return d
  var loc = __normFull(lang) || 'zh-CN'
  if (loc === 'zh-TW') {
    if (!__TW) {
      __TW = {}
      for (var k in d) __TW[k] = d[k]
      __TW.st = __ST.getSt('zh-TW')
    }
    return __TW
  }
  /* zh-CN / en / ja-JP 各自主语言只对应一种完整 locale，可安全挂在原词典对象上（保持旧 test 的引用相等） */
  if (!d.st) d.st = __ST.getSt(loc)
  return d
}
module.exports.getT = getT

/* 对外 resolveLang 返回四语完整 locale：设置页拿它直接查 st；其余页面经 getT 仍回落 zh/en/ja 原生词典 */
var __resolveBase = resolveLang
resolveLang = function (pref) {
  var p = String(pref || '')
  if (p !== '' && p !== 'auto') {
    var n = __normFull(p)
    if (n) return n
  }
  return __normFull(__resolveBase(pref)) || 'zh-CN'
}
module.exports.resolveLang = resolveLang

module.exports.LOCALES = ["auto", "zh-CN", "zh-TW", "en", "ja-JP"]
module.exports.readPref = function (cb) {
  try {
    require("@system.storage").get({
      key: "evface_locale",
      success: function (v) { if (typeof cb === "function") cb(v || "auto") },
      fail: function () { if (typeof cb === "function") cb("auto") }
    })
  } catch (e) { if (typeof cb === "function") cb("auto") }
}
module.exports.writePref = function (code, cb) {
  try {
    if (typeof setPref === 'function') setPref(code)
    require("@system.storage").set({
      key: "evface_locale",
      value: code,
      success: function () { if (typeof cb === "function") cb() },
      fail: function () { if (typeof cb === "function") cb() }
    })
  } catch (e) { if (typeof cb === "function") cb() }
}
