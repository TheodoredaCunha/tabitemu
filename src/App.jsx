import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowLeft, MapPin, CalendarDays, Users, Sparkles, Car, Languages, Hotel, MessageCircle, Plus, Minus, Trash2, Send, Check, X, Clock3, ShoppingBag, Moon, Briefcase, Menu } from 'lucide-react';
import { translate, languages } from './i18n.js';
import { fetchStaffData } from './api.js';

const photos = {
  hero: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1800&q=85',
};

const activityTypes = ['Food & drink', 'Sightseeing', 'Shopping', 'Culture & history', 'Anime & gaming', 'Nature & scenery', 'Transport', 'Free time'];
const interestOptions = ['Anime & manga', 'Gaming & arcades', 'Cars & motorsport', 'Fashion & streetwear', 'Food & cafés', 'History & culture', 'Architecture', 'Nature & scenic spots', 'Shopping'];
const destinations = ['Tokyo', 'Tokyo & Kyoto', 'Osaka & Kyoto', 'Hokkaido', 'Okinawa', 'Not sure yet'];
const tripLengths = [1, 3, 5, 7, 10];
const homeServices = [
  { id: 'jastip', icon: <ShoppingBag size={24}/> },
  { id: 'halal', icon: <Moon size={24}/> },
  { id: 'concierge', icon: <Briefcase size={24}/> },
];
const locationCategories = ['all', 'foodie', 'ramen', 'sushi', 'matcha', 'coffee', 'streetfood', 'bags', 'shoes', 'fashion'];
const uniqueLocations = [
  { id: 'ramen', category: 'ramen', interest: 'Food & cafés', photo: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85', area: 'Shinjuku' },
  { id: 'sushi', category: 'sushi', interest: 'Food & cafés', photo: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=85', area: 'Ginza' },
  { id: 'matcha', category: 'matcha', interest: 'Food & cafés', photo: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=85', area: 'Uji' },
  { id: 'coffee', category: 'coffee', interest: 'Food & cafés', photo: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=700&q=85', area: 'Kyoto' },
  { id: 'streetfood', category: 'streetfood', interest: 'Food & cafés', photo: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=85', area: 'Osaka' },
  { id: 'bags', category: 'bags', interest: 'Shopping', photo: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85', area: 'Harajuku' },
  { id: 'shoes', category: 'shoes', interest: 'Shopping', photo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85', area: 'Shibuya' },
  { id: 'fashion', category: 'fashion', interest: 'Fashion & streetwear', photo: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85', area: 'Shimokitazawa' },
];
const shoppingProducts = [
  { id: 'matcha', price: 2600, photo: uniqueLocations[2].photo },
  { id: 'snacks', price: 1800, photo: uniqueLocations[4].photo },
  { id: 'stationery', price: 1500, photo: uniqueLocations[7].photo },
  { id: 'tote', price: 3200, photo: uniqueLocations[5].photo },
];
const services = [
  { id: 'hiace', icon: <Car/> }, { id: 'alphard', icon: <Car/> }, { id: 'guide', icon: <Users/> },
  { id: 'language', icon: <Languages/> }, { id: 'accom', icon: <Hotel/> },
  ...homeServices,
];

const initialForm = { start: '', end: '', tripDays: 3, travelers: 2, destination: 'Tokyo', pace: 'Balanced', stay: 'Hotel', accommodation: '', interests: ['Food & cafés', 'History & culture'], notes: '' };
const formatYen = amount => `¥${amount.toLocaleString('ja-JP')}`;

const getInitialLang = () => {
  try {
    const saved = localStorage.getItem('tabitemu-lang');
    if (saved && languages[saved]) return saved;
  } catch { /* storage unavailable */ }
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
};

export default function App() {
  const [lang, setLang] = useState(getInitialLang);
  const [page, setPage] = useState('home');
  const [form, setForm] = useState(initialForm);
  const [plans, setPlans] = useState(null);
  const [activePlan, setActivePlan] = useState(0);
  const [chat, setChat] = useState([{ from: 'bot', key: 'chat.hi' }]);
  const [chatInput, setChatInput] = useState('');
  const [serviceSelections, setServiceSelections] = useState(['hiace']);
  const [serviceSent, setServiceSent] = useState(false);
  const [guides, setGuides] = useState([]);
  const [guidesLoading, setGuidesLoading] = useState(true);
  const [guidesError, setGuidesError] = useState(false);
  const [guidesExpanded, setGuidesExpanded] = useState(false);
  const [shoppingCart, setShoppingCart] = useState({});
  const [shoppingContact, setShoppingContact] = useState({ name: '', email: '', address: '' });
  const [shoppingOrder, setShoppingOrder] = useState(null);
  const [conciergeForm, setConciergeForm] = useState({ name: '', email: '', date: '', time: '', location: '', destination: '', notes: '' });
  const [conciergeRequest, setConciergeRequest] = useState(null);
  const [addModal, setAddModal] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLocationCategory, setActiveLocationCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState(null);

  const t = (key, vars) => translate(lang, key, vars);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('tabitemu-lang', lang); } catch { /* storage unavailable */ }
  }, [lang]);

  useEffect(() => {
    let active = true;
    fetchStaffData()
      .then(data => {
        if (active) setGuides(data);
      })
      .catch(() => {
        if (active) setGuidesError(true);
      })
      .finally(() => {
        if (active) setGuidesLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)');
    const narrow = window.matchMedia('(max-width: 800px)');
    const apply = () => {
      document.documentElement.dataset.input = touch.matches ? 'touch' : 'mouse';
      document.documentElement.dataset.device = narrow.matches ? 'mobile' : 'desktop';
    };
    apply();
    touch.addEventListener('change', apply); narrow.addEventListener('change', apply);
    return () => { touch.removeEventListener('change', apply); narrow.removeEventListener('change', apply); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = addModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [addModal]);

  useEffect(() => {
    window.history.replaceState({ ...window.history.state, tabitemu: { page: 'home' } }, '');
  }, []);

  useEffect(() => {
    const handlePopState = event => {
      const entry = event.state?.tabitemu;
      const location = uniqueLocations.find(item => item.id === entry?.locationId);
      const next = entry?.page === 'unique-location' && !location ? 'home'
        : entry?.page === 'results' && !plans ? 'builder'
        : entry?.page || 'home';
      setSelectedLocation(location || null);
      setPage(next);
      setMenuOpen(false);
      setAddModal(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [plans]);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const updateShoppingContact = (key, value) => setShoppingContact(prev => ({ ...prev, [key]: value }));
  const updateConciergeForm = (key, value) => setConciergeForm(prev => ({ ...prev, [key]: value }));
  const toggleInterest = item => update('interests', form.interests.includes(item) ? form.interests.filter(x => x !== item) : [...form.interests, item]);
  const go = (next, location = null) => {
    if (next !== page || (next === 'unique-location' && location?.id !== selectedLocation?.id)) {
      window.history.pushState({ ...window.history.state, tabitemu: { page: next, locationId: location?.id } }, '');
    }
    setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openService = id => {
    if (id === 'jastip') return go('shopping');
    if (id === 'concierge') {
      setConciergeRequest(null);
      setConciergeForm({ name: '', email: '', date: '', time: '', location: '', destination: '', notes: '' });
      return go('concierge');
    }
    setServiceSelections([id]);
    setServiceSent(false);
    go('services');
  };
  const openUniqueLocation = location => {
    setSelectedLocation(location);
    go('unique-location', location);
  };
  const backToUniqueLocations = () => {
    go('home');
    window.setTimeout(() => document.getElementById('unique-locations')?.scrollIntoView({ behavior: 'smooth' }), 0);
  };
  const addToCart = id => setShoppingCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const changeCartQuantity = (id, quantity) => setShoppingCart(prev => {
    const next = { ...prev };
    if (quantity > 0) next[id] = quantity;
    else delete next[id];
    return next;
  });
  const shoppingCartCount = Object.values(shoppingCart).reduce((count, quantity) => count + quantity, 0);
  const shoppingItems = shoppingProducts.filter(product => shoppingCart[product.id] > 0);
  const shoppingSubtotal = shoppingItems.reduce((sum, product) => sum + product.price * shoppingCart[product.id], 0);
  const submitShoppingOrder = e => {
    e.preventDefault();
    if (!shoppingCartCount) return;
    setShoppingOrder({
      items: shoppingItems.map(product => ({ id: product.id, price: product.price, quantity: shoppingCart[product.id] })),
      subtotal: shoppingSubtotal,
    });
    setShoppingCart({});
    setShoppingContact({ name: '', email: '', address: '' });
    go('shopping-confirmation');
  };
  const submitConciergeRequest = e => {
    e.preventDefault();
    setConciergeRequest({ ...conciergeForm });
  };

  const generatePlans = e => {
    e.preventDefault();
    const interests = form.interests.length ? form.interests : ['Food & cafés', 'History & culture'];
    const city = form.destination || 'Tokyo';
    const days = form.start && form.end ? Math.max(1, Math.round((new Date(form.end) - new Date(form.start)) / 86400000) + 1) : Number(form.tripDays) || 3;
    const makeDays = prefix => Array.from({ length: Math.min(days, 10) }, (_, day) => ({
      day: day + 1, kind: Math.min(day, 2), city,
      stops: Array.from({ length: 5 }, (_, i) => ({ id: `${prefix}-${day}-${i}`, time: ['09:30', '11:00', '12:30', '14:30', '18:00'][i], key: `${prefix}.${day % 2}.${i}`, city, interest: prefix === 'e' && i === 1 ? (day % 2 === 0 ? interests[0] : (interests[1] || interests[0])) : interests[0] })),
    }));
    setPlans([
      { id: 'explore', days: makeDays('e') },
      { id: 'budget', days: makeDays('b') },
    ]);
    setActivePlan(0); setChat([{ from: 'bot', key: 'chat.ready' }]);
    go('results');
  };

  const stopName = stop => stop.name ?? t(stop.key, { city: t(`dest.${stop.city}`), interest: t(`int.${stop.interest}`) });
  const mapActive = (fn) => setPlans(prev => prev.map((p, pi) => pi !== activePlan ? p : fn(p)));
  const editStop = (dayIndex, stopIndex, value) => mapActive(p => ({ ...p, days: p.days.map((d, di) => di !== dayIndex ? d : ({ ...d, stops: d.stops.map((s, si) => si !== stopIndex ? s : ({ ...s, name: value })) })) }));
  const removeStop = (dayIndex, stopIndex) => mapActive(p => ({ ...p, days: p.days.map((d, di) => di !== dayIndex ? d : ({ ...d, stops: d.stops.filter((_, si) => si !== stopIndex) })) }));
  const openAddStop = dayIndex => setAddModal({ dayIndex, time: '16:00', type: activityTypes[0], name: '' });
  const closeAddStop = () => setAddModal(null);
  const addStop = e => {
    e.preventDefault();
    const { dayIndex, time, type } = addModal;
    const custom = addModal.name.trim();
    const stop = { id: `new-${Date.now()}`, time, type, key: `actdef.${type}`, ...(custom ? { name: custom } : {}) };
    mapActive(p => ({ ...p, days: p.days.map((d, di) => di !== dayIndex ? d : ({ ...d, stops: [...d.stops, stop].sort((a, b) => a.time.localeCompare(b.time)) })) }));
    closeAddStop();
  };
  const sendChat = e => {
    e.preventDefault(); if (!chatInput.trim()) return;
    const message = chatInput.trim();
    setChat(prev => [...prev, { from: 'user', text: message }, { from: 'bot', key: 'chat.reply' }]); setChatInput('');
  };
  const toggleService = id => setServiceSelections(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const steps = [{ key: 'builder', label: t('step.details') }, { key: 'results', label: t('step.itinerary') }, { key: 'services', label: t('step.addons') }];
  const stepIndex = steps.findIndex(s => s.key === page);
  const canVisit = i => i <= stepIndex || (!!plans && i > 0);
  const backTarget = page === 'builder' ? 'home' : page === 'results' ? 'builder' : plans ? 'results' : 'builder';
  const travelers = Number(form.travelers) || 1;
  const pad = n => n.toString().padStart(2, '0');
  const brandText = <span>TABITEMU<span className="brand-dot">.</span><small>{t('brand.tagline')}</small></span>;

  return <>
    <header className="nav">
      <button className="brand" onClick={() => go('home')}><span className="brand-mark">旅</span>{brandText}</button>
      <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label={t('nav.main')}>
        <button onClick={() => go('home')}>{t('nav.discover')}</button>
        <button onClick={() => go('builder')}>{t('nav.plan')}</button>
        <button onClick={() => go('services')}>{t('nav.services')}</button>
        <button className="nav-cta" onClick={() => go('builder')}>{t('nav.cta')} <ArrowRight size={15}/></button>
      </nav>
      <div className="lang-switch" role="group" aria-label={t('lang.label')}>{Object.keys(languages).map(code => <button key={code} className={lang === code ? 'active' : ''} aria-pressed={lang === code} title={languages[code]} onClick={() => setLang(code)}>{code.toUpperCase()}</button>)}</div>
      <button className="menu-toggle" aria-label={t('nav.toggle')} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
    </header>

    {stepIndex >= 0 && <div className="progress-bar"><button className="progress-back" onClick={() => go(backTarget)}><ArrowLeft size={15}/> {t(`back.${backTarget}`)}</button><ol className="progress-steps" aria-label={t('progress.aria')}>{steps.map((s, i) => <li key={s.key} className={`progress-step ${i < stepIndex ? 'done' : i === stepIndex ? 'current' : 'todo'}`} aria-current={i === stepIndex ? 'step' : undefined}><button disabled={!canVisit(i) || i === stepIndex} onClick={() => go(s.key)}><span className="track"/><span className="label"><b>{i < stepIndex ? <Check size={12}/> : `0${i + 1}`}</b> {s.label}</span></button></li>)}</ol><span className="progress-count">{t('progress.count', { n: stepIndex + 1, total: steps.length })}</span></div>}

    {page === 'home' && <main className="home-page">
      <section className="hero" style={{ '--hero-photo': `url(${photos.hero})` }}>
        <div className="hero-content"><div className="eyebrow light"><span/> {t('hero.eyebrow')}</div><h1>{t('hero.t1')}<br/><em>{t('hero.t2')}</em></h1><p>{t('hero.p')}</p><section className="trip-lengths hero-trip-lengths" aria-label={t('trip.length')}>
          <div className="trip-length-heading"><span>{t('trip.length')}</span><i/></div>
          <div className="trip-length-options">{tripLengths.map(days => <button type="button" key={days} className={Number(form.tripDays) === days ? 'trip-length active' : 'trip-length'} aria-pressed={Number(form.tripDays) === days} onClick={() => update('tripDays', days)}><CalendarDays size={21}/><span><b>{days} {t('trip.days')}</b><small>{t(`trip.note.${days}`)}</small></span></button>)}</div>
          <button className="trip-length-cta" onClick={() => go('builder')}>{t('trip.cta')} <ArrowRight size={16}/></button>
        </section><div className="hero-note"><span className="hero-note-spark">✳</span>{t('hero.note')}</div></div>
        <div className="hero-caption">{t('hero.side')}</div>
      </section>

      <section className="home-services section-wrap" id="home-services">
        <div className="home-section-heading"><div><div className="eyebrow">{t('home.services.eyebrow')}</div><h2>{t('home.services.title')}</h2></div><p>{t('home.services.copy')}</p><button className="text-link" onClick={() => go('services')}>{t('home.services.all')} <ArrowRight size={15}/></button></div>
        <div className="home-service-grid">{homeServices.map(service => <button className="home-service-card" key={service.id} onClick={() => openService(service.id)}><span className={`home-service-photo service-photo-${service.id}`} style={{ backgroundImage: `url(${service.id === 'jastip' ? uniqueLocations[5].photo : service.id === 'halal' ? 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=700&q=85' : 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=700&q=85'})` }}><span className="home-service-icon">{service.icon}</span></span><span className="home-service-copy"><b>{t(`svc.${service.id}.name`)}</b><small>{t(`svc.${service.id}.desc`)}</small><span>{t('home.services.discover')} <ArrowRight size={15}/></span></span></button>)}</div>
      </section>

      <section className="guides-section section-wrap" aria-labelledby="guides-title">
        <div className="section-heading"><div><div className="eyebrow">{t('guides.eyebrow')}</div><h2 id="guides-title">{t('guides.t1')}<em>{t('guides.t2')}</em></h2></div><p className="heading-copy">{t('guides.copy')}</p></div>
        {guidesLoading ? <p className="guides-loading" role="status">{t('guides.loading')}</p>
          : guidesError ? <p className="guides-error" role="alert">{t('guides.error')}</p>
            : guides.length ? <div id="guide-grid" className={`guide-grid${guidesExpanded ? ' expanded' : ''}`}>{guides.map(guide => <article className="guide-card" key={guide.id}>
              <div className="guide-image">{guide.photo && <img src={guide.photo} alt={t('guide.alt', { name: guide.name })} loading="lazy"/>}<span>{t('guide.meet', { name: guide.name })}</span></div>
              <div className="guide-info"><h3>{guide.name}</h3>{guide.role && <strong>{guide.role}</strong>}{guide.bio && <p>{guide.bio}</p>}{guide.tags?.length > 0 && <div className="tag-row">{guide.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}</div>
            </article>)}</div>
              : <p className="guides-loading">{t('guides.empty')}</p>}
        {!guidesLoading && !guidesError && guides.length > 1 && <div className={`center-action guides-toggle${guides.length <= 3 ? ' mobile-only' : ''}`}><button type="button" className="button button-light" aria-controls="guide-grid" aria-expanded={guidesExpanded} onClick={() => setGuidesExpanded(expanded => !expanded)}>{t(guidesExpanded ? 'guides.showLess' : 'guides.showAll')} {guidesExpanded ? <Minus size={17}/> : <Plus size={17}/>}</button></div>}
        <div className="center-action"><button className="button button-dark" onClick={() => go('services')}>{t('guides.cta')} <ArrowRight size={17}/></button></div>
      </section>

      <section className="unique-section section-wrap" id="unique-locations">
        <div className="home-section-heading"><div><div className="eyebrow">{t('unique.eyebrow')}</div><h2>{t('unique.title')}</h2></div><p>{t('unique.copy')}</p></div>
        <div className="location-categories" role="group" aria-label={t('unique.filters')}>{locationCategories.map(category => <button type="button" key={category} className={activeLocationCategory === category ? 'active' : ''} aria-pressed={activeLocationCategory === category} onClick={() => setActiveLocationCategory(category)}>{t(`unique.category.${category}`)}</button>)}</div>
        <div className="unique-grid">{uniqueLocations.filter(location => activeLocationCategory === 'all' || (activeLocationCategory === 'foodie' ? ['ramen', 'sushi', 'matcha', 'coffee', 'streetfood'].includes(location.category) : location.category === activeLocationCategory)).map(location => <article className="unique-card" key={location.id}><div className="unique-photo"><img src={location.photo} alt=""/><span>{t(`unique.category.${location.category}`)}</span></div><div className="unique-card-copy"><div><h3>{t(`unique.location.${location.id}.title`)}</h3><p><MapPin size={13}/> {t(`unique.location.${location.id}.area`)}</p></div><span className="unique-card-arrow"><ArrowRight size={16}/></span></div><button type="button" className="unique-card-link" aria-label={t('unique.open', { name: t(`unique.location.${location.id}.title`) })} onClick={() => openUniqueLocation(location)} /></article>)}</div>
      </section>

      <section className="home-bottom-cta"><div className="home-cta-flower">✿</div><div><span>{t('home.cta.eyebrow')}</span><h2>{t('home.cta.title.one')}<br/><em>{t('home.cta.title.two')}</em></h2></div><button className="button button-light" onClick={() => go('builder')}>{t('home.cta.button')} <ArrowRight size={18}/></button><span className="home-cta-japan">旅の物語<br/>始めよう</span></section>
    </main>}

    {page === 'unique-location' && selectedLocation && <main className="unique-detail-page">
      <section className="unique-detail-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(28, 35, 29, .82), rgba(28, 35, 29, .2)), url(${selectedLocation.photo})` }}>
        <div className="unique-detail-hero-copy">
          <button className="unique-detail-back" onClick={backToUniqueLocations}><ArrowLeft size={15}/> {t('unique.back')}</button>
          <div className="eyebrow light">{t(`unique.category.${selectedLocation.category}`)}</div>
          <h1>{t(`unique.location.${selectedLocation.id}.title`)}</h1>
          <p>{t(`unique.location.${selectedLocation.id}.copy`)}</p>
          <span className="unique-detail-area"><MapPin size={15}/> {t(`unique.location.${selectedLocation.id}.area`)}</span>
        </div>
      </section>
      <section className="unique-detail-info section-wrap">
        <div className="unique-detail-facts">
          <div><span>{t('unique.detail.area')}</span><strong>{t(`unique.location.${selectedLocation.id}.area`)}</strong></div>
          <div><span>{t('unique.detail.category')}</span><strong>{t(`unique.category.${selectedLocation.category}`)}</strong></div>
          <div><span>{t('unique.detail.interest')}</span><strong>{t(`int.${selectedLocation.interest}`)}</strong></div>
        </div>
        <div className="unique-detail-action">
          <p>{t('unique.detail.copy')}</p>
          <button className="button button-dark" onClick={() => { update('interests', Array.from(new Set([...form.interests, selectedLocation.interest]))); go('builder'); }}>{t('unique.plan')} <ArrowRight size={16}/></button>
        </div>
      </section>
    </main>}

    {page === 'shopping' && <main className="service-detail-page shopping-page">
      <div className="page-hero services-hero">
        <button className="service-page-back" onClick={() => go('services')}><ArrowLeft size={15}/> {t('service.back')}</button>
        <div className="eyebrow light">{t('shopping.eyebrow')}</div>
        <h1>{t('shopping.title')}</h1>
        <p>{t('shopping.copy')}</p>
      </div>
      <section className="shopping-content">
        <div>
          <div className="shopping-heading"><h2>{t('shopping.catalog.title')}</h2><p>{t('shopping.catalog.note')}</p></div>
          <div className="shopping-product-grid">{shoppingProducts.map(product => <article className="shopping-product-card" key={product.id}>
            <div className="shopping-product-image"><img src={product.photo} alt={t(`shopping.product.${product.id}.name`)}/><span>{formatYen(product.price)}</span></div>
            <div className="shopping-product-copy"><h3>{t(`shopping.product.${product.id}.name`)}</h3><p>{t(`shopping.product.${product.id}.desc`)}</p><button className="button button-dark" onClick={() => addToCart(product.id)}><ShoppingBag size={16}/> {t('shopping.add')}</button></div>
          </article>)}</div>
        </div>
        <aside className="shopping-cart-panel">
          <div className="shopping-cart-heading"><h2><ShoppingBag size={19}/> {t('shopping.cart')}</h2><span>{shoppingCartCount}</span></div>
          {!shoppingItems.length ? <p className="shopping-cart-empty">{t('shopping.cart.empty')}</p> : <ul className="shopping-cart-list">{shoppingItems.map(product => <li key={product.id}>
            <div><strong>{t(`shopping.product.${product.id}.name`)}</strong><small>{formatYen(product.price)} × {shoppingCart[product.id]}</small></div>
            <div className="shopping-quantity">
              <button type="button" aria-label={t('shopping.qty.decrease', { name: t(`shopping.product.${product.id}.name`) })} onClick={() => changeCartQuantity(product.id, shoppingCart[product.id] - 1)}><Minus size={13}/></button>
              <span>{shoppingCart[product.id]}</span>
              <button type="button" aria-label={t('shopping.qty.increase', { name: t(`shopping.product.${product.id}.name`) })} onClick={() => changeCartQuantity(product.id, shoppingCart[product.id] + 1)}><Plus size={13}/></button>
            </div>
          </li>)}</ul>}
          <div className="shopping-subtotal"><span>{t('shopping.subtotal')}</span><strong>{formatYen(shoppingSubtotal)}</strong></div>
          <p className="shopping-shipping-note">{t('shopping.shipping.note')}</p>
          <button className="button button-dark shopping-checkout-button" disabled={!shoppingCartCount} onClick={() => go('shopping-checkout')}>{t('shopping.checkout')} <ArrowRight size={16}/></button>
        </aside>
      </section>
    </main>}

    {page === 'shopping-checkout' && <main className="service-detail-page shopping-checkout-page">
      <div className="page-hero services-hero">
        <button className="service-page-back" onClick={() => go('shopping')}><ArrowLeft size={15}/> {t('shopping.back')}</button>
        <div className="eyebrow light">{t('shopping.checkout.eyebrow')}</div>
        <h1>{t('shopping.checkout.title')}</h1>
        <p>{t('shopping.checkout.copy')}</p>
      </div>
      <section className="shopping-checkout-content">
        {!shoppingCartCount ? <div className="service-empty-state"><p>{t('shopping.cart.empty')}</p><button className="button button-dark" onClick={() => go('shopping')}>{t('shopping.back')} <ArrowRight size={16}/></button></div> : <div className="shopping-checkout-layout">
          <form className="service-form" onSubmit={submitShoppingOrder}>
            <h2>{t('shopping.contact.title')}</h2>
            <label>{t('shopping.contact.name')}<input type="text" autoComplete="off" required value={shoppingContact.name} onChange={e => updateShoppingContact('name', e.target.value)}/></label>
            <label>{t('shopping.contact.email')}<input type="email" autoComplete="off" required value={shoppingContact.email} onChange={e => updateShoppingContact('email', e.target.value)}/></label>
            <label>{t('shopping.contact.address')}<textarea rows="3" autoComplete="off" required value={shoppingContact.address} onChange={e => updateShoppingContact('address', e.target.value)}/></label>
            <p className="service-demo-note">{t('shopping.demo.note')}</p>
            <button className="button button-dark" type="submit">{t('shopping.place.order')} <ArrowRight size={16}/></button>
          </form>
          <aside className="service-order-summary">
            <h2>{t('shopping.summary')}</h2>
            <ul>{shoppingItems.map(product => <li key={product.id}><span>{t(`shopping.product.${product.id}.name`)} × {shoppingCart[product.id]}</span><strong>{formatYen(product.price * shoppingCart[product.id])}</strong></li>)}</ul>
            <div className="shopping-subtotal"><span>{t('shopping.subtotal')}</span><strong>{formatYen(shoppingSubtotal)}</strong></div>
            <p>{t('shopping.shipping.note')}</p>
          </aside>
        </div>}
      </section>
    </main>}

    {page === 'shopping-confirmation' && <main className="service-detail-page">
      <div className="page-hero services-hero"><div className="eyebrow light">{t('shopping.confirmation.eyebrow')}</div><h1>{t('shopping.confirmation.title')}</h1><p>{t('shopping.confirmation.copy')}</p></div>
      <section className="service-confirmation section-wrap">
        {shoppingOrder ? <>
          <span className="confirmation-icon"><Check size={24}/></span>
          <h2>{t('shopping.confirmation.heading')}</h2>
          <ul className="confirmation-order-list">{shoppingOrder.items.map(item => <li key={item.id}><span>{t(`shopping.product.${item.id}.name`)} × {item.quantity}</span><strong>{formatYen(item.price * item.quantity)}</strong></li>)}</ul>
          <div className="shopping-subtotal"><span>{t('shopping.subtotal')}</span><strong>{formatYen(shoppingOrder.subtotal)}</strong></div>
          <p className="service-demo-note">{t('shopping.confirmation.demo')}</p>
        </> : <p>{t('shopping.confirmation.empty')}</p>}
        <button className="button button-dark" onClick={() => go('shopping')}>{t('shopping.continue')} <ArrowRight size={16}/></button>
      </section>
    </main>}

    {page === 'concierge' && <main className="service-detail-page concierge-page">
      <div className="page-hero services-hero">
        <button className="service-page-back" onClick={() => go('services')}><ArrowLeft size={15}/> {t('service.back')}</button>
        <div className="eyebrow light">{t('concierge.eyebrow')}</div>
        <h1>{t('concierge.title')}</h1>
        <p>{t('concierge.copy')}</p>
      </div>
      <section className="concierge-content">
        {conciergeRequest ? <div className="service-confirmation">
          <span className="confirmation-icon"><Check size={24}/></span>
          <h2>{t('concierge.confirmation.title')}</h2>
          <p>{t('concierge.confirmation.copy')}</p>
          <dl className="pickup-confirmation">
            <div><dt>{t('concierge.pickup.date')}</dt><dd>{conciergeRequest.date}</dd></div>
            <div><dt>{t('concierge.pickup.time')}</dt><dd>{conciergeRequest.time}</dd></div>
            <div><dt>{t('concierge.pickup.location')}</dt><dd>{conciergeRequest.location}</dd></div>
            <div><dt>{t('concierge.destination')}</dt><dd>{conciergeRequest.destination}</dd></div>
          </dl>
          <p className="service-demo-note">{t('concierge.demo.note')}</p>
          <button className="button button-dark" onClick={() => go('services')}>{t('service.back')} <ArrowRight size={16}/></button>
        </div> : <form className="service-form concierge-form" onSubmit={submitConciergeRequest}>
          <div className="concierge-form-heading"><h2>{t('concierge.request.title')}</h2><p>{t('concierge.request.copy')}</p></div>
          <div className="concierge-form-grid">
            <label>{t('concierge.contact.name')}<input type="text" autoComplete="off" required value={conciergeForm.name} onChange={e => updateConciergeForm('name', e.target.value)}/></label>
            <label>{t('concierge.contact.email')}<input type="email" autoComplete="off" required value={conciergeForm.email} onChange={e => updateConciergeForm('email', e.target.value)}/></label>
            <label>{t('concierge.pickup.date')}<input type="date" lang={lang} required value={conciergeForm.date} onChange={e => updateConciergeForm('date', e.target.value)}/></label>
            <label>{t('concierge.pickup.time')}<input type="time" required value={conciergeForm.time} onChange={e => updateConciergeForm('time', e.target.value)}/></label>
            <label className="concierge-location-field">{t('concierge.pickup.location')}<input type="text" required placeholder={t('concierge.pickup.location.placeholder')} value={conciergeForm.location} onChange={e => updateConciergeForm('location', e.target.value)}/></label>
            <label className="concierge-location-field">{t('concierge.destination')}<input type="text" required placeholder={t('concierge.destination.placeholder')} value={conciergeForm.destination} onChange={e => updateConciergeForm('destination', e.target.value)}/></label>
            <label className="concierge-location-field">{t('concierge.notes')}<textarea rows="3" placeholder={t('concierge.notes.placeholder')} value={conciergeForm.notes} onChange={e => updateConciergeForm('notes', e.target.value)}/></label>
          </div>
          <p className="service-demo-note">{t('concierge.demo.note')}</p>
          <button className="button button-dark" type="submit">{t('concierge.submit')} <ArrowRight size={16}/></button>
        </form>}
      </section>
    </main>}

    {page === 'builder' && <main className="builder-page"><div className="page-hero"><div className="eyebrow light">{t('builder.eyebrow')}</div><h1>{t('builder.t1')}<br/><em>{t('builder.t2')}</em></h1><p>{t('builder.p')}</p></div><div className="builder-layout"><form className="planner-form" onSubmit={generatePlans}><div className="form-top"><div className="eyebrow">{t('form.step1')}</div><h2>{t('form.h1')}</h2><p>{t('form.p1')}</p></div><div className="field-grid"><label>{t('form.arrival')} <span className="input-icon"><CalendarDays size={16}/><input type="date" lang={lang} value={form.start} onChange={e => update('start', e.target.value)}/></span></label><label>{t('form.departure')} <span className="input-icon"><CalendarDays size={16}/><input type="date" lang={lang} min={form.start || undefined} value={form.end} onChange={e => update('end', e.target.value)}/></span></label><label>{t('form.travelers')} <span className="input-icon"><Users size={16}/><input type="number" min="1" max="30" value={form.travelers} onChange={e => update('travelers', e.target.value)}/></span></label><label>{t('form.where')} <span className="input-icon"><MapPin size={16}/><select value={form.destination} onChange={e => update('destination', e.target.value)}>{destinations.map(d => <option key={d} value={d}>{t(`dest.${d}`)}</option>)}</select></span></label></div><div className="form-divider"/><div className="eyebrow">{t('form.step2')}</div><h2>{t('form.h2')}</h2><div className="choice-block"><span className="field-title">{t('form.pace')}</span><div className="choice-row">{['Relaxed', 'Balanced', 'Packed'].map(v => <button type="button" key={v} className={form.pace === v ? 'choice selected' : 'choice'} onClick={() => update('pace', v)}>{t(`pace.${v}`)}</button>)}</div></div><div className="choice-block"><span className="field-title">{t('form.stay')}</span><div className="choice-row">{['Hotel', 'Ryokan', 'Apartment', 'Already booked'].map(v => <button type="button" key={v} className={form.stay === v ? 'choice selected' : 'choice'} onClick={() => update('stay', v)}>{t(`stay.${v}`)}</button>)}</div></div><label className="full-label">{t('form.accom')} <textarea rows="2" placeholder={t('form.accom.ph')} value={form.accommodation} onChange={e => update('accommodation', e.target.value)}/></label><div className="form-divider"/><div className="eyebrow">{t('form.step3')}</div><h2>{t('form.h3')}</h2><p className="form-hint">{t('form.hint')}</p><div className="interest-grid">{interestOptions.map(item => <button type="button" key={item} className={form.interests.includes(item) ? 'interest selected' : 'interest'} onClick={() => toggleInterest(item)}>{form.interests.includes(item) && <Check size={14}/>} {t(`int.${item}`)}</button>)}</div><label className="full-label">{t('form.notes')} <textarea rows="3" placeholder={t('form.notes.ph')} value={form.notes} onChange={e => update('notes', e.target.value)}/></label><button className="button button-dark generate-button" type="submit"><Sparkles size={17}/> {t('form.generate')} <ArrowRight size={17}/></button><p className="disclaimer">{t('form.disclaimer')}</p></form></div>
    </main>}

    {page === 'results' && plans && <main className="results-page"><div className="page-hero"><div className="eyebrow light">{t('results.eyebrow')}</div><h1>{t('results.h1')}</h1><p>{t(travelers === 1 ? 'results.hero.one' : 'results.hero.many', { dest: t(`dest.${form.destination}`), n: travelers })}</p></div><section className="results-section"><div className="results-heading"><div><div className="eyebrow">{t('results.options')}</div><h2>{t('results.h2a')}<em>{t('results.h2b')}</em></h2><p>{t('results.p')}</p></div><button className="text-link" onClick={() => go('builder')}>{t('results.edit')} <ArrowRight size={15}/></button></div><div className="results-layout"><div className="results-main"><div className="plan-tabs">{plans.map((p, i) => <button key={p.id} className={activePlan === i ? 'plan-tab active' : 'plan-tab'} onClick={() => setActivePlan(i)}><span>{pad(i + 1)}</span><div><strong>{t(`plan.${p.id}.name`)}</strong><small>{t(`plan.${p.id}.sub`)}</small></div><b>{t(`plan.${p.id}.price`)}</b></button>)}</div><div className="itinerary-timeline">{plans[activePlan].days.map((day, di) => <section className="timeline-day" key={day.day}><div className="day-title"><span>{t('day.label')} {pad(day.day)}</span><h3>{t('day.word')} {day.day} · {t(`day.kind${day.kind}`, { city: t(`dest.${day.city}`) })}</h3></div>{day.stops.map((stop, si) => <div className="stop-row" key={stop.id}><span className="stop-time">{stop.time}</span><input aria-label={t('stop.edit')} value={stopName(stop)} onChange={e => editStop(di, si, e.target.value)}/><button className="icon-button" onClick={() => removeStop(di, si)} aria-label={t('stop.remove')}><Trash2 size={15}/></button></div>)}<button className="add-stop" onClick={() => openAddStop(di)}><Plus size={15}/> {t('stop.add')}</button></section>)}</div><div className="results-footer"><p>{t('results.footer')}</p><button className="button button-dark" onClick={() => go('services')}>{t('results.addons')} <ArrowRight size={16}/></button></div></div><aside className="chat-panel"><div className="chat-heading"><span className="chat-icon"><MessageCircle size={18}/></span><div><strong>{t('chat.title')}</strong><small>{t('chat.sub')}</small></div><span className="demo-label">{t('chat.demo')}</span></div><div className="chat-messages">{chat.map((m, i) => <div key={i} className={`chat-bubble ${m.from}`}>{m.key ? t(m.key) : m.text}</div>)}</div><form className="chat-input" onSubmit={sendChat}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder={t('chat.ph')}/><button type="submit" aria-label={t('chat.send')}><Send size={17}/></button></form></aside></div></section>{addModal && <div className="modal-backdrop" onClick={closeAddStop}><form className="modal" role="dialog" aria-modal="true" aria-labelledby="add-stop-title" onClick={e => e.stopPropagation()} onSubmit={addStop} onKeyDown={e => e.key === 'Escape' && closeAddStop()}><button type="button" className="icon-button modal-close" onClick={closeAddStop} aria-label={t('modal.close')}><X size={18}/></button><div className="eyebrow">{t('day.label')} {pad(plans[activePlan].days[addModal.dayIndex].day)}</div><h3 id="add-stop-title">{t('modal.title')}</h3><label className="full-label">{t('modal.time')} <span className="input-icon"><Clock3 size={16}/><input type="time" required autoFocus value={addModal.time} onChange={e => setAddModal(m => ({ ...m, time: e.target.value }))}/></span></label><span className="field-title modal-title">{t('modal.type')}</span><div className="interest-grid">{activityTypes.map(type => <button type="button" key={type} className={addModal.type === type ? 'interest selected' : 'interest'} onClick={() => setAddModal(m => ({ ...m, type }))}>{addModal.type === type && <Check size={14}/>} {t(`act.${type}`)}</button>)}</div><label className="full-label">{t('modal.what')} <span className="input-icon"><input type="text" maxLength={120} value={addModal.name} onChange={e => setAddModal(m => ({ ...m, name: e.target.value }))} placeholder={t(`actph.${addModal.type}`)}/></span></label><div className="modal-actions"><button type="button" className="button button-light" onClick={closeAddStop}>{t('modal.cancel')}</button><button type="submit" className="button button-dark">{t('modal.submit')}</button></div></form></div>}</main>}

    {page === 'services' && <main className="services-page">
      <div className="page-hero services-hero"><div className="eyebrow light">{t('services.eyebrow')}</div><h1>{t('services.t1')}<br/><em>{t('services.t2')}</em></h1><p>{t('services.p')}</p></div>
      <section className="services-content section-wrap" id="other-services">
        <div className="services-intro"><div className="eyebrow">{t('services.step')}</div><h2>{t('services.h1')}<br/>{t('services.h2')}<em>{t('services.h3')}</em></h2><p>{t('services.intro')}</p></div>
        <div className="service-list"><h2 className="services-other-heading">{t('services.other')}</h2>{services.map(s => {
          const hasDetailPage = s.id === 'jastip' || s.id === 'concierge';
          const selected = serviceSelections.includes(s.id);
          return <button type="button" key={s.id} className={selected && !hasDetailPage ? 'service-option selected' : 'service-option'} onClick={() => hasDetailPage ? openService(s.id) : toggleService(s.id)}>
            <span className="service-icon">{s.icon}</span>
            <span className="service-copy"><strong>{t(`svc.${s.id}.name`)}</strong><small>{t(`svc.${s.id}.desc`)}</small><b>{t(`svc.${s.id}.price`)}</b></span>
            <span className="service-check">{hasDetailPage ? <ArrowRight size={17}/> : selected ? <Check size={17}/> : <Plus size={17}/>}</span>
          </button>;
        })}</div>
        <div className="service-request"><div><div className="eyebrow">{t('services.request')}</div><h3>{t(serviceSelections.length === 1 ? 'services.count.one' : 'services.count.many', { n: serviceSelections.length })}</h3><p>{serviceSelections.length ? serviceSelections.map(id => t(`svc.${id}.name`)).join(' · ') : t('services.none')}</p></div><button className="button button-dark" disabled={!serviceSelections.length} onClick={() => setServiceSent(true)}>{t('services.send')} <ArrowRight size={16}/></button>{serviceSent && <p className="success-note"><Check size={16}/> {t('services.sent')}</p>}</div>
      </section>
      <section className="services-bottom"><div><div className="eyebrow light">{t('services.bottom.eyebrow')}</div><h2>{t('services.bottom.t1')}<br/><em>{t('services.bottom.t2')}</em></h2><p>{t('services.bottom.p')}</p></div><button className="button button-light" onClick={() => go('builder')}>{t('services.bottom.cta')} <ArrowRight size={16}/></button></section>
    </main>}

    <footer className="footer"><div className="footer-top"><button className="brand footer-brand" onClick={() => go('home')}><span className="brand-mark">旅</span>{brandText}</button><p>{t('footer.tagline')}</p></div><div className="footer-bottom"><span>{t('footer.copy')}</span><span>{t('footer.made')} <span className="red-heart">♥</span></span></div></footer>
  </>;
}
