import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { CITY_MAP, CITY_TICKET_TIERS, CitySlug } from './data';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { DubaiPage } from './pages/DubaiPage';
import { Speakers } from './pages/Speakers';
import { Agenda } from './pages/Agenda';
import { Partners } from './pages/Partners';
import { Tickets } from './pages/Tickets';
import { Legal } from './pages/Legal';
import { InfoPage } from './pages/InfoPage';
import { Pay } from './pages/Pay';
import { PaymentLinks } from './pages/PaymentLinks';
import { ControlRoom } from './pages/ControlRoom';
import { TicketPass } from './pages/TicketPass';
import { PaymentoReturn } from './pages/PaymentoReturn';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { recordSiteVisit } from './services/controlRoomService';

const CART_STORAGE_KEY = 'token2049_ticket_carts_v2';

type CartByCity = Record<CitySlug, Record<string, number>>;

const DEFAULT_CART_BY_CITY: CartByCity = {
  dubai: { 'super-early-bird': 1 },
  'new-york': { 'super-early-bird': 1 },
  singapore: { 'super-early-bird': 1 },
};

function isValidCity(value: string | undefined): value is CitySlug {
  return value === 'dubai' || value === 'singapore' || value === 'new-york';
}

function ScrollAndFocusManager({
  onCityDetect,
}: {
  onCityDetect: (city: CitySlug) => void;
}) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const firstSegment = pathname.split('/').filter(Boolean)[0];
    if (isValidCity(firstSegment)) {
      onCityDetect(firstSegment);
    }

    void recordSiteVisit(pathname);

    if (hash) {
      const id = hash.replace(/^#/, '');
      const frame = window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
      return () => window.cancelAnimationFrame(frame);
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
  }, [pathname, hash, onCityDetect]);

  return null;
}

function CityRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai" replace />;
  return <DubaiPage slug={city} />;
}

function SpeakersRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/speakers" replace />;
  return <Speakers city={CITY_MAP[city]} />;
}

function AgendaRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/agenda" replace />;
  return <Agenda city={CITY_MAP[city]} />;
}

function PartnersRoute() {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/partners" replace />;
  return <Partners city={CITY_MAP[city]} />;
}

function InfoRoute({ variant }: { variant: 'report' | 'brand-kit' | 'media' }) {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai" replace />;
  return <InfoPage variant={variant} citySlug={city} />;
}

function TicketsRoute({
  cartByCity,
  onUpdateCart,
  onClearCityCart,
}: {
  cartByCity: CartByCity;
  onUpdateCart: (citySlug: CitySlug, tierId: string, delta: number) => void;
  onClearCityCart: (citySlug: CitySlug) => void;
}) {
  const { city } = useParams();
  if (!isValidCity(city)) return <Navigate to="/dubai/tickets" replace />;
  return (
    <Tickets
      city={CITY_MAP[city]}
      cartByCity={cartByCity}
      onUpdateCart={onUpdateCart}
      onClearCityCart={onClearCityCart}
    />
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const isPicker = location.pathname === '/';
  const isStandaloneEventPage =
    location.pathname === '/dubai' ||
    location.pathname === '/new-york' ||
    location.pathname === '/singapore';

  // Private owner shortcut: Ctrl+Shift+. (Windows/Linux) or Cmd+Shift+. (Mac)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'Period') {
        e.preventDefault();
        navigate('/control-room');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const [activeCity, setActiveCity] = useState<CitySlug>('dubai');
  const [cartByCity, setCartByCity] = useState<CartByCity>(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CartByCity>;
        return {
          dubai: parsed.dubai || DEFAULT_CART_BY_CITY.dubai,
          'new-york': parsed['new-york'] || DEFAULT_CART_BY_CITY['new-york'],
          singapore: parsed.singapore || DEFAULT_CART_BY_CITY.singapore,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_CART_BY_CITY;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartByCity));
    } catch {
      // Ignore storage errors
    }
  }, [cartByCity]);

  const handleUpdateCart = (citySlug: CitySlug, tierId: string, delta: number) => {
    setCartByCity((prev) => {
      const current = prev[citySlug] || {};
      const nextQty = Math.max(0, Math.min(20, (current[tierId] || 0) + delta));
      return {
        ...prev,
        [citySlug]: { ...current, [tierId]: nextQty },
      };
    });
  };

  const handleClearCityCart = (citySlug: CitySlug) => {
    setCartByCity((prev) => ({
      ...prev,
      [citySlug]: {},
    }));
  };

  const activeTiers = CITY_TICKET_TIERS[activeCity];
  const activeCart = cartByCity[activeCity] || {};
  const ticketCount = activeTiers.reduce((sum, t) => sum + (activeCart[t.id] || 0), 0);

  return (
    <div
      className={
        isStandaloneEventPage
          ? 'min-h-screen w-full bg-white text-[#061332]'
          : 'page flex flex-col bg-[var(--frame)] text-[var(--ink-invert)]'
      }
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[250] focus:px-4 focus:py-2 focus:bg-[var(--accent)] focus:text-white focus:rounded-[4px]"
      >
        Skip to main content
      </a>

      <ScrollAndFocusManager onCityDetect={setActiveCity} />

      {!isPicker && !isStandaloneEventPage && (
        <Header activeCity={activeCity} ticketCount={ticketCount} />
      )}

      {isStandaloneEventPage ? (
        <Routes>
          <Route path="/dubai" element={<DubaiPage slug="dubai" />} />
          <Route path="/new-york" element={<DubaiPage slug="new-york" />} />
          <Route path="/singapore" element={<DubaiPage slug="singapore" />} />
        </Routes>
      ) : (
        <main
          id="main-content"
          className="flex-1 w-full bg-[var(--canvas)] text-[var(--ink)]"
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pay" element={<Pay />} />
            <Route path="/paymento/return" element={<PaymentoReturn />} />
            <Route path="/payments" element={<PaymentLinks />} />
            <Route path="/control-room" element={<ControlRoom />} />
            <Route path="/ticket" element={<TicketPass />} />
            <Route path="/mobile-app" element={<InfoPage variant="mobile-app" />} />
            <Route path="/terms-conditions" element={<Legal variant="terms" />} />
            <Route path="/privacy-policy" element={<Legal variant="privacy" />} />
            <Route path="/terms" element={<Navigate to="/terms-conditions" replace />} />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/:city" element={<CityRoute />} />
            <Route path="/:city/speakers" element={<SpeakersRoute />} />
            <Route path="/:city/agenda" element={<AgendaRoute />} />
            <Route path="/:city/partners" element={<PartnersRoute />} />
            <Route path="/:city/reports/2025-report" element={<InfoRoute variant="report" />} />
            <Route path="/:city/brand-kit" element={<InfoRoute variant="brand-kit" />} />
            <Route path="/:city/media" element={<InfoRoute variant="media" />} />
            <Route
              path="/:city/tickets"
              element={
                <TicketsRoute
                  cartByCity={cartByCity}
                  onUpdateCart={handleUpdateCart}
                  onClearCityCart={handleClearCityCart}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      )}

      {!isStandaloneEventPage && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
