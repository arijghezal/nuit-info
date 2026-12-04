import { Topbar, Footer, Sparkle } from '../components/Layout.jsx';
import Icon, { NODE_ICON } from '../components/Icon.jsx';
import { NODES, NODE_BY_ID, QUETES_ANNEXES, STATUS_LABEL } from '../data/nodes.js';
import { useProgress } from '../state/progress.jsx';
import moonGold from '../assets/moon-gold.png';
import moonWhite from '../assets/moon-white.png';

function HeroIllustration() {
  // Mini-frise causale stylisée (même langage graphique que les illustrations de référence)
  const pts = [
    [70, 300], [210, 280], [140, 220], [150, 160], [60, 110], [150, 90], [240, 110], [150, 34],
  ];
  const edges = [[0, 3], [2, 3], [3, 4], [3, 5], [3, 6], [1, 6], [4, 7], [5, 7], [6, 7]];
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-art__blob" />
      <svg viewBox="0 0 300 340" className="hero-art__graph">
        {edges.map(([a, b], i) => {
          const [x1, y1] = pts[a];
          const [x2, y2] = pts[b];
          const my = (y1 + y2) / 2;
          return (
            <path
              key={i}
              d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
              className="hero-art__edge"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          );
        })}
        {pts.map(([x, y], i) => (
          <g key={i} className="hero-art__node" style={{ animationDelay: `${0.3 + i * 0.12}s` }}>
            <circle cx={x} cy={y} r={i === 7 ? 17 : 12} className={i < 4 ? 'past' : 'future'} />
          </g>
        ))}
        <line x1="20" x2="280" y1="190" y2="190" className="hero-art__now" />
        <text x="22" y="184" className="hero-art__label">2026 · aujourd'hui</text>
      </svg>
      <img src={moonGold} alt="" className="hero-art__moon" />
      <div className="hero-art__pill hero-art__pill--a">
        <span className="dot"><Icon name="check" size={14} stroke={3} /></span> Souvenir retrouvé
      </div>
      <div className="hero-art__pill hero-art__pill--b">
        <span className="dot dot--blue"><Icon name="sparkle" size={13} /></span> 2046
      </div>
      <Sparkle size={22} style={{ left: '6%', top: '14%' }} className="sparkle--navy" />
      <Sparkle size={30} style={{ right: '4%', top: '40%' }} />
      <Sparkle size={16} style={{ left: '14%', bottom: '10%' }} className="sparkle--gold" />
    </div>
  );
}

export default function Accueil() {
  const { isDone, isUnlocked, doneCount } = useProgress();
  const started = doneCount > 0;

  return (
    <>
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <Topbar />
      <main id="contenu">
        {/* ---------- Héros ---------- */}
        <section className="hero container">
          <div className="hero__text">
            <p className="kicker mono"><span className="kicker__sq" /> La Nuit de l'Info 2026 · 20ᵉ édition</p>
            <h1 className="hero__title">
              Le Musée<br /><span className="hero__word">des Caus<span className="hero__o"><img src={moonGold} alt="" /></span>alités</span>
            </h1>
            <p className="hero__lead">
              2006 → 2046. Huit inventions, un seul fil : <strong>la causalité</strong>.
              Jouez chaque salle pour faire avancer l'Histoire et retrouver vos souvenirs du futur.
            </p>
            <div className="hero__cta">
              <a href="#/frise" className="btn">
                {started ? 'Reprendre la visite' : 'Commencer la visite'} <Icon name="arrowRight" />
              </a>
              <a href="#regles" className="btn btn--ghost">Comment ça marche ?</a>
            </div>
            <dl className="hero__facts">
              <div><dt className="mono">Salles</dt><dd>8</dd></div>
              <div><dt className="mono">Mini-jeux</dt><dd>8</dd></div>
              <div><dt className="mono">Années</dt><dd>40</dd></div>
            </dl>
            {/* Le chiffre « 8 » n'est pas à croire sur parole : il se vérifie. */}
            <p style={{ marginTop: 16 }}>
              <a href="#/controle" className="ct-verif">
                <Icon name="shield" /> D’où viennent ces 8 inventions ? Vérifier les sources
              </a>
            </p>
          </div>
          <HeroIllustration />
        </section>

        {/* ---------- Récit ---------- */}
        <section className="container story">
          <div className="story__card">
            <img src={moonWhite} alt="" className="story__moon" aria-hidden="true" />
            <p className="mono story__kicker">Le récit</p>
            <h2>Vous revenez de 2046.</h2>
            <p>
              En saisissant n'importe quoi dans le prompt d'une obscure IA, vous avez été projeté vingt ans dans le futur.
              Vous y avez vu une humanité qui a su transformer ses plus grands problèmes en réussites.
            </p>
            <p>
              De retour en 2026, quelques minutes avant la Nuit de l'Info, une certitude : <strong>vos souvenirs du futur s'effacent</strong>.
              Pour les retrouver, il faut remonter la chaîne des causes, depuis 2006.
            </p>
          </div>
          <div className="story__stats">
            <div className="stat stat--white"><strong>4</strong><span>salles du passé, inventions réelles</span></div>
            <div className="stat"><strong>2026</strong><span>la nuit où tout se joue</span></div>
            <div className="stat stat--slate"><strong>4</strong><span>salles du futur, projections</span></div>
          </div>
        </section>

        {/* ---------- Règles ---------- */}
        <section className="container rules" id="regles">
          <h2 className="section-title">Comment ça marche</h2>
          <div className="rules__grid">
            {[
              ['map', '01', 'La causalité ouvre les salles', "Pas la chronologie. Une salle s'ouvre quand toutes ses causes sont terminées : le cloud et AlphaGo mènent à l'IA générative, qui mène au futur."],
              ['play', '02', 'Une fiche, un mini-jeu', "Chaque salle présente l'invention (problème, solution, impact) et un vrai défi : déboguer, jouer au go, éditer de l'ADN, optimiser un réseau de neurones…"],
              ['clock', '03', "L'interface voyage dans le temps", "Le style change à chaque salle : Web 2.0 en 2006, design plat en 2012, Material en 2016… jusqu'aux hologrammes de 2046."],
              ['skip', '04', 'Pressé ?', 'Chaque mini-jeu peut être « marqué comme terminé » pour passer au suivant. Personne ne vous jugera (sauf la causalité).'],
            ].map(([icon, n, title, text], i) => (
              <article key={n} className={`rule ${i === 1 ? 'rule--dark' : ''}`}>
                <div className="rule__top">
                  <Icon name={icon} size={30} stroke={2.2} />
                  <span className="mono">{n}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="band"><p>Prêts à relever le défi ? C'est parti !</p></div>

        {/* ---------- Programme ---------- */}
        <section className="container programme">
          <div className="programme__head">
            <p className="kicker mono"><span className="kicker__sq" /> Parcours</p>
            <h2 className="programme__title">Programme</h2>

            {/* ---------- Quêtes annexes : tout ce qui n'est pas dans la chaîne ---------- */}
            <section className="sidequests" aria-labelledby="t-annexes">
              <p className="sidequests__kicker mono">
                <Icon name="unlock" size={13} /> Quêtes annexes
              </p>
              <h3 id="t-annexes" className="sidequests__titre">Hors chaîne causale</h3>
              <p className="sidequests__lead">
                À côté des huit salles, des parcours que nulle cause n'ouvre.
              </p>
              <ul className="sidequests__list">
                {QUETES_ANNEXES.map((q) => (
                  <li key={q.id}>
                    <a
                      href={q.href}
                      className={`sq ${q.externe ? 'sq--externe' : ''}`}
                      {...(q.externe ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      <span className="sq__ic"><Icon name={q.icone} size={22} /></span>
                      <span className="sq__txt">
                        <strong>
                          {q.titre}
                          {q.externe && (
                            <>
                              {' '}
                              <Icon name="external" size={13} />
                              <span className="sr-only"> (ouvre un autre site dans un nouvel onglet)</span>
                            </>
                          )}
                        </strong>
                        <span className="sq__meta mono">{q.meta}</span>
                        <span className="sq__desc">{q.desc}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <ol className="programme__list">
            {NODES.map((n, i) => {
              const done = isDone(n.id);
              const open = isUnlocked(n.id);
              return (
                <li key={n.id}>
                  <a
                    href={open ? `#/salle/${n.id}` : '#/frise'}
                    className={`prog ${done ? 'is-done' : ''} ${open ? '' : 'is-locked'}`}
                    aria-label={`${n.year}, ${n.title}${done ? ', terminée' : open ? ', ouverte' : ', verrouillée'}`}
                  >
                    <span className="prog__icon"><Icon name={NODE_ICON[n.id]} size={26} /></span>
                    <span className="prog__body">
                      <span className="prog__year mono">{n.year} · {STATUS_LABEL[n.status]}</span>
                      <span className="prog__title">{n.title}</span>
                      <span className="prog__meta">
                        {n.game.title}
                        {n.causes.length > 0 && <> · causée par {n.causes.map((c) => NODE_BY_ID[c].title).join(' + ')}</>}
                      </span>
                    </span>
                    <span className="prog__state">
                      {done ? <Icon name="check" stroke={3} /> : open ? <Icon name="arrowRight" /> : <Icon name="lock" />}
                    </span>
                    <span className="prog__num mono">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="container final-cta">
          <h2>À vous de jouer,<br />faites-nous rêver.</h2>
          <a href="#/frise" className="btn btn--gold">Ouvrir la frise <Icon name="arrowRight" /></a>
        </section>
      </main>
      <Footer />
    </>
  );
}
