/* Pripoli — AI chatbot widget */

const CALENDLY_URL = 'https://calendly.com/makelakonsta5/30min';

const SESSION_KEY  = 'pripoli_sid';
const TOKENS_KEY   = 'pripoli_tokens';
const DISABLED_KEY = 'pripoli_disabled';
const TOKEN_LIMIT  = 3000;

function getOrCreateSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) { id = crypto.randomUUID(); sessionStorage.setItem(SESSION_KEY, id); }
  return id;
}

function openCalendly() {
  if (window.Calendly) {
    window.Calendly.initPopupWidget({ url: CALENDLY_URL });
  } else {
    window.open(CALENDLY_URL, '_blank', 'noopener,noreferrer');
  }
}

// Show Calendly button when AI talks about spaces, bookings, or events
function shouldShowCalendly(text) {
  const lower = text.toLowerCase();
  const triggers = [
    'calendly', 'ajanvaraus', 'avaanpa', 'varaa', 'varauksen', 'varauksia',
    'tila', 'tiloja', 'tiloista', 'kabinetti', 'pääsali', 'neuvottelu',
    'kokous', 'kokouksen', 'tapahtuma', 'tapahtumat', 'seminaari',
    'yritysjuhla', 'yritystilaisuus', 'eerika', 'tilaisuus',
  ];
  return triggers.some(w => lower.includes(w));
}

function CalendlyButton() {
  return (
    <button className="chatbot-calendly-btn" onClick={openCalendly}>
      📅 Varaa aika Eeriikalta →
    </button>
  );
}

function TypingDots() {
  return (
    <div className="chatbot-msg chatbot-msg--assistant">
      <div className="chatbot-bubble chatbot-bubble--typing">
        <span /><span /><span />
      </div>
    </div>
  );
}

function Chatbot() {
  const [open, setOpen]             = React.useState(false);
  const [messages, setMessages]     = React.useState([]);
  const [input, setInput]           = React.useState('');
  const [loading, setLoading]       = React.useState(false);
  const [tokensUsed, setTokensUsed] = React.useState(
    () => parseInt(sessionStorage.getItem(TOKENS_KEY) || '0', 10)
  );
  const [disabled, setDisabled] = React.useState(
    () => sessionStorage.getItem(DISABLED_KEY) === '1'
  );

  const [sessionId] = React.useState(getOrCreateSessionId);
  const bottomRef   = React.useRef(null);
  const inputRef    = React.useRef(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Welcome message on first open
  React.useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: 'Hei, tervetuloa Ravintola Pripoliin! 👋\n\nOlen täällä auttamassa — voin kertoa tänään tarjolla olevasta lounaasta, tiloistamme kokouksille ja tapahtumille, tai auttaa varauksen kanssa.\n\nMiten voin olla avuksi?',
      }]);
    }
  }, [open]);

  // Auto-open Calendly when AI suggests it
  React.useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last?.role === 'assistant' && last.content.toLowerCase().includes('avaanpa ajanvarauksen')) {
      setTimeout(openCalendly, 800);
    }
  }, [messages]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading || disabled) return;

    const userMsg = { role: 'user', content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages, sessionId }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.tokensRemaining === 0) {
          setDisabled(true);
          sessionStorage.setItem(DISABLED_KEY, '1');
        }
        setMessages(m => [...m, { role: 'assistant', content: data.error || 'Jokin meni pieleen.' }]);
        return;
      }

      setMessages(m => [...m, { role: 'assistant', content: data.reply }]);
      setTokensUsed(data.tokensUsed);
      sessionStorage.setItem(TOKENS_KEY, String(data.tokensUsed));

      if (data.tokensRemaining <= 0) {
        setDisabled(true);
        sessionStorage.setItem(DISABLED_KEY, '1');
      }
    } catch {
      setMessages(m => [...m, {
        role: 'assistant',
        content: 'Verkkovirhe. Tarkista yhteytesi ja yritä uudelleen.',
      }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  const tokenPct = Math.min(100, (tokensUsed / TOKEN_LIMIT) * 100);
  const barColor = tokensUsed > 2700 ? '#e53e3e'
                 : tokensUsed > 2000 ? '#dd6b20'
                 : 'var(--accent)';

  return (
    <React.Fragment>
      <button
        className={"chatbot-fab" + (open ? " is-open" : "")}
        onClick={() => setOpen(o => !o)}
        aria-label={open ? "Sulje chat" : "Avaa AI-assistentti"}
        aria-expanded={open}
      >
        {open
          ? <span className="chatbot-fab-close">✕</span>
          : <span className="chatbot-fab-icon" role="img" aria-hidden="true">👨‍🍳</span>
        }
      </button>

      {open && (
        <div className="chatbot-panel" role="dialog" aria-label="Pripoli AI-assistentti" aria-modal="false">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar" role="img" aria-hidden="true">👨‍🍳</div>
              <div>
                <div className="chatbot-name">Pripoli Assistentti</div>
                <div className="chatbot-status">
                  <span className="chatbot-status-dot" />
                  Online — vastaan heti
                </div>
              </div>
            </div>
            <button className="chatbot-close" onClick={() => setOpen(false)} aria-label="Sulje chat">✕</button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages" aria-live="polite" aria-atomic="false">
            {messages.map((m, i) => (
              <div key={i} className={"chatbot-msg chatbot-msg--" + m.role}>
                <div className="chatbot-bubble">{m.content}</div>
                {m.role === 'assistant' && shouldShowCalendly(m.content) && (
                  <CalendlyButton />
                )}
              </div>
            ))}
            {loading && <TypingDots />}
            <div ref={bottomRef} />
          </div>

          {/* Token progress bar */}
          <div className="chatbot-tokens" aria-hidden="true" title={`${tokensUsed} / ${TOKEN_LIMIT} tokenia käytetty`}>
            <div className="chatbot-tokens-bar" style={{ width: tokenPct + '%', background: barColor }} />
          </div>

          {disabled ? (
            <div className="chatbot-limit-msg">
              Sessio on päättynyt.{' '}
              <button onClick={() => {
                sessionStorage.removeItem(SESSION_KEY);
                sessionStorage.removeItem(TOKENS_KEY);
                sessionStorage.removeItem(DISABLED_KEY);
                window.location.reload();
              }}>Aloita uusi sessio →</button>
            </div>
          ) : (
            <form className="chatbot-input-row" onSubmit={e => { e.preventDefault(); sendMessage(); }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Kysy lounaasta, tiloista tai varauksista…"
                disabled={loading || disabled}
                maxLength={500}
                aria-label="Kirjoita viesti"
                autoComplete="off"
              />
              <button type="submit" disabled={loading || disabled || !input.trim()} aria-label="Lähetä">→</button>
            </form>
          )}
        </div>
      )}
    </React.Fragment>
  );
}

window.Chatbot = Chatbot;
