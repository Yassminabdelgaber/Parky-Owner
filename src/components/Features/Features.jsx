import { useEffect, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import QrPlaceholder from "../QrPlaceholder/QrPlaceholder.jsx";
import { Pin, Nav, Calendar, Card } from "../Icons/Icons.jsx";
import "./Features.css";

const ICONS = [Pin, Nav, Calendar, Card];
const AUTO_MS = 6000;

/* ---- the four phone screens ---- */
function ScreenLive({ ui }) {
  const [counts, setCounts] = useState(() => ui.garages.map((g) => g.f));
  useEffect(() => {
    setCounts(ui.garages.map((g) => g.f));
    const id = setInterval(() => {
      setCounts((c) => {
        const n = [...c];
        const i = Math.floor(Math.random() * n.length);
        n[i] = Math.max(1, n[i] + (Math.random() > 0.5 ? 1 : -1));
        return n;
      });
    }, 1700);
    return () => clearInterval(id);
  }, [ui]);
  return (
    <div className="fs fs--live">
      <div className="fs__head"><b>{ui.nearbyTitle}</b><span className="fs__tag"><i />{ui.live}</span></div>
      {ui.garages.map((g, i) => (
        <div className="fs__garage" key={g.n} style={{ "--i": i }}>
          <span className="fs__p">P</span>
          <div><b>{g.n}</b><small>{g.d}</small></div>
          <div className="fs__count"><b key={counts[i]}>{counts[i]}</b><small>{ui.free}</small></div>
        </div>
      ))}
    </div>
  );
}

function ScreenRoute({ ui }) {
  return (
    <div className="fs fs--route">
      <div className="fs__map">
        <svg viewBox="0 0 140 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="fs__streets">
            <path d="M-10 70H150" /><path d="M-10 150H150" /><path d="M-10 230H150" />
            <path d="M32 -10V310" /><path d="M78 -10V310" /><path d="M120 -10V310" />
          </g>
          <path className="fs__route-bg" d="M32 250V150H78V70H120" />
          <path className="fs__route-line" d="M32 250V150H78V70H120" />
          <circle cx="32" cy="250" r="7" className="fs__me" />
          <g transform="translate(120 70)"><path className="fs__pin" d="M0 0c-9-11-14-18-14-25a14 14 0 0 1 28 0c0 7-5 14-14 25Z" /><circle cy="-25" r="5" fill="#2e1019" /></g>
        </svg>
        <span className="fs__label fs__label--you">{ui.you}</span>
        <span className="fs__label fs__label--spot">{ui.spot}</span>
      </div>
      <div className="fs__sheet">
        <div className="fs__eta"><b>{ui.eta}</b><small>{ui.dist} · {ui.arriveAt}</small></div>
        <span className="fs__btn">{ui.go} ↗</span>
      </div>
    </div>
  );
}

function ScreenBook({ ui }) {
  const [t, setT] = useState(1);
  const [done, setDone] = useState(false);
  return (
    <div className="fs fs--book">
      <div className="fs__head"><b>{ui.bookTitle}</b></div>
      <div className="fs__spot">A-12<small>G</small></div>
      <label className="fs__lbl">{ui.duration}</label>
      <div className="fs__chips">
        {ui.times.map((x, i) => (
          <button key={x} type="button" className={t === i ? "is-on" : ""} onClick={() => { setT(i); setDone(false); }}>{x}</button>
        ))}
      </div>
      {done ? (
        <div className="fs__ok"><span>✓</span><div><b>{ui.ready}</b><small>{ui.readySub}</small></div></div>
      ) : (
        <button type="button" className="fs__btn fs__btn--full" onClick={() => setDone(true)}>{ui.confirm}</button>
      )}
    </div>
  );
}

function ScreenPay({ ui }) {
  const [m, setM] = useState(0);
  const [paid, setPaid] = useState(false);
  return (
    <div className="fs fs--pay">
      <div className="fs__head"><b>{ui.payTitle}</b><span className="fs__lock">🔒</span></div>
      {paid ? (
        <div className="fs__paid">
          <div className="fs__okring">✓</div>
          <b>{ui.paid}</b>
          <div className="fs__qr"><QrPlaceholder size={86} /></div>
          <small>{ui.paidSub}</small>
        </div>
      ) : (
        <>
          {ui.methods.map((x, i) => (
            <button key={x} type="button" className={`fs__method ${m === i ? "is-on" : ""}`} onClick={() => setM(i)}>
              <i />{x}
            </button>
          ))}
          <div className="fs__sum"><span>{ui.total}</span><b>50 EGP</b></div>
          <button type="button" className="fs__btn fs__btn--full" onClick={() => setPaid(true)}>{ui.pay}</button>
        </>
      )}
    </div>
  );
}

const SCREENS = [ScreenLive, ScreenRoute, ScreenBook, ScreenPay];

export default function Features() {
  const { t, isRTL } = useLang();
  const f = t.feat;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar
  const reduce = useRef(
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (paused || reduce.current) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % f.cards.length), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, paused, tick, f.cards.length]);

  const choose = (i) => { setActive(i); setTick((n) => n + 1); };
  const onKey = (e) => {
    const n = f.cards.length;
    const next = e.key === "ArrowDown" || e.key === (isRTL ? "ArrowLeft" : "ArrowRight") ? 1
      : e.key === "ArrowUp" || e.key === (isRTL ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    choose((active + next + n) % n);
    document.getElementById(`feat-tab-${(active + next + n) % n}`)?.focus();
  };

  const Screen = SCREENS[active];

  return (
    <section className="feat" id="features">
      <div className="feat__glow" aria-hidden="true" />
      <div className="feat__wrap">
        <div className="feat__copy">
          <Reveal as="span" className="feat__eyebrow"><i />{f.eyebrow}</Reveal>
          <Reveal as="h2" delay={80}>{f.title}</Reveal>
          <Reveal as="p" className="feat__desc" delay={160}>{f.description}</Reveal>

          <div className="feat__tabs" role="tablist" aria-orientation="vertical"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onKeyDown={onKey}>
            {f.cards.map((c, i) => {
              const Icon = ICONS[i];
              const on = i === active;
              return (
                <button key={c.t} id={`feat-tab-${i}`} role="tab" type="button" aria-selected={on}
                  aria-controls="feat-panel" tabIndex={on ? 0 : -1}
                  className={`feat__tab ${on ? "is-active" : ""}`} onClick={() => choose(i)}>
                  <span className="feat__ico"><Icon width={24} height={24} /></span>
                  <span className="feat__txt"><b>{c.t}</b><small>{c.s}</small></span>
                  <span className="feat__num">0{i + 1}</span>
                  {on && <span className={`feat__bar ${paused || reduce.current ? "is-paused" : ""}`} key={`${active}-${tick}`} style={{ "--dur": `${AUTO_MS}ms` }} />}
                </button>
              );
            })}
          </div>
        </div>

        <Reveal variant="zoom" className="feat__stage">
          <div className="feat__phone" dir={isRTL ? "rtl" : "ltr"}
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <span className="feat__notch" />
            <div className="feat__screen" id="feat-panel" role="tabpanel" aria-labelledby={`feat-tab-${active}`}>
              <div className="feat__screen-in" key={active}><Screen ui={f.ui} /></div>
            </div>
          </div>
          <span className="feat__chip feat__chip--a">{f.cards[active].t}</span>
          <p className="feat__hint">{f.ui.hint}</p>
        </Reveal>
      </div>
    </section>
  );
}
