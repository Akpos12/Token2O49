import React, { useEffect, useState } from 'react';
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { CITY_MAP, CitySlug, TICKET_TIERS } from './data';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TicketModal } from './components/TicketModal';
import { Home } from './pages/Home';
import { City } from './pages/City';
import { Speakers } from './pages/Speakers';
import { Agenda } from './pages/Agenda';
import { Partners } from './pages/Partners';
import { Legal } from './pages/Legal';

const CART_STORAGE_KEY = 'token2049_ticket_cart';

function isValidCity(value: string | undefined): value is CitySlug {
  return value === 'dubai' || value === 'singapore' || value === 'new-york';
}

function ScrollAndFocusManager({
  onCityDetect,
}: {
  onCityDetect: (city: CitySlug) => void;
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    const firstSegment = pathname.split('/').filter(Boolean)[0];
    if (isValidCity(firstSegment)) {
      onCityDetect(firstSegment);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    const frame = window.requestAnimationFrame(() => {
      const h1 = document.querySelector('main h1') as HTMLElement | null;
      if (h1) {
        if (!h1.hasAttribute('tabindex')) {
          h1.setAttribute('tabindex', '-1');
        }
        h1.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, onCityDetect]);

  return null;
}

function CityRoute({ onOpenTickets }: { onOpenTickets: () => void }) {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai" replace />;
  return <City city={CITY_MAP[city]} onOpenTickets={onOpenTickets} />;
}

function SpeakersRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/speakers" replace />;
  return <Speakers city={CITY_MAP[city]} />;
}

function AgendaRoute({ onOpenTickets }: { onOpenTickets: () => void }) {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/agenda" replace />;
  return <Agenda city={CITY_MAP[city]} onOpenTickets={onOpenTickets} />;
}

function PartnersRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/partners" replace />;
  return <Partners city={CITY_MAP[city]} />;
}

function AppShell() {
  const location = useLocation();
  const isPicker = location.pathname === '/';

  const [activeCity, setActiveCity] = useState<CitySlug>('dubai');
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch {
      // Ignore storage errors
    }
    return { 'early-bird': 1 };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const handleUpdateCart = (tierId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, Math.min(20, (prev[tierId] || 0) + delta));
      return { ...prev, [tierId]: nextQty };
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const ticketCount = TICKET_TIERS.reduce((sum, t) => sum + (cart[t.id] || 0), 0);

  return (
    <div className="page flex flex-col bg-[var(--frame)] text-[var(--ink-invert)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[var(--accent)] focus:text-white focus:rounded-[4px]"
      >
        Skip to main content
      </a>

      <ScrollAndFocusManager onCityDetect={setActiveCity} />

      {!isPicker && (
        <Header
          activeCity={activeCity}
          ticketCount={ticketCount}
          onOpenTickets={() => setTicketModalOpen(true)}
        />
      )}

      <main
        id="main-content"
        className="flex-1 w-full bg-[var(--canvas)] text-[var(--ink)]"
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/terms" element={<Legal variant="terms" />} />
          <Route path="/privacy" element={<Legal variant="privacy" />} />
          <Route
            path="/:city"
            element={<CityRoute onOpenTickets={() => setTicketModalOpen(true)} />}
          />
          <Route path="/:city/speakers" element={<SpeakersRoute />} />
          <Route
            path="/:city/agenda"
            element={<AgendaRoute onOpenTickets={() => setTicketModalOpen(true)} />}
          />
          <Route path="/:city/partners" element={<PartnersRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <TicketModal
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        city={CITY_MAP[activeCity]}
        cart={cart}
        onUpdateCart={handleUpdateCart}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
