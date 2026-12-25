import { useMemo, useState } from 'react'
import './App.css'

const photo = (id, width = 900) =>
  'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + width + '&q=85'

const products = [
  { id: 'blue-hour-vase', name: 'Blue Hour Vase', maker: 'Nisha Verma', category: 'Pottery', place: 'Jaipur, Rajasthan', price: '₹2,400', priceValue: 2400, badge: 'Bestseller', image: photo('photo-1578749556568-bc2c40e68b61') },
  { id: 'tussar-stole', name: 'Tussar Silk Stole', maker: 'Suman Tanti', category: 'Textiles', place: 'Bhagalpur, Bihar', price: '₹3,200', priceValue: 3200, badge: 'Made to order', image: photo('photo-1600166898405-da9535204843') },
  { id: 'monsoon-courtyard', name: 'Monsoon Courtyard', maker: 'Kavita Jha', category: 'Art', place: 'Madhubani, Bihar', price: '₹4,600', priceValue: 4600, badge: 'One of a kind', image: photo('photo-1579783902614-a3fb3927b6a5') },
  { id: 'moonlit-diya', name: 'Moonlit Brass Diya', maker: 'Safa Metalworks', category: 'Home', place: 'Moradabad, Uttar Pradesh', price: '₹1,150', priceValue: 1150, badge: '', image: photo('photo-1577083552431-6e5fd01aa342') },
  { id: 'clay-and-quiet-cup', name: 'Clay & Quiet Cup', maker: 'Neeraj Patel', category: 'Pottery', place: 'Khurja, Uttar Pradesh', price: '₹950', priceValue: 950, badge: 'Small batch', image: photo('photo-1490312278390-ab64016e0aa9') },
  { id: 'indigo-runner', name: 'Indigo Table Runner', maker: 'Ira Weaves', category: 'Textiles', place: 'Jaipur, Rajasthan', price: '₹1,850', priceValue: 1850, badge: '', image: photo('photo-1528459801416-a9e53bbf4e17') },
  { id: 'wildflower-print', name: 'Wildflower Study No. 2', maker: 'Aarya Studio', category: 'Art', place: 'Pune, Maharashtra', price: '₹1,400', priceValue: 1400, badge: '', image: photo('photo-1513519245088-0e12902e5a38') },
  { id: 'lotuswood-tray', name: 'Lotuswood Serving Tray', maker: 'Rafiq Carving Co.', category: 'Home', place: 'Saharanpur, Uttar Pradesh', price: '₹2,750', priceValue: 2750, badge: 'Hand carved', image: photo('photo-1616486338812-3dadae4b4ace') },
]

const categories = [
  { name: 'Pottery', key: 'Pottery', note: 'Earth, shaped slowly', count: '12 makers', image: photo('photo-1578749556568-bc2c40e68b61', 700) },
  { name: 'Textiles', key: 'Textiles', note: 'Threads with a past', count: '18 makers', image: photo('photo-1600166898405-da9535204843', 700) },
  { name: 'Art & print', key: 'Art', note: 'Stories for your walls', count: '9 makers', image: photo('photo-1579783902614-a3fb3927b6a5', 700) },
  { name: 'Home objects', key: 'Home', note: 'Little things, made well', count: '14 makers', image: photo('photo-1616486338812-3dadae4b4ace', 700) },
]

const makers = [
  { name: 'Nisha Verma', craft: 'Blue pottery', place: 'Jaipur, Rajasthan', story: 'Colour, clay and the old lanes of Jaipur.', image: photo('photo-1534528741775-53994a69daeb', 420) },
  { name: 'Suman Tanti', craft: 'Tussar weaving', place: 'Bhagalpur, Bihar', story: 'Keeping a river-town weaving tradition moving.', image: photo('photo-1500648767791-00dcc994a43e', 420) },
  { name: 'Kavita Jha', craft: 'Madhubani painting', place: 'Madhubani, Bihar', story: 'Folklore and everyday life, painted by hand.', image: photo('photo-1524504388940-b1c1722653e1', 420) },
]

const workshops = [
  { title: 'Paint a story in Madhubani', maker: 'with Kavita Jha', place: 'Live online · 2 hours', date: 'SAT, 18 JAN', price: '₹499', image: photo('photo-1579783902614-a3fb3927b6a5', 800), description: 'Learn the lines, symbols and colour rhythms behind Madhubani painting. Kavita will guide you through a small artwork you can finish during the session.' },
  { title: 'A slow morning with clay', maker: 'with Nisha Verma', place: 'Jaipur studio · 3 hours', date: 'SUN, 26 JAN', price: '₹899', image: photo('photo-1565193566173-7a0ee3dbe261', 800), description: 'Try hand-building a small cup with Nisha. The class covers basic clay shaping, texture and finishing, with tea and materials included.' },
]

function Icon({ name, size = 20, className = '' }) {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', className, 'aria-hidden': true }
  if (name === 'search') return <svg {...props}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.4 4.4" /></svg>
  if (name === 'arrow') return <svg {...props}><path d="M4.5 12h14M13 5.5l6.5 6.5-6.5 6.5" /></svg>
  if (name === 'heart') return <svg {...props}><path d="M20.3 8.7c0 4.1-8.3 10-8.3 10s-8.3-5.9-8.3-10a4.6 4.6 0 0 1 8.3-2.7 4.6 4.6 0 0 1 8.3 2.7Z" /></svg>
  if (name === 'bag') return <svg {...props}><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>
  if (name === 'pin') return <svg {...props}><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.3" /></svg>
  if (name === 'close') return <svg {...props}><path d="m6 6 12 12M18 6 6 18" /></svg>
  if (name === 'menu') return <svg {...props}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
  if (name === 'spark') return <svg {...props}><path d="m12 2 1.5 6.5L20 10l-6.5 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></svg>
  return null
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
}

function App() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [showSaved, setShowSaved] = useState(false)
  const [saved, setSaved] = useState(() => new Set())
  const [bag, setBag] = useState([])
  const [bagOpen, setBagOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedWorkshop, setSelectedWorkshop] = useState(null)
  const [toast, setToast] = useState('')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      const matchesSaved = !showSaved || saved.has(product.id)
      const searchable = [product.name, product.maker, product.category, product.place].join(' ').toLowerCase()
      return matchesCategory && matchesSaved && (!search || searchable.includes(search))
    })
  }, [activeCategory, query, saved, showSaved])

  const bagItems = bag.map((id, cartIndex) => ({ ...products.find((product) => product.id === id), cartIndex }))
  const bagTotal = bagItems.reduce((sum, item) => sum + item.priceValue, 0)

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2400)
  }

  function goToShop(category = 'All') {
    setActiveCategory(category)
    setShowSaved(false)
    setQuery('')
    setMenuOpen(false)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  function handleSearch(event) {
    event.preventDefault()
    setActiveCategory('All')
    setShowSaved(false)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  function toggleSaved(product) {
    const next = new Set(saved)
    if (next.has(product.id)) {
      next.delete(product.id)
      notify(product.name + ' removed from your saved list')
    } else {
      next.add(product.id)
      notify(product.name + ' saved for later')
    }
    setSaved(next)
  }

  function addToBag(product) {
    setBag((current) => [...current, product.id])
    notify(product.name + ' added to your bag')
  }

  function submitNewsletter(event) {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <div className="site-shell" id="top">
      <div className="announcement">
        <Icon name="spark" size={16} />
        <span>Thoughtful things, made by real people.</span>
        <a href="#makers">Meet the makers <Icon name="arrow" size={14} /></a>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Kala Connect home"><BrandMark /><span>Kala<span className="brand-light">Connect</span></span></a>
        <button className="mobile-menu-toggle icon-button" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
        <nav className={'main-nav ' + (menuOpen ? 'is-open' : '')} aria-label="Main navigation">
          <a href="#discover" onClick={() => setMenuOpen(false)}>Discover</a>
          <a href="#makers" onClick={() => setMenuOpen(false)}>Our makers</a>
          <a href="#workshops" onClick={() => setMenuOpen(false)}>Workshops</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
        </nav>
        <div className="header-actions">
          <button className={'saved-link ' + (showSaved ? 'is-active' : '')} type="button" onClick={() => { setShowSaved((current) => !current); setActiveCategory('All'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }} aria-label={showSaved ? 'Show all items' : 'Show saved items, ' + saved.size + ' saved'}>
            <Icon name="heart" size={18} /><span>Saved</span>{saved.size > 0 && <span className="saved-count">{saved.size}</span>}
          </button>
          <button className="bag-button" type="button" onClick={() => setBagOpen(true)}><Icon name="bag" size={18} /><span>Bag</span><span className="bag-count">{bag.length}</span></button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="discover">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A MARKETPLACE WITH MEANING</p>
            <h1>Good things,<br /><em>made by hand.</em></h1>
            <p className="hero-description">Meet independent makers and discover pieces that carry a little more story into your home.</p>
            <form className="hero-search" onSubmit={handleSearch}>
              <Icon name="search" size={20} />
              <label className="sr-only" htmlFor="site-search">Search crafts, makers or places</label>
              <input id="site-search" type="search" placeholder="Try “pottery” or “Bhagalpur”" value={query} onChange={(event) => setQuery(event.target.value)} />
              <button type="submit" aria-label="Search Kala Connect"><Icon name="arrow" size={19} /></button>
            </form>
            <div className="hero-links"><a className="text-link" href="#shop">Explore the collection <Icon name="arrow" size={17} /></a><span className="hero-link-divider" /><a className="quiet-link" href="#makers">Get to know our makers</a></div>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true">{makers.map((maker) => <img key={maker.name} src={maker.image} alt="" />)}</div>
              <p><strong>Made by people,</strong><br />not production lines.</p>
            </div>
          </div>
          <div className="hero-art" role="img" aria-label="Handmade pottery displayed in a sunlit maker's studio">
            <div className="hero-art-photo" /><div className="hero-art-wash" />
            <div className="hero-art-label"><span className="hero-label-line" /><span>OBJECTS WITH<br />A POINT OF VIEW</span></div>
            <div className="hero-maker-note"><span className="note-icon"><Icon name="spark" size={17} /></span><span><strong>Made slowly</strong><small>in Jaipur, India</small></span></div>
            <div className="hero-roundel"><span>CRAFTED<br />WITH CARE</span></div>
          </div>
          <div className="hero-bottom-note">A new way to find the handmade <span>✳</span></div>
        </section>

        <section className="values-strip" aria-label="What Kala Connect stands for">
          <div><span className="value-number">01</span><span>Meet the maker</span></div><span className="values-separator" />
          <div><span className="value-number">02</span><span>Know the process</span></div><span className="values-separator" />
          <div><span className="value-number">03</span><span>Choose with care</span></div>
        </section>

        <section className="category-section section-wrap" id="categories">
          <div className="section-heading category-heading">
            <div><p className="eyebrow">FIND YOUR KIND OF KALA</p><h2>Made for the way<br /><em>you see the world.</em></h2></div>
            <p className="section-intro">From a first cup of chai to the art on your wall, start with what feels like you.</p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <button className={'category-card category-card-' + (index + 1)} type="button" key={category.key} onClick={() => goToShop(category.key)} style={{ '--category-image': 'url(' + category.image + ')' }}>
                <span className="category-count">{category.count}</span>
                <span className="category-card-bottom"><span><strong>{category.name}</strong><small>{category.note}</small></span><span className="category-arrow"><Icon name="arrow" size={18} /></span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="shop-section section-wrap" id="shop">
          <div className="section-heading shop-heading">
            <div><p className="eyebrow">A FEW THINGS WE LOVE</p><h2>{showSaved ? 'Your saved finds.' : 'The good stuff.'}</h2></div>
            <a className="text-link" href="#makers">See who made it <Icon name="arrow" size={17} /></a>
          </div>
          <div className="shop-toolbar">
            <div className="filter-list" role="group" aria-label="Filter products by craft">
              {['All', 'Pottery', 'Textiles', 'Art', 'Home'].map((category) => (
                <button className={activeCategory === category ? 'filter-chip is-active' : 'filter-chip'} type="button" key={category} onClick={() => { setActiveCategory(category); setShowSaved(false) }} aria-pressed={activeCategory === category}>
                  {category === 'All' ? 'All finds' : category === 'Home' ? 'Home objects' : category === 'Art' ? 'Art & print' : category}
                </button>
              ))}
            </div>
            <span className="results-count">{filteredProducts.length} pieces to explore</span>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <article className="product-card" key={product.id} style={{ '--card-index': index }}>
                  <div className="product-image-wrap">
                    <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button className={'save-button ' + (saved.has(product.id) ? 'is-saved' : '')} type="button" onClick={() => toggleSaved(product)} aria-label={saved.has(product.id) ? 'Remove ' + product.name + ' from saved items' : 'Save ' + product.name} aria-pressed={saved.has(product.id)}><Icon name="heart" size={18} /></button>
                    <button className="quick-add" type="button" onClick={() => addToBag(product)}>Add to bag <Icon name="arrow" size={16} /></button>
                  </div>
                  <div className="product-info">
                    <div className="product-title-row"><h3>{product.name}</h3><span>{product.price}</span></div>
                    <p className="product-maker">by {product.maker}</p>
                    <div className="product-meta"><span>{product.category}</span><span><Icon name="pin" size={13} />{product.place}</span></div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state"><span className="empty-icon"><Icon name={showSaved ? 'heart' : 'search'} size={24} /></span><h3>{showSaved ? 'Nothing saved just yet.' : 'No pieces found.'}</h3><p>{showSaved ? 'Tap the heart on a piece that catches your eye and it will live here.' : 'Try another craft, maker or place.'}</p><button className="outline-button" type="button" onClick={() => { setShowSaved(false); setQuery(''); setActiveCategory('All') }}>See all finds</button></div>
          )}
        </section>

        <section className="maker-section" id="makers">
          <div className="maker-inner section-wrap">
            <div className="maker-copy"><p className="eyebrow eyebrow-light">BEHIND EVERY PIECE</p><h2>Good work has<br />a <em>human</em> story.</h2><p>Every craft carries a place, a practice and a person. We bring those stories closer, so you can buy with a little more connection.</p><a className="light-link" href="#story">Why we started Kala <Icon name="arrow" size={17} /></a><div className="maker-stat"><strong>01</strong><span>person behind<br />every piece</span><i /></div></div>
            <div className="maker-grid">
              {makers.map((maker, index) => (
                <article className={'maker-card maker-card-' + (index + 1)} key={maker.name}>
                  <div className="maker-photo-wrap"><img src={maker.image} alt={maker.name} loading="lazy" /><span className="maker-photo-index">0{index + 1}</span></div>
                  <div className="maker-card-info"><div><h3>{maker.name}</h3><p>{maker.craft}</p></div><span className="maker-place"><Icon name="pin" size={13} />{maker.place}</span><p className="maker-story">“{maker.story}”</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="workshop-section section-wrap" id="workshops">
          <div className="section-heading workshop-heading"><div><p className="eyebrow">GET YOUR HANDS IN IT</p><h2>Come make something.</h2></div><p className="section-intro">Small-group sessions led by the people who know the craft best.</p></div>
          <div className="workshop-grid">
            {workshops.map((workshop) => (
              <article className="workshop-card" key={workshop.title}>
                <div className="workshop-image-wrap"><img src={workshop.image} alt="" loading="lazy" /><span className="workshop-date">{workshop.date}</span></div>
                <div className="workshop-card-content"><div><p className="workshop-maker">{workshop.maker}</p><h3>{workshop.title}</h3></div><div className="workshop-details"><span>{workshop.place}</span><strong>{workshop.price}</strong></div><button className="workshop-link" type="button" onClick={() => setSelectedWorkshop(workshop)}>Explore this workshop <Icon name="arrow" size={16} /></button></div>
              </article>
            ))}
          </div>
        </section>

        <section className="story-band section-wrap" id="story">
          <div className="story-mark"><BrandMark /></div><p className="eyebrow">OUR LITTLE PROMISE</p><h2>Less scrolling past.<br /><em>More feeling connected.</em></h2><p>We believe the best things are made with time, intention and a little bit of soul. Kala Connect helps good work find good homes.</p><a className="text-link" href="#categories">Find a piece to keep <Icon name="arrow" size={17} /></a><span className="story-sun" aria-hidden="true">✳</span>
        </section>

        <section className="newsletter-section">
          <div className="newsletter-inner section-wrap">
            <div><p className="eyebrow eyebrow-light">A NOTE FROM THE MAKERS</p><h2>Good things,<br /><em>in your inbox.</em></h2><p>New makers, fresh finds and workshop seats. No noise, just the good stuff.</p></div>
            <div className="newsletter-form-wrap">
              {subscribed ? (
                <div className="newsletter-success" role="status"><span className="success-check">✓</span><div><strong>You’re on the list.</strong><span>We’ll send a little Kala your way soon.</span></div></div>
              ) : (
                <form className="newsletter-form" onSubmit={submitNewsletter}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit">Count me in <Icon name="arrow" size={17} /></button></form>
              )}
              <span className="newsletter-note">By subscribing, you agree to receive occasional Kala Connect updates.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand-block"><a className="brand brand-footer" href="#top"><BrandMark /><span>Kala<span className="brand-light">Connect</span></span></a><p>Good work, closer to home.</p></div>
          <div className="footer-links"><span>EXPLORE</span><a href="#shop">Shop the finds</a><a href="#makers">Meet the makers</a><a href="#workshops">Join a workshop</a></div>
          <div className="footer-links"><span>THE DETAILS</span><a href="#story">Our story</a><a href="#story">How it works</a><a href="mailto:hello@kalaconnect.example">Say hello</a></div>
          <div className="footer-signoff"><span>MADE WITH CARE, IN INDIA</span><div className="footer-stamp">कला</div></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© 2026 Kala Connect · A frontend project prototype</span><a href="#top">Back to top ↑</a></div>
      </footer>

      {bagOpen && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setBagOpen(false) }}>
          <aside className="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title">
            <div className="drawer-heading"><div><p className="eyebrow">YOUR LITTLE COLLECTION</p><h2 id="bag-title">Your bag <span>({bag.length})</span></h2></div><button className="icon-button" type="button" onClick={() => setBagOpen(false)} aria-label="Close bag"><Icon name="close" /></button></div>
            {bagItems.length ? (
              <><div className="bag-lines">{bagItems.map((item) => <div className="bag-line" key={item.cartIndex}><img src={item.image} alt="" /><div className="bag-line-info"><strong>{item.name}</strong><span>by {item.maker}</span><b>{item.price}</b></div><button type="button" className="remove-item" onClick={() => setBag((current) => current.filter((_, index) => index !== item.cartIndex))}>Remove</button></div>)}</div><div className="bag-summary"><span>Subtotal</span><strong>₹{bagTotal.toLocaleString('en-IN')}</strong></div><button className="checkout-button" type="button" onClick={() => { setBagOpen(false); notify('Checkout is a demo flow in this frontend prototype.') }}>Continue to checkout <Icon name="arrow" size={17} /></button><p className="bag-footnote">Each piece is packed and sent by its maker.</p></>
            ) : (
              <div className="bag-empty"><span><Icon name="bag" size={26} /></span><h3>Your bag is taking a quiet moment.</h3><p>Find something handmade that feels like you.</p><button className="outline-button" type="button" onClick={() => { setBagOpen(false); goToShop() }}>Explore the finds</button></div>
            )}
          </aside>
        </div>
      )}

      {selectedWorkshop && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedWorkshop(null) }}>
          <section className="workshop-modal" role="dialog" aria-modal="true" aria-labelledby="workshop-modal-title">
            <button className="icon-button modal-close" type="button" onClick={() => setSelectedWorkshop(null)} aria-label="Close workshop details"><Icon name="close" /></button>
            <img src={selectedWorkshop.image} alt="" />
            <div className="workshop-modal-body"><p className="eyebrow">A KALA CONNECT WORKSHOP</p><h2 id="workshop-modal-title">{selectedWorkshop.title}</h2><p className="workshop-modal-maker">{selectedWorkshop.maker} · {selectedWorkshop.place}</p><p>{selectedWorkshop.description}</p><div className="modal-action-row"><strong>{selectedWorkshop.price} <small>per person</small></strong><button className="checkout-button" type="button" onClick={() => { setSelectedWorkshop(null); notify('Workshop interest noted. Booking is a demo flow.') }}>I’m interested <Icon name="arrow" size={17} /></button></div></div>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  )
}

export default App
