import { language, t } from './i18n'
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import { Site } from './site'
type Kana = { hira: string; kata: string; romaji: string; row: string }
type Score = Record<string, { correct: number; total: number }>
const rows = [
  ['あ行','あいうえお','アイウエオ','a i u e o'], ['か行','かきくけこ','カキクケコ','ka ki ku ke ko'],
  ['さ行','さしすせそ','サシスセソ','sa shi su se so'], ['た行','たちつてと','タチツテト','ta chi tsu te to'],
  ['な行','なにぬねの','ナニヌネノ','na ni nu ne no'], ['は行','はひふへほ','ハヒフヘホ','ha hi fu he ho'],
  ['ま行','まみむめも','マミムメモ','ma mi mu me mo'], ['や行','やゆよ','ヤユヨ','ya yu yo'],
  ['ら行','らりるれろ','ラリルレロ','ra ri ru re ro'], ['わ行','わをん','ワヲン','wa wo n'],
]
const kana: Kana[] = rows.flatMap(([row, h, k, r]) => [...h].map((hira, i) => ({ row, hira, kata: [...k][i], romaji: r.split(' ')[i] })))
const key = 'japanese-dojo-scores-v1'
function loadScores(): Score { try { const value = JSON.parse(localStorage.getItem(key) || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {} } catch { return {} } }
function speak(char: string) { if (!('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(char); u.lang = 'ja-JP'; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u) }
function pick(pool: Kana[], scores: Score, previous?: string, script: 'hira'|'kata' = 'hira'): Kana { const options = pool.length > 1 ? pool.filter(k => k.hira !== previous) : pool; const weights = options.map(k => { const s = scores[k[script]]; return 1 + (s ? (s.total - s.correct) * 2 / (s.total + 1) : 0) }); let n = Math.random() * weights.reduce((a,b) => a+b, 0); return options.find((_,i) => (n -= weights[i]) < 0) || options[0] }
export function KanaApp() {
  const [tab, setTab] = useState<'chart'|'practice'>('chart')
  const [script, setScript] = useState<'hira'|'kata'>('hira')
  const [selected, setSelected] = useState(rows.map(r => r[0]))
  const [scores, setScores] = useState<Score>(loadScores)
  const [question, setQuestion] = useState(() => pick(kana, loadScores()))
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<boolean|null>(null)
  const [storageError, setStorageError] = useState(false)
  const pool = kana.filter(k => selected.includes(k.row))
  function toggleRow(row: string) { const next = selected.includes(row) ? selected.filter(r => r !== row) : [...selected, row]; setSelected(next); if (next.length && !next.includes(question.row)) { setQuestion(pick(kana.filter(k => next.includes(k.row)), scores, undefined, script)); setAnswer(''); setResult(null) } }
  function submit(e: React.FormEvent) { e.preventDefault(); if (result !== null || !answer.trim()) return; const correct = answer.trim().toLowerCase() === question.romaji; const old = scores[question[script]] || { correct: 0, total: 0 }; const next = { ...scores, [question[script]]: { correct: old.correct + Number(correct), total: old.total + 1 } }; setScores(next); try { localStorage.setItem(key, JSON.stringify(next)); setStorageError(false) } catch { setStorageError(true) } setResult(correct) }
  function nextQuestion() { if (!pool.length) return; setQuestion(pick(pool, scores, question.hira, script)); setAnswer(''); setResult(null) }
  const attempts = Object.values(scores).reduce((sum, s) => sum + (Number(s.total) || 0), 0)
  return <div className="app"><header><div className="brand"><span className="brand-icon">あ</span><div><strong>{t("假名道场")}</strong><small>{t("你的日语入门小天地")}</small></div></div><span className="header-note">{t("每天一点点，慢慢就会了 ")}</span></header><main><section className="hero"><div><p className="eyebrow">JAPANESE FOR BEGINNERS <span>✦</span></p><h1>{t("从假名开始，")}<br/><em>{t("认识日语。")}</em></h1><p>{t("不着急，先听一听，再试着读出来。")}<br/>{t("每一次练习，都是新的进步。")}</p><div className="hero-stats"><span><b>46</b> {t(" 个基础假名")}</span><span><b>{attempts}</b> {t(" 次练习记录")}</span></div></div><div className="hero-art" aria-hidden="true"><span>あ</span><i>ア</i><small>はじめまして</small></div></section><nav className="tabs" aria-label={t("学习模式")}><button className={tab === 'chart' ? 'active' : ''} onClick={() => setTab('chart')}>{t("五十音表")}</button><button className={tab === 'practice' ? 'active' : ''} onClick={() => setTab('practice')}>{t("练习模式")}</button></nav><section className="content"><div className="section-head"><div><p className="eyebrow">{tab === 'chart' ? 'KANA CHART' : 'PRACTICE TIME'}</p><h2>{tab === 'chart' ? t("认识五十音") : t("来练习一下")}</h2><p>{tab === 'chart' ? t("点击假名听发音，下面是对应的罗马音。") : t("看假名，输入对应的罗马音。错得多的假名会更常出现。")}</p></div><div className="switch" aria-label={t("选择假名类型")}><button className={script === 'hira' ? 'on' : ''} onClick={() => setScript('hira')}>{t("平假名")}</button><button className={script === 'kata' ? 'on' : ''} onClick={() => setScript('kata')}>{t("片假名")}</button></div></div>{tab === 'chart' ? <div className="chart">{rows.map(([row]) => <div className="chart-row" key={row}><div className="row-label">{row}<span>ROW</span></div><div className="cards">{kana.filter(k => k.row === row).map(k => { const s = scores[k[script]]; return <button className="kana-card" key={k.hira} onClick={() => speak(k[script])} aria-label={`${k[script]}, ${k.romaji}, ${language === 'en' ? 'play pronunciation' : '播放发音'}`}><span>{k[script]}</span><small>{k.romaji}</small>{s && s.total > 0 && <i>{Math.round(s.correct / s.total * 100)}%</i>}</button> })}</div></div>)}</div> : <div className="practice-layout"><div className="practice-card"><div className="practice-top"><span>{t("假名挑战")}</span><span>{script === 'hira' ? t("平假名") : t("片假名")}</span></div>{pool.length ? <><button className="question" onClick={() => speak(question[script])} aria-label={t("播放当前假名发音")}>{question[script]}</button><p className="sound-hint">{t("发音 点击假名听发音")}</p><form onSubmit={submit}><label htmlFor="answer">{t("这个假名的罗马音是？")}</label><div className="answer-line"><input id="answer" value={answer} onChange={e => setAnswer(e.target.value)} placeholder={t("输入罗马音")} autoComplete="off" disabled={result !== null}/>{result === null ? <button className="primary" type="submit">{t("检查答案")}</button> : <button className="primary" type="button" onClick={nextQuestion}>{t("下一题 →")}</button>}</div></form>{result !== null && <div className={result ? 'feedback good' : 'feedback bad'} role="status">{result ? t("答对了，做得好！") : language === 'en' ? `Not quite. The answer is ${question.romaji}.` : `没关系，正确答案是 ${question.romaji}。`}</div>}</> : <p className="empty">{t("请先选择至少一行假名。")}</p>}</div><aside><h3>{t("选择练习范围")}</h3><p>{t("可以选择一行或多行，按自己的节奏来。")}</p><div className="row-options">{rows.map(([row]) => <label key={row}><input type="checkbox" checked={selected.includes(row)} onChange={() => toggleRow(row)}/><span>{row}</span></label>)}</div><div className="tip">{t("✦ 小提示")}<br/><span>{t("正确率显示在五十音卡片上。练习记录保存在这个浏览器中。")}</span></div></aside></div>}{storageError && <p role="alert" className="feedback bad">{t("无法保存记录，请检查浏览器是否允许本地存储。")}</p>}</section></main><footer>{t("假名道场 ")}<span>·</span> {t(" 一步一步，慢慢来。")}</footer></div>
}
createRoot(document.getElementById('root')!).render(<Site />)
