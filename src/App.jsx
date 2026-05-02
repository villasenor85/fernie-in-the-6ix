import React, { useState, useEffect, useMemo } from 'react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [now, setNow] = useState(new Date());

  // ---- Cuenta regresiva ----
  // Vuelos en hora local de Guadalajara (CST, UTC-6)
  // Ida: 4 julio 14:10 GDL → 20:55 TOR | Regreso: 1 agosto 10:05 TOR → 13:25 GDL
  // Despegue ida en GDL: 4 julio 14:10 CST = 2026-07-04T20:10:00Z (UTC)
  // Aterrizaje regreso en GDL: 1 agosto 13:25 CST = 2026-08-01T19:25:00Z (UTC)
  const tripStart = new Date('2026-07-04T20:10:00Z');
  const tripEnd = new Date('2026-08-01T19:25:00Z');

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(t);
  }, []);

  const countdown = useMemo(() => {
    const diff = tripStart - now;
    if (diff <= 0) {
      const diffEnd = tripEnd - now;
      if (diffEnd > 0) {
        const days = Math.floor(diffEnd / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffEnd / (1000 * 60 * 60)) % 24);
        return { phase: 'during', days, hours, minutes: 0 };
      }
      return { phase: 'after', days: 0, hours: 0, minutes: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return { phase: 'before', days, hours, minutes };
  }, [now]);

  // ---- Dinero (conversor + gastos) ----
  const [rate, setRate] = useState(13.5); // 1 CAD = X MXN, editable
  const [expenses, setExpenses] = useState([]);
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Comida');
  const [expNote, setExpNote] = useState('');
  const [convertInput, setConvertInput] = useState('');
  const [convertDir, setConvertDir] = useState('CADtoMXN');
  const [favorites, setFavorites] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // ---- Persistencia (localStorage) ----
  // Carga inicial desde localStorage del navegador
  useEffect(() => {
    try {
      const saved = localStorage.getItem('fernie-data');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.expenses) setExpenses(data.expenses);
        if (data.rate) setRate(data.rate);
        if (data.favorites) setFavorites(data.favorites);
      }
    } catch (err) {
      // Primera vez o datos corruptos — todo OK
    } finally {
      setDataLoaded(true);
    }
  }, []);

  // Guarda automáticamente en cuanto cambia algo (después de la carga inicial)
  useEffect(() => {
    if (!dataLoaded) return;
    try {
      localStorage.setItem('fernie-data', JSON.stringify({
        expenses,
        rate,
        favorites,
      }));
    } catch (err) {
      console.error('Error guardando:', err);
    }
  }, [expenses, rate, favorites, dataLoaded]);

  const addExpense = () => {
    const amt = parseFloat(expAmount);
    if (!amt || amt <= 0) return;
    setExpenses([
      { id: Date.now(), amount: amt, category: expCategory, note: expNote, date: new Date().toISOString() },
      ...expenses,
    ]);
    setExpAmount('');
    setExpNote('');
  };

  const removeExpense = (id) => setExpenses(expenses.filter(e => e.id !== id));

  const totalCAD = expenses.reduce((s, e) => s + e.amount, 0);
  const totalMXN = totalCAD * rate;
  const dailyAvg = expenses.length > 0
    ? totalCAD / Math.max(1, new Set(expenses.map(e => e.date.slice(0, 10))).size)
    : 0;

  const convertedValue = useMemo(() => {
    const v = parseFloat(convertInput);
    if (!v || v < 0) return null;
    if (convertDir === 'CADtoMXN') return (v * rate).toFixed(2);
    return (v / rate).toFixed(2);
  }, [convertInput, convertDir, rate]);

  // ---- Frases en inglés ----
  const phrasesData = {
    'Restaurante': {
      icon: '☕',
      items: [
        { en: "Could I see the menu, please?", es: "¿Me podrías mostrar el menú, por favor?", pron: "cud ai si de menu, plis" },
        { en: "I'm allergic to peach skin.", es: "Soy alérgica a la piel del durazno.", pron: "aim alérlllic tu pich skin" },
        { en: "Does this have peach in it?", es: "¿Esto tiene durazno?", pron: "dos dis jav pich in it" },
        { en: "Can I get this without [ingredient]?", es: "¿Me lo puedes dar sin [ingrediente]?", pron: "can ai guet dis widáut" },
        { en: "I'll have the chicken sandwich, please.", es: "Quiero el sándwich de pollo, por favor.", pron: "ail jav de chíken sánduich, plis" },
        { en: "Can I get a refill?", es: "¿Me puedes rellenar la bebida?", pron: "can ai guet a rifíl" },
        { en: "Could I have the bill, please?", es: "¿Me traes la cuenta, por favor?", pron: "cud ai jav de bil, plis" },
        { en: "Is the tip included?", es: "¿La propina está incluida?", pron: "is de tip inclúdid" },
        { en: "To go, please.", es: "Para llevar, por favor.", pron: "tu góu, plis" },
        { en: "What do you recommend?", es: "¿Qué me recomiendas?", pron: "uat du yu recoménd" },
      ],
    },
    'Social / amigas': {
      icon: '✿',
      items: [
        { en: "Hi, I'm Fernanda — I'm from Mexico.", es: "Hola, soy Fernanda, soy de México.", pron: "jai, aim Fernanda, aim from Méxicou" },
        { en: "What's your name?", es: "¿Cómo te llamas?", pron: "uats yor néim" },
        { en: "Where are you from?", es: "¿De dónde eres?", pron: "uér ar yu from" },
        { en: "How long have you been here?", es: "¿Cuánto tiempo llevas aquí?", pron: "jau long jav yu bin jir" },
        { en: "Wanna grab a coffee later?", es: "¿Quieres ir por un café después?", pron: "uána grab a cófi léiter" },
        { en: "What are you up to tonight?", es: "¿Qué vas a hacer esta noche?", pron: "uat ar yu ap tu tunáit" },
        { en: "That's so cool!", es: "¡Qué padre!", pron: "dats so kul" },
        { en: "Can I get your Insta?", es: "¿Me pasas tu Insta?", pron: "can ai guet yor ínsta" },
        { en: "I love your outfit!", es: "¡Me encanta tu outfit!", pron: "ai lov yor áutfit" },
        { en: "Same! Me too.", es: "¡Igual! Yo también.", pron: "séim, mi tu" },
        { en: "No worries.", es: "No te preocupes / no hay problema.", pron: "no uórris" },
        { en: "Let's hang out this weekend.", es: "Salgamos este fin.", pron: "lets jang áut dis uíkend" },
      ],
    },
    'Escuela': {
      icon: '✎',
      items: [
        { en: "Could you repeat that, please?", es: "¿Puedes repetir, por favor?", pron: "cud yu ripít dat, plis" },
        { en: "Sorry, I didn't catch that.", es: "Perdón, no entendí.", pron: "sorri, ai didnt catch dat" },
        { en: "Could you speak a little slower?", es: "¿Podrías hablar más despacio?", pron: "cud yu spik a lítel slóuer" },
        { en: "How do you say ___ in English?", es: "¿Cómo se dice ___ en inglés?", pron: "jau du yu sei ___ in ínglish" },
        { en: "What does ___ mean?", es: "¿Qué significa ___?", pron: "uat dos ___ min" },
        { en: "I have a question.", es: "Tengo una pregunta.", pron: "ai jav a cuéschon" },
        { en: "I don't understand.", es: "No entiendo.", pron: "ai dont anderstánd" },
        { en: "Can you write that down?", es: "¿Lo puedes escribir?", pron: "can yu ráit dat dáun" },
        { en: "I'm not sure, but I think...", es: "No estoy segura, pero creo que...", pron: "aim not shur, bot ai zink" },
        { en: "Got it!", es: "¡Ya entendí!", pron: "got it" },
      ],
    },
    'Slang canadiense': {
      icon: '✦',
      items: [
        { en: "Eh?", es: "¿No? / ¿Verdad? — muletilla canadiense ultra clásica al final de frases.", pron: "ei" },
        { en: "The 6ix", es: "Apodo de Toronto (popularizado por Drake). 'I'm in the 6ix' = estoy en Toronto.", pron: "de six" },
        { en: "Toonie / Loonie", es: "Toonie = moneda de $2 CAD. Loonie = moneda de $1 CAD.", pron: "túni / lúni" },
        { en: "Double-double", es: "Café de Tim Hortons con 2 cremas y 2 azúcares. Pídelo así.", pron: "dóbol dóbol" },
        { en: "Timmies", es: "Apodo cariñoso de Tim Hortons (la cadena de café canadiense por excelencia).", pron: "tímis" },
        { en: "Washroom", es: "Baño (en Canadá NO se dice 'bathroom' tan seguido).", pron: "uósh-rum" },
        { en: "Pop", es: "Refresco (no 'soda').", pron: "pop" },
        { en: "Beauty!", es: "¡Genial! ¡Qué bueno! — slang canadiense.", pron: "biúti" },
        { en: "Keener", es: "Persona muy entusiasta o nerd con algo (no es ofensivo).", pron: "kíner" },
        { en: "Mad love / lowkey / ngl", es: "Slang juvenil general: 'mad love' = mucho cariño, 'lowkey' = la verdad / sin que se note, 'ngl' (not gonna lie) = no voy a mentir.", pron: "mad lov / lóu-ki / en-yi-el" },
        { en: "It's giving ___", es: "'Da vibras de ___' — uso juvenil. Ej: 'It's giving main character.'", pron: "its guíving" },
        { en: "Slay", es: "Lo hiciste increíble / arrasaste.", pron: "sléi" },
      ],
    },
    'Eventos (Blue Jays, CN Tower)': {
      icon: '⚾',
      items: [
        { en: "Where's my seat?", es: "¿Dónde está mi asiento?", pron: "uérs mai sit" },
        { en: "Section ___, row ___, seat ___.", es: "Sección ___, fila ___, asiento ___.", pron: "sékshon, róu, sit" },
        { en: "Where's the nearest washroom?", es: "¿Dónde está el baño más cercano?", pron: "uérs de nírest uósh-rum" },
        { en: "Can I get a hot dog and a Coke?", es: "¿Me das un hot dog y una Coca?", pron: "can ai guet a jat dog and a kóuk" },
        { en: "How much is this?", es: "¿Cuánto cuesta?", pron: "jau moch is dis" },
        { en: "Is the EdgeWalk available today?", es: "¿Está disponible el EdgeWalk hoy? (la caminata en la orilla del CN Tower)", pron: "is di edch-uok avéilabol tudéi" },
        { en: "Can you take a picture of us?", es: "¿Nos puedes tomar una foto?", pron: "can yu téik a píkchur of os" },
        { en: "Go Jays Go!", es: "¡Vamos Jays! — el grito oficial.", pron: "góu yéis góu" },
        { en: "What inning is it?", es: "¿En qué entrada vamos?", pron: "uat íning is it" },
        { en: "Is there an elevator to the top?", es: "¿Hay elevador para subir hasta arriba?", pron: "is der an élevéitor tu de top" },
        { en: "Where do we exit?", es: "¿Por dónde salimos?", pron: "uér du ui éksit" },
      ],
    },
  };

  const [phraseCat, setPhraseCat] = useState('Restaurante');
  const [phraseSearch, setPhraseSearch] = useState('');

  const filteredPhrases = useMemo(() => {
    const items = phrasesData[phraseCat].items;
    if (!phraseSearch.trim()) return items;
    const q = phraseSearch.toLowerCase();
    return items.filter(p =>
      p.en.toLowerCase().includes(q) ||
      p.es.toLowerCase().includes(q)
    );
  }, [phraseCat, phraseSearch]);

  const toggleFav = (en) => {
    setFavorites(favorites.includes(en) ? favorites.filter(f => f !== en) : [...favorites, en]);
  };

  // ---- Música ----
  const playlistsByMoment = [
    {
      moment: 'Mañanas rumbo al campamento',
      vibe: 'Energía suave para empezar el día',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0UrRvztWcAU',
      label: 'Morning Commute',
    },
    {
      moment: 'Tardes explorando Toronto',
      vibe: 'Caminar la ciudad con buena vibra',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4dyzvuaRJ0n',
      label: 'mint',
    },
    {
      moment: 'Noches en la residencia',
      vibe: 'Chill para platicar o relajarse',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DWVV27DiNWxkR',
      label: 'Bedroom Pop',
    },
    {
      moment: 'Día de Blue Jays',
      vibe: 'Hype de estadio',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4eRPd9frC1m',
      label: 'Stadium Anthems',
    },
    {
      moment: 'Practicando hip hop',
      vibe: 'Para bailar o calentar',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd',
      label: 'RapCaviar',
    },
    {
      moment: 'Cuando extrañes casa',
      vibe: 'Ranchero, balada, lo nuestro',
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX905zIRtblN3',
      label: 'Viva Latino Classics',
    },
  ];

  const canadianArtists = [
    { name: 'Drake', note: 'Toronto puro. "The 6ix" se lo debes a él.' },
    { name: 'The Weeknd', note: 'También de Toronto. Vibes nocturnas.' },
    { name: 'Justin Bieber', note: 'Canadiense de Stratford, Ontario.' },
    { name: 'PARTYNEXTDOOR', note: 'R&B suave, perfecto para tardes.' },
    { name: 'Shawn Mendes', note: 'De Pickering, justo afuera de Toronto.' },
    { name: 'Daniel Caesar', note: 'R&B aesthetic, muy Toronto.' },
    { name: 'Tate McRae', note: 'Pop-dance canadiense, bailable.' },
    { name: 'Charlotte Cardin', note: 'Indie-pop bilingüe (inglés/francés).' },
  ];

  const yourFavorites = [
    { name: 'Kali Uchis', note: 'Tu favorita. Pon "Moonlight" caminando por Queen Street.' },
    { name: 'Luis Miguel', note: 'Para los días que extrañes México.' },
  ];

  // ---- Estilos ----
  const styles = {
    app: {
      fontFamily: "'Outfit', -apple-system, sans-serif",
      background: 'linear-gradient(180deg, #FBF6F0 0%, #F5EBE0 100%)',
      minHeight: '100vh',
      color: '#3D2817',
      paddingBottom: '90px',
    },
  };

  // ---- Render helpers ----
  const TabButton = ({ id, icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        flex: 1,
        background: 'none',
        border: 'none',
        padding: '10px 4px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '3px',
        color: activeTab === id ? '#C84B4B' : '#9C8478',
        transition: 'all 0.3s',
      }}
    >
      <span style={{ fontSize: '20px' }}>{icon}</span>
      <span style={{ fontSize: '10px', fontWeight: activeTab === id ? 600 : 400, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{label}</span>
    </button>
  );

  return (
    <div style={styles.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Outfit:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        .fade-in { animation: fadeIn 0.5s ease-out; }
        .star-pulse { animation: shimmer 2s ease-in-out infinite; }
        button:active { transform: scale(0.97); }
        input:focus, select:focus, textarea:focus { outline: 2px solid #C84B4B; outline-offset: 2px; }
      `}</style>

      {/* HEADER */}
      <header style={{ padding: '32px 24px 16px', textAlign: 'center', position: 'relative' }}>
        <div style={{ fontSize: '11px', letterSpacing: '4px', color: '#C84B4B', fontWeight: 500, marginBottom: '6px' }}>
          ✦ JULY 2026 ✦
        </div>
        <h1 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 400,
          fontStyle: 'italic',
          fontSize: '38px',
          margin: '0',
          color: '#3D2817',
          letterSpacing: '-0.5px',
        }}>
          Fernie <span style={{ color: '#C84B4B' }}>in the 6ix</span>
        </h1>
        <div style={{ fontSize: '11px', letterSpacing: '2px', color: '#9C8478', marginTop: '6px' }}>
          a toronto summer companion
        </div>
      </header>

      {/* CONTENT */}
      <main style={{ padding: '0 20px', maxWidth: '600px', margin: '0 auto' }}>
        {activeTab === 'home' && <HomeView countdown={countdown} setActiveTab={setActiveTab} />}
        {activeTab === 'phrases' && (
          <PhrasesView
            data={phrasesData}
            cat={phraseCat}
            setCat={setPhraseCat}
            search={phraseSearch}
            setSearch={setPhraseSearch}
            filtered={filteredPhrases}
            favorites={favorites}
            toggleFav={toggleFav}
          />
        )}
        {activeTab === 'music' && (
          <MusicView playlists={playlistsByMoment} canadian={canadianArtists} yours={yourFavorites} />
        )}
        {activeTab === 'money' && (
          <MoneyView
            rate={rate} setRate={setRate}
            convertInput={convertInput} setConvertInput={setConvertInput}
            convertDir={convertDir} setConvertDir={setConvertDir}
            convertedValue={convertedValue}
            expAmount={expAmount} setExpAmount={setExpAmount}
            expCategory={expCategory} setExpCategory={setExpCategory}
            expNote={expNote} setExpNote={setExpNote}
            addExpense={addExpense}
            expenses={expenses} removeExpense={removeExpense}
            totalCAD={totalCAD} totalMXN={totalMXN} dailyAvg={dailyAvg}
          />
        )}
      </main>

      {/* BOTTOM NAV */}
      <nav style={{
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        background: 'rgba(251, 246, 240, 0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid #E8D5C4',
        display: 'flex',
        zIndex: 100,
      }}>
        <TabButton id="home" icon="✦" label="Home" />
        <TabButton id="phrases" icon="✎" label="Phrases" />
        <TabButton id="music" icon="♫" label="Music" />
        <TabButton id="money" icon="$" label="Money" />
      </nav>
    </div>
  );
}

// ============== HOME VIEW (cuenta regresiva + welcome) ==============
function HomeView({ countdown, setActiveTab }) {
  return (
    <div className="fade-in">
      {/* Cuenta regresiva */}
      <div style={{
        background: 'linear-gradient(135deg, #FFF 0%, #FDF2EC 100%)',
        borderRadius: '20px',
        padding: '32px 24px',
        marginTop: '12px',
        marginBottom: '20px',
        boxShadow: '0 4px 24px rgba(200, 75, 75, 0.08)',
        border: '1px solid #F5E1D2',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '10px', letterSpacing: '3px', color: '#9C8478', marginBottom: '12px' }}>
          {countdown.phase === 'before' && 'COUNTDOWN TO TAKEOFF ✈'}
          {countdown.phase === 'during' && 'CURRENTLY IN TORONTO ✦'}
          {countdown.phase === 'after' && 'TORONTO ERA, COMPLETE ✦'}
        </div>

        {countdown.phase === 'before' && (
          <>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: '72px',
              fontWeight: 300,
              color: '#C84B4B',
              lineHeight: 1,
              marginBottom: '8px',
            }}>
              {countdown.days}
            </div>
            <div style={{ fontSize: '13px', letterSpacing: '2px', color: '#3D2817', marginBottom: '14px' }}>
              {countdown.days === 1 ? 'DAY TO GO' : 'DAYS TO GO'}
            </div>
            <div style={{ fontSize: '12px', color: '#9C8478', fontStyle: 'italic' }}>
              {countdown.hours}h · {countdown.minutes}min
            </div>
          </>
        )}

        {countdown.phase === 'during' && (
          <>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: '60px',
              fontWeight: 300,
              color: '#C84B4B',
              lineHeight: 1,
            }}>
              {countdown.days}
            </div>
            <div style={{ fontSize: '13px', letterSpacing: '2px', color: '#3D2817', marginTop: '8px' }}>
              {countdown.days === 1 ? 'DAY UNTIL HOME' : 'DAYS UNTIL HOME'}
            </div>
            <div style={{ fontSize: '11px', color: '#9C8478', marginTop: '6px', fontStyle: 'italic' }}>
              + {countdown.hours}h
            </div>
            <div style={{ marginTop: '14px', fontSize: '13px', fontStyle: 'italic', color: '#3D2817' }}>
              "Make it count, Fernie ✦"
            </div>
          </>
        )}

        {countdown.phase === 'after' && (
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '24px',
            color: '#3D2817',
            padding: '20px 0',
          }}>
            "What a summer."
          </div>
        )}
      </div>

      {/* Vuelos */}
      <div style={{ marginBottom: '20px' }}>
        <SectionTitle>flight info</SectionTitle>
        <FlightCard
          direction="OUTBOUND ✈"
          airline="Air Canada"
          date="July 4, 2026"
          fromCity="Guadalajara"
          fromCode="GDL"
          fromTime="14:10"
          toCity="Toronto"
          toCode="YYZ"
          toTime="20:55"
          duration="4h 45min · directo"
        />
        <FlightCard
          direction="RETURN ✈"
          airline="Air Canada"
          date="August 1, 2026"
          fromCity="Toronto"
          fromCode="YYZ"
          fromTime="10:05"
          toCity="Guadalajara"
          toCode="GDL"
          toTime="13:25"
          duration="5h 20min · directo"
        />
      </div>

      {/* Schedule */}
      <div style={{ marginBottom: '20px' }}>
        <SectionTitle>camp schedule</SectionTitle>
        <DateCard label="Mornings" date="8 AM – 1 PM" detail="Classes & camp activities" />
        <DateCard label="Afternoons" date="Organized by school" detail="Group activities" />
      </div>

      {/* Quick access */}
      <div style={{ marginBottom: '24px' }}>
        <SectionTitle>quick access</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <QuickCard onClick={() => setActiveTab('phrases')} label="Phrases" emoji="✎" desc="English helpers" />
          <QuickCard onClick={() => setActiveTab('music')} label="Music" emoji="♫" desc="Vibes & playlists" />
          <QuickCard onClick={() => setActiveTab('money')} label="Money" emoji="$" desc="CAD ↔ MXN" />
          <QuickCard onClick={() => setActiveTab('money')} label="Expenses" emoji="◊" desc="Track it" />
        </div>
      </div>

      {/* Pequeño footer aesthetic */}
      <div style={{
        textAlign: 'center',
        padding: '20px 0 30px',
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: 'italic',
        fontSize: '14px',
        color: '#9C8478',
      }}>
        ✦ for Fer, with love ✦
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontSize: '10px',
      letterSpacing: '3px',
      color: '#9C8478',
      marginBottom: '12px',
      textTransform: 'uppercase',
    }}>
      ✦ {children}
    </div>
  );
}

function DateCard({ label, date, detail }) {
  return (
    <div style={{
      background: '#FFF',
      borderRadius: '14px',
      padding: '14px 18px',
      marginBottom: '8px',
      border: '1px solid #F5E1D2',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <div>
        <div style={{ fontSize: '10px', letterSpacing: '1.5px', color: '#9C8478', textTransform: 'uppercase' }}>{label}</div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', fontStyle: 'italic', color: '#3D2817', marginTop: '2px' }}>{date}</div>
      </div>
      <div style={{ fontSize: '11px', color: '#9C8478', textAlign: 'right', maxWidth: '120px' }}>{detail}</div>
    </div>
  );
}

function FlightCard({ direction, airline, date, fromCity, fromCode, fromTime, toCity, toCode, toTime, duration }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFF 0%, #FDF2EC 100%)',
      borderRadius: '14px',
      padding: '16px 18px',
      marginBottom: '10px',
      border: '1px solid #F5E1D2',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '14px',
      }}>
        <div style={{
          fontSize: '10px',
          letterSpacing: '2px',
          color: '#C84B4B',
          fontWeight: 600,
        }}>
          {direction}
        </div>
        <div style={{ fontSize: '11px', color: '#9C8478' }}>
          {airline} · {date}
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
      }}>
        {/* From */}
        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '32px',
            fontWeight: 500,
            color: '#3D2817',
            lineHeight: 1,
            letterSpacing: '1px',
          }}>
            {fromCode}
          </div>
          <div style={{ fontSize: '10px', color: '#9C8478', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            {fromCity}
          </div>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '20px',
            color: '#C84B4B',
            marginTop: '6px',
          }}>
            {fromTime}
          </div>
        </div>

        {/* Avión */}
        <div style={{
          flex: '0 0 auto',
          color: '#C84B4B',
          fontSize: '14px',
          textAlign: 'center',
          padding: '0 4px',
        }}>
          ✈
          <div style={{
            borderTop: '1px dashed #E8D5C4',
            width: '40px',
            marginTop: '4px',
          }} />
        </div>

        {/* To */}
        <div style={{ flex: 1, textAlign: 'right' }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '32px',
            fontWeight: 500,
            color: '#3D2817',
            lineHeight: 1,
            letterSpacing: '1px',
          }}>
            {toCode}
          </div>
          <div style={{ fontSize: '10px', color: '#9C8478', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            {toCity}
          </div>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '20px',
            color: '#C84B4B',
            marginTop: '6px',
          }}>
            {toTime}
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '12px',
        paddingTop: '10px',
        borderTop: '1px solid #F5E1D2',
        fontSize: '11px',
        color: '#9C8478',
        textAlign: 'center',
        fontStyle: 'italic',
      }}>
        {duration}
      </div>
    </div>
  );
}

function QuickCard({ onClick, label, emoji, desc }) {
  return (
    <button onClick={onClick} style={{
      background: '#FFF',
      border: '1px solid #F5E1D2',
      borderRadius: '14px',
      padding: '16px 14px',
      textAlign: 'left',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontFamily: "'Outfit', sans-serif",
    }}>
      <div style={{ fontSize: '22px', color: '#C84B4B', marginBottom: '6px' }}>{emoji}</div>
      <div style={{ fontWeight: 600, fontSize: '14px', color: '#3D2817' }}>{label}</div>
      <div style={{ fontSize: '11px', color: '#9C8478', marginTop: '2px' }}>{desc}</div>
    </button>
  );
}

// ============== PHRASES VIEW ==============
function PhrasesView({ data, cat, setCat, search, setSearch, filtered, favorites, toggleFav }) {
  return (
    <div className="fade-in">
      <SectionHeader title="English Phrases" subtitle="útiles de verdad, no traducción literal" />

      <input
        type="text"
        placeholder="Search a phrase..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: '12px',
          border: '1px solid #E8D5C4',
          background: '#FFF',
          fontSize: '14px',
          fontFamily: "'Outfit', sans-serif",
          marginBottom: '16px',
          color: '#3D2817',
        }}
      />

      {/* Categorías */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '16px', paddingBottom: '4px' }}>
        {Object.keys(data).map(c => (
          <button key={c} onClick={() => setCat(c)} style={{
            flexShrink: 0,
            padding: '8px 14px',
            borderRadius: '20px',
            border: cat === c ? '1px solid #C84B4B' : '1px solid #E8D5C4',
            background: cat === c ? '#C84B4B' : '#FFF',
            color: cat === c ? '#FFF' : '#3D2817',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: "'Outfit', sans-serif",
            letterSpacing: '0.5px',
          }}>
            {data[c].icon} {c}
          </button>
        ))}
      </div>

      {/* Frases */}
      <div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9C8478', fontStyle: 'italic' }}>
            No phrases found ✦
          </div>
        ) : filtered.map((p, i) => (
          <PhraseCard key={p.en} phrase={p} isFav={favorites.includes(p.en)} onFav={() => toggleFav(p.en)} />
        ))}
      </div>

      {/* Tip footer */}
      <div style={{
        marginTop: '20px',
        padding: '14px 16px',
        background: 'rgba(200, 75, 75, 0.06)',
        borderRadius: '12px',
        fontSize: '12px',
        color: '#3D2817',
        lineHeight: 1.5,
      }}>
        <strong style={{ color: '#C84B4B' }}>tip ✦</strong> La pronunciación es aproximada en español. Si una frase muy específica te falla, pregúntale a Claude en otra pestaña — es tu plan B.
      </div>
    </div>
  );
}

function PhraseCard({ phrase, isFav, onFav }) {
  const [showPron, setShowPron] = useState(false);
  return (
    <div style={{
      background: '#FFF',
      borderRadius: '14px',
      padding: '16px 18px',
      marginBottom: '10px',
      border: '1px solid #F5E1D2',
      position: 'relative',
    }}>
      <button onClick={onFav} style={{
        position: 'absolute',
        top: '14px',
        right: '14px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '18px',
        color: isFav ? '#C84B4B' : '#E8D5C4',
        padding: 0,
      }}>
        {isFav ? '★' : '☆'}
      </button>

      <div style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: '20px',
        fontStyle: 'italic',
        color: '#3D2817',
        marginRight: '30px',
        marginBottom: '6px',
        lineHeight: 1.3,
      }}>
        "{phrase.en}"
      </div>
      <div style={{ fontSize: '13px', color: '#7A5C4A', marginBottom: '8px', lineHeight: 1.4 }}>
        {phrase.es}
      </div>
      <button onClick={() => setShowPron(!showPron)} style={{
        background: 'none',
        border: 'none',
        color: '#C84B4B',
        fontSize: '11px',
        letterSpacing: '1px',
        cursor: 'pointer',
        padding: 0,
        textTransform: 'uppercase',
        fontFamily: "'Outfit', sans-serif",
      }}>
        {showPron ? '− hide pronunciation' : '+ pronunciation'}
      </button>
      {showPron && (
        <div style={{
          marginTop: '8px',
          padding: '8px 12px',
          background: '#FDF2EC',
          borderRadius: '8px',
          fontSize: '12px',
          fontStyle: 'italic',
          color: '#7A5C4A',
        }}>
          🗣 {phrase.pron}
        </div>
      )}
    </div>
  );
}

// ============== MUSIC VIEW ==============
function MusicView({ playlists, canadian, yours }) {
  return (
    <div className="fade-in">
      <SectionHeader title="Music & Vibes" subtitle="banda sonora para 4 semanas" />

      <SectionTitle>by moment</SectionTitle>
      {playlists.map((p, i) => (
        <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" style={{
          display: 'block',
          background: '#FFF',
          borderRadius: '14px',
          padding: '16px 18px',
          marginBottom: '10px',
          border: '1px solid #F5E1D2',
          textDecoration: 'none',
          color: 'inherit',
        }}>
          <div style={{ fontSize: '10px', letterSpacing: '1.5px', color: '#C84B4B', textTransform: 'uppercase', marginBottom: '4px' }}>
            ♫ {p.label}
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '20px', fontStyle: 'italic', color: '#3D2817' }}>
            {p.moment}
          </div>
          <div style={{ fontSize: '12px', color: '#9C8478', marginTop: '4px' }}>
            {p.vibe} <span style={{ color: '#C84B4B', marginLeft: '6px' }}>→ open in Spotify</span>
          </div>
        </a>
      ))}

      <div style={{ marginTop: '24px' }}>
        <SectionTitle>canadian artists to discover</SectionTitle>
        {canadian.map((a, i) => (
          <ArtistCard key={i} artist={a} accent={false} />
        ))}
      </div>

      <div style={{ marginTop: '24px' }}>
        <SectionTitle>your favorites</SectionTitle>
        {yours.map((a, i) => (
          <ArtistCard key={i} artist={a} accent={true} />
        ))}
      </div>

      <div style={{ height: '20px' }} />
    </div>
  );
}

function ArtistCard({ artist, accent }) {
  return (
    <div style={{
      background: accent ? 'linear-gradient(135deg, #FFF 0%, #FDF2EC 100%)' : '#FFF',
      borderRadius: '12px',
      padding: '12px 16px',
      marginBottom: '8px',
      border: accent ? '1px solid #F5C9B8' : '1px solid #F5E1D2',
    }}>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '17px', fontStyle: 'italic', color: '#3D2817' }}>
        {artist.name}
      </div>
      <div style={{ fontSize: '11px', color: '#9C8478', marginTop: '2px', lineHeight: 1.4 }}>
        {artist.note}
      </div>
    </div>
  );
}

// ============== MONEY VIEW ==============
function MoneyView({
  rate, setRate,
  convertInput, setConvertInput, convertDir, setConvertDir, convertedValue,
  expAmount, setExpAmount, expCategory, setExpCategory, expNote, setExpNote, addExpense,
  expenses, removeExpense, totalCAD, totalMXN, dailyAvg,
}) {
  const categories = ['Comida', 'Compras', 'Transporte', 'Entretenimiento', 'Souvenirs', 'Otro'];

  return (
    <div className="fade-in">
      <SectionHeader title="Money" subtitle="conversor + control de gastos" />

      {/* Rate */}
      <div style={{
        background: '#FFF',
        borderRadius: '14px',
        padding: '14px 18px',
        marginBottom: '14px',
        border: '1px solid #F5E1D2',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '10px', letterSpacing: '1.5px', color: '#9C8478', textTransform: 'uppercase' }}>Tipo de cambio</div>
          <div style={{ fontSize: '13px', color: '#3D2817', marginTop: '2px' }}>1 CAD = </div>
        </div>
        <input
          type="number"
          value={rate}
          step="0.01"
          onChange={e => setRate(parseFloat(e.target.value) || 0)}
          style={{
            width: '100px',
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid #E8D5C4',
            background: '#FDF2EC',
            fontSize: '15px',
            fontWeight: 600,
            textAlign: 'right',
            color: '#C84B4B',
            fontFamily: "'Outfit', sans-serif",
          }}
        />
        <div style={{ fontSize: '13px', color: '#3D2817', marginLeft: '6px' }}>MXN</div>
      </div>

      {/* Conversor */}
      <div style={{
        background: 'linear-gradient(135deg, #FFF 0%, #FDF2EC 100%)',
        borderRadius: '14px',
        padding: '18px',
        marginBottom: '20px',
        border: '1px solid #F5E1D2',
      }}>
        <SectionTitle>convert</SectionTitle>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <button onClick={() => setConvertDir('CADtoMXN')} style={dirBtn(convertDir === 'CADtoMXN')}>CAD → MXN</button>
          <button onClick={() => setConvertDir('MXNtoCAD')} style={dirBtn(convertDir === 'MXNtoCAD')}>MXN → CAD</button>
        </div>
        <input
          type="number"
          placeholder={convertDir === 'CADtoMXN' ? 'Cantidad en CAD' : 'Cantidad en MXN'}
          value={convertInput}
          onChange={e => setConvertInput(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: '10px',
            border: '1px solid #E8D5C4',
            fontSize: '15px',
            fontFamily: "'Outfit', sans-serif",
            background: '#FFF',
          }}
        />
        {convertedValue && (
          <div style={{
            marginTop: '12px',
            textAlign: 'center',
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '28px',
            color: '#C84B4B',
          }}>
            = {convertedValue} {convertDir === 'CADtoMXN' ? 'MXN' : 'CAD'}
          </div>
        )}
      </div>

      {/* Resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
        <StatCard label="Total CAD" value={`$${totalCAD.toFixed(2)}`} />
        <StatCard label="Total MXN" value={`$${totalMXN.toFixed(0)}`} accent />
        <StatCard label="Promedio/día" value={`$${dailyAvg.toFixed(2)}`} sub="CAD" />
      </div>

      {/* Add expense */}
      <div style={{ background: '#FFF', borderRadius: '14px', padding: '18px', marginBottom: '16px', border: '1px solid #F5E1D2' }}>
        <SectionTitle>add expense</SectionTitle>
        <input
          type="number"
          placeholder="Monto en CAD"
          value={expAmount}
          onChange={e => setExpAmount(e.target.value)}
          style={inputStyle}
        />
        <select value={expCategory} onChange={e => setExpCategory(e.target.value)} style={{ ...inputStyle, marginTop: '8px' }}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <input
          type="text"
          placeholder="Nota (opcional)"
          value={expNote}
          onChange={e => setExpNote(e.target.value)}
          style={{ ...inputStyle, marginTop: '8px' }}
        />
        <button onClick={addExpense} style={{
          width: '100%',
          marginTop: '12px',
          padding: '12px',
          background: '#C84B4B',
          color: '#FFF',
          border: 'none',
          borderRadius: '10px',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '1px',
          cursor: 'pointer',
          textTransform: 'uppercase',
          fontFamily: "'Outfit', sans-serif",
        }}>
          + Add
        </button>
      </div>

      {/* Expense list */}
      <div>
        <SectionTitle>recent</SectionTitle>
        {expenses.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '30px 20px',
            color: '#9C8478',
            fontStyle: 'italic',
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '15px',
          }}>
            ✦ No expenses yet ✦
          </div>
        ) : expenses.map(e => (
          <div key={e.id} style={{
            background: '#FFF',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '8px',
            border: '1px solid #F5E1D2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#3D2817' }}>
                ${e.amount.toFixed(2)} CAD <span style={{ color: '#9C8478', fontWeight: 400, fontSize: '12px' }}>· ${(e.amount * rate).toFixed(0)} MXN</span>
              </div>
              <div style={{ fontSize: '11px', color: '#9C8478', marginTop: '2px' }}>
                {e.category}{e.note ? ` · ${e.note}` : ''} · {new Date(e.date).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
              </div>
            </div>
            <button onClick={() => removeExpense(e.id)} style={{
              background: 'none',
              border: 'none',
              color: '#C84B4B',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '4px 8px',
            }}>×</button>
          </div>
        ))}
      </div>

      <div style={{ height: '20px' }} />
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: accent ? 'linear-gradient(135deg, #C84B4B 0%, #A33838 100%)' : '#FFF',
      borderRadius: '12px',
      padding: '12px',
      border: accent ? 'none' : '1px solid #F5E1D2',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '9px', letterSpacing: '1px', color: accent ? 'rgba(255,255,255,0.8)' : '#9C8478', textTransform: 'uppercase', marginBottom: '4px' }}>
        {label}
      </div>
      <div style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: 'italic',
        fontSize: '20px',
        color: accent ? '#FFF' : '#3D2817',
        lineHeight: 1,
      }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: '9px', color: accent ? 'rgba(255,255,255,0.7)' : '#9C8478', marginTop: '2px' }}>{sub}</div>}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '10px',
  border: '1px solid #E8D5C4',
  fontSize: '14px',
  fontFamily: "'Outfit', sans-serif",
  background: '#FDF2EC',
  color: '#3D2817',
  boxSizing: 'border-box',
};

const dirBtn = (active) => ({
  flex: 1,
  padding: '8px 10px',
  borderRadius: '8px',
  border: active ? '1px solid #C84B4B' : '1px solid #E8D5C4',
  background: active ? '#C84B4B' : '#FFF',
  color: active ? '#FFF' : '#3D2817',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.5px',
  cursor: 'pointer',
  fontFamily: "'Outfit', sans-serif",
});

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginTop: '12px', marginBottom: '20px', textAlign: 'center' }}>
      <h2 style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: '32px',
        color: '#3D2817',
        margin: 0,
      }}>
        {title}
      </h2>
      <div style={{ fontSize: '11px', color: '#9C8478', letterSpacing: '1.5px', marginTop: '4px' }}>
        {subtitle}
      </div>
    </div>
  );
}
