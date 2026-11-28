import { useState } from 'react'
import { language } from './i18n'
import { sentences } from './sentences'
import './scene.css'

function say(text: string) { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u) } }
function Ruby({ text }: { text: string }) { return <>{text.split(/(\{[^{}|]+\|[^{}]+\})/g).map((part,i) => { const m = part.match(/^\{([^{}|]+)\|([^{}]+)\}$/); return m ? <ruby key={i}>{m[1]}<rt>{m[2]}</rt></ruby> : part })}</> }
export function DailySentence({ now }: { now: Date }) {
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
  const sentence = sentences[((day % sentences.length) + sentences.length) % sentences.length]
  return <section className="daily-sentence"><div className="daily-label">{language === 'en' ? 'A LITTLE JAPANESE EVERY DAY' : '每日一句 · 每天认识一点日语'}</div><div className="daily-main"><p lang="ja" className="daily-ja"><Ruby text={sentence.ruby}/></p><button className="daily-sound" onClick={() => say(sentence.ja)} aria-label={language === 'en' ? 'Play sentence' : '播放句子发音'}>▶ {language === 'en' ? 'Listen' : '听发音'}</button></div><p className="daily-romaji">{sentence.romaji}</p><p className="daily-translation">{language === 'en' ? sentence.en : sentence.zh}</p></section>
}
export function FarmScene({ night, bottom = false }: { night: boolean; bottom?: boolean }) {
  const [heart, setHeart] = useState(false)
  function meow() { setHeart(true); window.setTimeout(() => setHeart(false), 1400); say('にゃー') }
  return <div className={'farm-scene ' + (night ? 'scene-night' : 'scene-day') + (bottom ? ' scene-bottom' : '')}>
    <svg viewBox="0 0 800 150" preserveAspectRatio="xMidYMax slice" role="presentation" aria-hidden="true" shapeRendering="crispEdges">
      <rect width="800" height="150" fill="var(--sky)"/><g className="sky-orb"><rect x="650" y="13" width="28" height="28" fill="var(--orb)"/><rect x="656" y="7" width="16" height="40" fill="var(--orb)"/>{night && <rect x="661" y="7" width="18" height="24" fill="var(--sky)"/>}</g>
      {night ? <g fill="#f8e2a0"><rect x="90" y="18" width="4" height="4"/><rect x="210" y="35" width="4" height="4"/><rect x="480" y="12" width="4" height="4"/><rect x="560" y="45" width="4" height="4"/><rect x="730" y="65" width="4" height="4"/></g> : <g className="clouds" fill="#fffbed"><path d="M80 40h12V30h24v10h12v10H80z"/><path d="M390 22h10V14h20v8h12v9h-42z"/></g>}
      <rect y="112" width="800" height="38" fill="var(--ground)"/><rect y="112" width="800" height="6" fill="var(--grass)"/><g fill="#f3c96a"><rect x="42" y="122" width="4" height="4"/><rect x="315" y="132" width="4" height="4"/><rect x="520" y="122" width="4" height="4"/><rect x="765" y="134" width="4" height="4"/></g><g fill="#f1b5a3"><rect x="110" y="133" width="4" height="4"/><rect x="560" y="130" width="4" height="4"/></g>
      <g fill="#a9734b"><rect x="8" y="91" width="180" height="5"/><rect x="8" y="104" width="180" height="5"/>{[18,48,78,108,138,168].map(x => <rect key={x} x={x} y="83" width="7" height="30"/>)}</g>
      <g><path d="M470 87h114v27H470z" fill="#c38f60"/><path d="M460 89l18-23h98l18 23z" fill="#76523c"/><rect x="513" y="91" width="20" height="23" fill="#604832"/><rect x="482" y="93" width="17" height="12" fill="#f4d788"/><rect x="552" y="93" width="17" height="12" fill="#f4d788"/><rect x="557" y="71" width="8" height="10" fill="#76523c"/></g>
      <g className="farmer"><rect x="257" y="79" width="21" height="5" fill="#75563c"/><rect x="261" y="73" width="13" height="6" fill="#b98755"/><rect x="262" y="84" width="12" height="10" fill="#eec7a0"/><rect x="258" y="94" width="20" height="16" fill="#769a70"/><rect x="263" y="97" width="11" height="13" fill="#e6dfb8"/><rect x="259" y="110" width="7" height="7" fill="#5b4d3f"/><rect x="272" y="110" width="7" height="7" fill="#5b4d3f"/><g className="hoe"><rect x="281" y="91" width="3" height="28" fill="#705036"/><rect x="279" y="115" width="12" height="4" fill="#bbb8a3"/></g></g>
    </svg>
    <button className="farm-cat" onClick={meow} aria-label={language === 'en' ? 'Pet the cat' : '摸摸小猫'}><span className="cat-ear left"/><span className="cat-ear right"/><span className="cat-body"><i/><b/><em/></span><span className="cat-tail"/>{heart && <span className="cat-heart">♥</span>}</button>
  </div>
}
