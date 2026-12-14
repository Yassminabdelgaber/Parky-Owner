import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import QrPlaceholder from "../QrPlaceholder/QrPlaceholder.jsx";
import { Apple, Play } from "../Icons/Icons.jsx";
import "./DownloadApp.css";

const IOS_URL = "https://apps.apple.com/";
const ANDROID_URL = "https://play.google.com/store";

function PhoneSplash() {
  return (
    <div className="ph ph--back">
      <div className="ph__screen ph__screen--splash">
        <svg viewBox="0 0 100 124" className="ph__pin" aria-hidden="true">
          <defs><linearGradient id="dl-pg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#ffe2c2" /><stop offset="0.55" stopColor="#f4b97a" /><stop offset="1" stopColor="#e0587f" /></linearGradient></defs>
          <path d="M50 4C26 4 8 22 8 46c0 30 42 74 42 74s42-44 42-74C92 22 74 4 50 4Z" fill="url(#dl-pg)" />
          <circle cx="50" cy="46" r="27" fill="#5c1a30" />
          <text x="50" y="58" textAnchor="middle" fontSize="34" fontWeight="800" fill="#ffe2c2" fontFamily="Plus Jakarta Sans, sans-serif">P</text>
        </svg>
        <b dir="ltr">Parky</b>
        <i className="ph__ring" /><i className="ph__ring ph__ring--2" />
      </div>
    </div>
  );
}

function PhoneMap({ d }) {
  return (
    <div className="ph ph--front">
      <div className="ph__screen ph__screen--map">
        <i className="mp__road mp__road--a" /><i className="mp__road mp__road--b" /><i className="mp__road mp__road--c" />
        <i className="mp__block mp__block--1" /><i className="mp__block mp__block--2" /><i className="mp__block mp__block--3" />
        <svg className="mp__route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M18 78 C40 70 30 46 58 44 S76 24 78 20" />
        </svg>
        <span className="mp__pin mp__pin--1">P</span>
        <span className="mp__pin mp__pin--2">P</span>
        <span className="mp__pin mp__pin--3">P</span>
        <span className="mp__me" />
        <div className="mp__sheet">
          <small>{d.phoneSpots}</small>
          <b>{d.phoneNear}</b>
          <span className="mp__btn">{d.phoneBook}</span>
        </div>
      </div>
    </div>
  );
}

export default function DownloadApp() {
  const { t } = useLang();
  const d = t.download;

  return (
    <section className="dl" id="download">
      <div className="dl__glow" aria-hidden="true" />
      <div className="container dl__inner">
        <div className="dl__text">
          <Reveal as="h2">{d.title}</Reveal>
          <Reveal as="p" delay={120}>{d.sub}</Reveal>
          <Reveal delay={220} className="dl__stores">
            <a href={IOS_URL} target="_blank" rel="noopener noreferrer" className="dl__store"><Apple width={26} height={26} /><span>{d.ios}</span></a>
            <a href={ANDROID_URL} target="_blank" rel="noopener noreferrer" className="dl__store"><Play width={24} height={24} /><span>{d.android}</span></a>
          </Reveal>
          <Reveal delay={320} className="dl__qrCard">
            <div className="dl__qr"><QrPlaceholder size={92} /><span className="dl__scan" /></div>
            <div><b>{d.qrTitle}</b><small>{d.qrDemo}</small></div>
          </Reveal>
        </div>

        <Reveal variant="zoom" className="dl__phones">
          <PhoneSplash />
          <PhoneMap d={d} />
        </Reveal>
      </div>
    </section>
  );
}
