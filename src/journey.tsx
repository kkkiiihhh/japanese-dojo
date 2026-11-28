import { language, t } from './i18n'
import { useEffect, useState } from 'react'
import n5 from './n5.json'

type Card = { learned: string; interval: number; due: string }
type Day = { newIds: string[]; reviewIds: string[]; kana: boolean }
export type JourneyData = { cards: Record<string, Card>; days: Record<string, Day> }
const timeKey = 'japanese-dojo-active-seconds-v1'
const chars = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン']
export function kanaMastery() { try { const scores = JSON.parse(localStorage.getItem('japanese-dojo-scores-v1') || '{}') as Record<string, { correct: number; total: number }>; return chars.filter(c => scores[c]?.total > 0 && scores[c].correct / scores[c].total >= .8).length } catch { return 0 } }
function dateKey(d: Date) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
function shiftDay(days: number) { const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+days); return dateKey(d) }
function Farm({ cards }: { cards: Record<string, Card> }) {
  const [page, setPage] = useState(0)
  const planted = n5.filter(word => cards[word.id])
  const perPage = 80, pages = Math.max(1, Math.ceil(planted.length / perPage))
  const visible = planted.slice(page * perPage, (page + 1) * perPage)
  const witheredBefore = shiftDay(-7)
  function state(card: Card) { return card.due < witheredBefore ? 'wilted' : card.interval >= 4 ? 'mature' : card.interval >= 2 ? 'young' : 'sprout' }
  const labels = { wilted: t("已枯萎，记得复习"), mature: t("成熟"), young: t("小苗"), sprout: t("发芽") }
  return <section className="panel farm-panel"><div className="farm-heading"><div><p className="eyebrow">YOUR WORD FARM</p><h2>{t("我的词汇农田")}</h2><p>{t("每学一个词，田里就长出一株作物。")}</p></div><span className="farm-count">{planted.length} {t(" 株")}</span></div><div className="farm-legend"><span>{t("发芽")}</span><span>{t("小苗")}</span><span>{t("成熟")}</span><span>{t("逾期超过 7 天")}</span></div>{visible.length ? <div className="farm-grid" aria-label={t("已学单词作物")}>{visible.map(word => { const stage = state(cards[word.id]); return <div className={`plot ${stage}`} key={word.id} title={`${word.word}：${labels[stage]}`} aria-label={`${word.word}：${labels[stage]}`}><span className="crop" aria-hidden="true"><i/><b/><em/></span><span className="plot-word" lang="ja">{word.word}</span></div> })}</div> : <div className="farm-empty"><span className="empty-sprout" aria-hidden="true">✿</span><p>{t("农田已经准备好啦！")}<br/>{t("去词书学习第一个单词，种下第一株作物。")}</p></div>}<div className="farm-bottom"><span>{t("复习间隔越长，作物越茂盛；超过复习日 7 天会枯萎。")}</span>{pages > 1 && <div><button disabled={page === 0} onClick={() => setPage(page - 1)}>{t("← 上一页")}</button> {page + 1} / {pages} <button disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>{t("下一页 →")}</button></div>}</div></section>
}
export function useLearningTime() {
  const [seconds, setSeconds] = useState(() => { try { return Math.max(0, Number(localStorage.getItem(timeKey)) || 0) } catch { return 0 } })
  useEffect(() => {
    let lastActivity = Date.now(), lastTick = Date.now()
    const activity = () => { lastActivity = Date.now() }
    const tick = () => { const now = Date.now(); const elapsed = Math.max(0, Math.min(now, lastActivity + 60000) - lastTick); lastTick = now; if (document.visibilityState !== 'visible' || !elapsed) return; setSeconds(previous => { const next = previous + elapsed / 1000; try { localStorage.setItem(timeKey, String(next)) } catch { /* 浏览器禁止存储时仅保留本次 */ } return next }) }
    const visibility = () => { lastTick = Date.now(); if (document.visibilityState === 'visible') activity() }
    const events = ['pointerdown', 'keydown', 'touchstart'] as const
    events.forEach(e => window.addEventListener(e, activity)); document.addEventListener('visibilitychange', visibility)
    const timer = window.setInterval(tick, 5000)
    return () => { window.clearInterval(timer); events.forEach(e => window.removeEventListener(e, activity)); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  return seconds
}
export function Journey({ data, total, seconds, onBack }: { data: JourneyData; total: number; seconds: number; onBack: () => void }) {
  const mastered = kanaMastery(), kanaPercent = Math.round(mastered / chars.length * 100)
  const learned = Object.values(data.cards).filter(c => c.learned).length, wordPercent = Math.min(100, Math.round(learned / total * 100))
  const days = Object.values(data.days).filter(d => d.kana || d.newIds.length || d.reviewIds.length).length
  const since = shiftDay(-13), today = shiftDay(0)
  const recent = Object.values(data.cards).filter(c => c.learned >= since && c.learned <= today).length
  const remaining = Math.max(0, total - learned)
  const prediction = remaining === 0 ? t("已学完 N5 词汇") : recent ? `${language === 'en' ? 'Around' : '约'} ${shiftDay(Math.ceil(remaining * 14 / recent))}` : t("最近 14 天没有新词记录，暂时无法预测")
  const stages = [{ name: t("假名"), progress: `${kanaPercent}%`, description: `${mastered} / ${chars.length} ${language === 'en' ? 'mastered' : '个已掌握'}`, current: kanaPercent < 80 }, { name: 'N5', progress: `${wordPercent}%`, description: t("仅按词汇学习进度计算"), current: kanaPercent >= 80 }, ...['N4','N3','N2','N1'].map(name => ({ name, progress: t("待开放"), description: t("课程尚未开放"), current: false }))]
  return <section className="journey"><button className="text-button journey-back" onClick={onBack}>{t("← 返回今日计划")}</button><p className="eyebrow">YOUR LEARNING JOURNEY</p><h1>{t("你的学习旅程")}</h1><p className="muted">{t("每一步都算数，按照自己的节奏前进。")}</p><Farm cards={data.cards}/><section className="panel journey-panel"><h2>{t("阶段路线图")}</h2><div className="route">{stages.map((s,i) => <div className={'route-stage' + (s.current ? ' current' : '')} key={s.name}><div className="route-dot">{i}</div><div><small>{t("阶段 ")}{i} {s.current && t("· 现在")}</small><h3>{s.name}</h3><p>{s.description}</p></div><strong>{s.progress}</strong></div>)}</div></section><section className="panel journey-panel"><h2>{t("学习概览")}</h2><div className="journey-stats"><div><b>{kanaPercent}%</b><span>{t("假名掌握率")}</span><small>{mastered} / {chars.length} {t(" 个")}</small></div><div><b>{learned} / {total}</b><span>{t("已学 N5 单词")}</span></div><div><b>{t("暂无")}</b><span>{t("语法点")}</span><small>{t("语法课程尚未开放")}</small></div><div><b>{days} {t(" 天")}</b><span>{t("累计学习天数")}</span></div><div><b>{Math.floor(seconds / 3600)} {t(" 小时 ")}{Math.floor(seconds % 3600 / 60)} {t(" 分钟")}</b><span>{t("累计学习时长")}</span><small>{t("从此功能启用后开始记录")}</small></div></div><p className="muted">{t("假名掌握：每个平假名或片假名至少答过一次，且该假名正确率达到 80%。学习时长仅统计页面可见、最近一分钟内有操作的时间，不包含此前记录。")}</p></section><section className="panel journey-panel"><p className="eyebrow">LOOKING AHEAD</p><h2>{t("N5 词汇完成预测")}</h2><strong className="prediction">{prediction}</strong><p className="muted">{t("最近 14 个自然日新学 ")}{recent} {t(" 个词，按每天平均 ")}{ (recent / 14).toFixed(1) } {t(" 个估算。预测仅覆盖词汇，不代表完成语法或整个 N5 课程。")}</p></section></section>
}
