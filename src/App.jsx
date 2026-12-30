import { useEffect, useMemo, useState } from 'react'
import './App.css'

const categories = [
  { name: 'Pottery', key: 'Pottery', note: 'Earth, shaped slowly', count: 'Explore the craft', image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=85' },
  { name: 'Textiles', key: 'Textiles', note: 'Threads with a past', count: 'Explore the craft', image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=700&q=85' },
  { name: 'Art & print', key: 'Art', note: 'Stories for your walls', count: 'Explore the craft', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=700&q=85' },
  { name: 'Home objects', key: 'Home', note: 'Little things, made well', count: 'Explore the craft', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=85' },
]

async function requestApi(path, options = {}) {
  const response = await fetch(path, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Kala Connect could not reach the server.')
  return data
}

function getSessionId() {
  const storageKey = 'kala-connect-session'
  try {
    const existing = window.localStorage.getItem(storageKey)
    if (existing) return existing
    const newId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : 'kala-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    window.localStorage.setItem(storageKey, newId)
    return newId
  } catch {
    return 'kala-' + Date.now() + '-' + Math.random().toString(36).slice(2)
  }
}

function formatPrice(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN')
}

function formatWorkshopDate(value) {
  const date = new Date(value + 'T12:00:00')
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    .format(date)
    .toUpperCase()
}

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

function getPageView() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/maker') return 'maker'
  if (path === '/shop') return 'shop'
  return 'home'
}

function RoleLanding() {
  return (
    <section className="role-landing section-wrap" aria-labelledby="role-landing-title">
      <div className="role-landing-intro"><p className="eyebrow">WELCOME TO KALA CONNECT</p><h1 id="role-landing-title">Made by makers.<br /><em>Found by you.</em></h1><p>Choose where you’d like to begin.</p></div>
      <div className="role-choice-grid">
        <a className="role-choice-card role-choice-customer" href="/shop">
          <div className="role-choice-image"><img src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=85" alt="Handmade pottery displayed on a shelf" /><span className="role-card-index">01 / CUSTOMER</span></div>
          <div className="role-choice-copy"><div><h2>I’m here to shop</h2><p>Discover handmade pieces, save favourites and place a demo order.</p></div><span className="role-choice-arrow"><Icon name="arrow" size={20} /></span></div>
        </a>
        <a className="role-choice-card role-choice-maker" href="/maker">
          <div className="role-choice-image"><img src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=85" alt="A craft maker working with clay in a studio" /><span className="role-card-index">02 / MAKER</span></div>
          <div className="role-choice-copy"><div><h2>I make things</h2><p>Open your studio, add a product or update a listing.</p></div><span className="role-choice-arrow"><Icon name="arrow" size={20} /></span></div>
        </a>
      </div>
    </section>
  )
}

const emptyProduct = { name: '', category: 'Pottery', place: '', price: '', badge: '', image: '' }

function MakerDashboard({ makers, products, onSave, onCreateMaker, onUploadImage, notify }) {
  const [makerId, setMakerId] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState(emptyProduct)
  const [productImageFile, setProductImageFile] = useState(null)
  const [showMakerForm, setShowMakerForm] = useState(false)
  const [makerDraft, setMakerDraft] = useState({ name: '', craft: '', place: '', story: '', image: '' })
  const [makerImageFile, setMakerImageFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const maker = makers.find((item) => item.id === makerId) || makers[0]
  const makerProducts = products.filter((product) => product.makerId === maker?.id)

  function startNewProduct() {
    setEditingId(null)
    setProductImageFile(null)
    setDraft({ ...emptyProduct, place: maker?.place || '' })
  }

  function startEditing(product) {
    setEditingId(product.id)
    setProductImageFile(null)
    setDraft({ name: product.name, category: product.category, place: product.place, price: String(product.price), badge: product.badge || '', image: product.image })
  }

  async function submitProduct(event) {
    event.preventDefault()
    if (!maker) return
    setSaving(true)
    try {
      const image = productImageFile ? await onUploadImage(productImageFile) : draft.image
      await onSave({ ...draft, image, makerId: maker.id, price: Number(draft.price) }, editingId)
      setEditingId(null)
      setProductImageFile(null)
      setDraft({ ...emptyProduct, place: maker.place })
      notify(editingId ? 'Product updated in the marketplace.' : 'New product added to the marketplace.')
    } catch (error) {
      notify(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function submitMaker(event) {
    event.preventDefault()
    setSaving(true)
    try {
      const image = makerImageFile ? await onUploadImage(makerImageFile) : makerDraft.image
      const created = await onCreateMaker({ ...makerDraft, image })
      setMakerId(created.id)
      setMakerDraft({ name: '', craft: '', place: '', story: '', image: '' })
      setMakerImageFile(null)
      setShowMakerForm(false)
      setEditingId(null)
      setDraft({ ...emptyProduct, place: created.place })
      notify('Maker profile created. Add a product to publish your first listing.')
    } catch (error) {
      notify(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (!makers.length) return <section className="maker-dashboard section-wrap"><p>Maker profiles are loading. Try again in a moment.</p></section>

  return (
    <section className="maker-dashboard section-wrap" aria-labelledby="maker-dashboard-title">
      <div className="maker-dashboard-heading">
        <div><p className="eyebrow">MAKER WORKSPACE</p><h1 id="maker-dashboard-title">Your studio.</h1><p>Manage your handmade listings. Changes appear in the customer marketplace.</p></div>
        <div className="maker-profile-controls"><label className="maker-profile-picker">Maker profile
            <select value={maker?.id || ''} onChange={(event) => { setMakerId(event.target.value); setEditingId(null); setProductImageFile(null); setDraft(emptyProduct) }}>
              {makers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.place}</option>)}
            </select>
          </label><button className="maker-text-button" type="button" onClick={() => setShowMakerForm((open) => !open)}>{showMakerForm ? 'Cancel' : '+ Create maker profile'}</button></div>
      </div>
      {showMakerForm && <form className="maker-product-form maker-create-form" onSubmit={submitMaker}>
        <div className="maker-panel-heading"><div><p className="eyebrow">NEW MAKER</p><h2>Create a maker profile</h2></div></div>
        <div className="maker-create-fields">
          <label>Maker or studio name<input required maxLength="100" value={makerDraft.name} onChange={(event) => setMakerDraft({ ...makerDraft, name: event.target.value })} placeholder="Your name or studio" /></label>
          <label>Craft<input required maxLength="100" value={makerDraft.craft} onChange={(event) => setMakerDraft({ ...makerDraft, craft: event.target.value })} placeholder="e.g. Hand weaving" /></label>
          <label>Location<input required maxLength="100" value={makerDraft.place} onChange={(event) => setMakerDraft({ ...makerDraft, place: event.target.value })} placeholder="City, State" /></label>
          <label>Maker story<textarea required maxLength="500" rows="3" value={makerDraft.story} onChange={(event) => setMakerDraft({ ...makerDraft, story: event.target.value })} placeholder="A few lines about your craft" /></label>
          <label>Profile photo <span className="maker-optional">Choose a local file or use an HTTPS image URL</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setMakerImageFile(event.target.files?.[0] || null)} />{makerImageFile && <span className="selected-file-name">Selected: {makerImageFile.name}</span>}<input type="text" value={makerDraft.image} onChange={(event) => setMakerDraft({ ...makerDraft, image: event.target.value })} placeholder="https://…" required={!makerImageFile} /></label>
        </div>
        <button className="maker-primary-button" type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create maker profile'} <Icon name="arrow" size={16} /></button>
      </form>}
      <div className="maker-stats-row"><div><span>Active listings</span><strong>{makerProducts.length}</strong></div><div><span>Maker</span><strong>{maker?.name}</strong></div><button className="maker-primary-button" type="button" onClick={startNewProduct}>+ Add a product</button></div>
      <div className="maker-workspace-grid">
        <section className="maker-listings-panel" id="maker-listings"><div className="maker-panel-heading"><div><p className="eyebrow">YOUR CATALOGUE</p><h2>Products</h2></div><span>{makerProducts.length} listings</span></div>
          {makerProducts.length ? <div className="maker-listings">{makerProducts.map((product) => <article className="maker-listing" key={product.id}><img src={product.image} alt="" /><div className="maker-listing-info"><strong>{product.name}</strong><span>{product.category} · {product.place}</span><b>{formatPrice(product.price)}</b></div><button className="outline-button maker-edit-button" type="button" onClick={() => startEditing(product)}>Edit</button></article>)}</div> : <div className="maker-no-listings"><h3>No products for this maker yet.</h3><p>Add a listing to show it in the customer marketplace.</p></div>}
        </section>
        <form className="maker-product-form" onSubmit={submitProduct}>
          <div className="maker-panel-heading"><div><p className="eyebrow">{editingId ? 'UPDATE A LISTING' : 'NEW LISTING'}</p><h2>{editingId ? 'Edit product' : 'Add a product'}</h2></div>{editingId && <button className="maker-text-button" type="button" onClick={startNewProduct}>Cancel edit</button>}</div>
          <label>Product name<input required maxLength="100" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Hand-thrown blue vase" /></label>
          <div className="maker-form-row"><label>Category<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}><option>Pottery</option><option>Textiles</option><option>Art</option><option>Home</option></select></label><label>Price (₹)<input required type="number" min="0" max="10000000" step="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="1200" /></label></div>
          <label>Made in<input required maxLength="100" value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} placeholder="City, State" /></label>
          <label>Short badge <span className="maker-optional">optional</span><input maxLength="80" value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} placeholder="Small batch" /></label>
          <label>Product photo <span className="maker-optional">Choose a local file or use an HTTPS image URL</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setProductImageFile(event.target.files?.[0] || null)} />{productImageFile && <span className="selected-file-name">Selected: {productImageFile.name}</span>}<input type="text" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="https://…" required={!productImageFile} /></label>
          <button className="maker-primary-button maker-submit-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save product changes' : 'Publish product'} <Icon name="arrow" size={16} /></button>
          <p className="maker-form-note">Upload a JPEG, PNG or WebP up to 4 MB, or add an HTTPS image URL.</p>
        </form>
      </div>
      <aside className="maker-demo-notice"><strong>Prototype note</strong><span>Maker profile switching is for the project demo. Real maker accounts and sign-in permissions are not connected yet.</span></aside>
    </section>
  )
}

function App() {
  const [sessionId] = useState(getSessionId)
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [showSaved, setShowSaved] = useState(false)
  const [products, setProducts] = useState([])
  const [makers, setMakers] = useState([])
  const [workshops, setWorkshops] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [bagOpen, setBagOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedWorkshop, setSelectedWorkshop] = useState(null)
  const [toast, setToast] = useState('')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const view = getPageView()
  const [orders, setOrders] = useState([])
  const [lastOrder, setLastOrder] = useState(null)

  useEffect(() => {
    let active = true
    const encodedSession = encodeURIComponent(sessionId)
    async function loadPageData() {
      try {
        const results = await Promise.all([
          requestApi('/api/products'),
          requestApi('/api/makers'),
          requestApi('/api/workshops'),
          requestApi('/api/cart?sessionId=' + encodedSession),
          requestApi('/api/saved?sessionId=' + encodedSession),
          requestApi('/api/orders?sessionId=' + encodedSession),
        ])
        if (!active) return
        setProducts(results[0].items)
        setMakers(results[1].items)
        setWorkshops(results[2].items)
        setCartItems(results[3].items)
        setSavedIds(results[4].productIds)
        setOrders(results[5].items)
      } catch (error) {
        if (active) setLoadError(error.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadPageData()
    return () => { active = false }
  }, [sessionId])

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      const matchesSaved = !showSaved || savedIds.includes(product.id)
      const searchable = [product.name, product.maker, product.category, product.place].join(' ').toLowerCase()
      return matchesCategory && matchesSaved && (!search || searchable.includes(search))
    })
  }, [activeCategory, products, query, savedIds, showSaved])

  const bagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const bagTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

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

  async function toggleSaved(product) {
    const wasSaved = savedIds.includes(product.id)
    try {
      const result = await requestApi('/api/saved/' + encodeURIComponent(product.id), {
        method: wasSaved ? 'DELETE' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: wasSaved ? undefined : JSON.stringify({ sessionId }),
      })
      setSavedIds(result.productIds)
      notify(wasSaved ? product.name + ' removed from your saved list' : product.name + ' saved for later')
    } catch (error) {
      notify(error.message)
    }
  }

  async function addToBag(product) {
    try {
      const result = await requestApi('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, productId: product.id }),
      })
      setCartItems(result.items)
      notify(product.name + ' added to your bag')
    } catch (error) {
      notify(error.message)
    }
  }

  async function removeFromBag(product) {
    try {
      const result = await requestApi('/api/cart/items/' + encodeURIComponent(product.id) + '?sessionId=' + encodeURIComponent(sessionId), { method: 'DELETE' })
      setCartItems(result.items)
    } catch (error) {
      notify(error.message)
    }
  }

  async function saveMakerProduct(product, productId) {
    const result = await requestApi(productId ? '/api/maker/products/' + encodeURIComponent(productId) : '/api/maker/products', {
      method: productId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    })
    setProducts((current) => productId
      ? current.map((item) => item.id === productId ? result.product : item)
      : [...current, result.product])
    return result.product
  }

  async function uploadMakerImage(file) {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Choose a JPEG, PNG, or WebP image.')
    }
    if (file.size > 4 * 1024 * 1024) throw new Error('Choose an image smaller than 4 MB.')
    const result = await requestApi('/api/maker/uploads', {
      method: 'POST',
      headers: { 'Content-Type': file.type },
      body: file,
    })
    return result.image
  }

  async function createMakerProfile(profile) {
    const result = await requestApi('/api/makers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    setMakers((current) => [...current, result.maker].sort((a, b) => a.name.localeCompare(b.name)))
    return result.maker
  }

  async function placeDemoOrder() {
    try {
      const result = await requestApi('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      setLastOrder(result.order)
      setOrders((current) => [result.order, ...current])
      setCartItems([])
      notify('Demo order placed. No payment was collected.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function saveWorkshopInterest(workshop) {
    try {
      await requestApi('/api/workshop-interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, workshopId: workshop.id }),
      })
      setSelectedWorkshop(null)
      notify('Workshop interest saved. This does not reserve a spot.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function submitNewsletter(event) {
    event.preventDefault()
    if (!email.trim()) return
    try {
      await requestApi('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setSubscribed(true)
      setEmail('')
    } catch (error) {
      notify(error.message)
    }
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
          {view === 'shop' ? <><a href="/shop#discover">Discover</a><a href="/shop#makers">Our makers</a><a href="/shop#workshops">Workshops</a><a href="/shop#story">Our story</a><a className="nav-action-link" href="/maker">Maker studio</a></> : view === 'maker' ? <><a href="/maker#maker-dashboard-title">Workspace</a><a href="/maker#maker-listings">My products</a><a className="nav-action-link" href="/shop">Customer shop</a></> : <><a href="/shop">Customer shop</a><a className="nav-action-link" href="/maker">Maker studio</a></>}
        </nav>
        <div className="header-actions">
          {view === 'shop' && <><button className={'saved-link ' + (showSaved ? 'is-active' : '')} type="button" onClick={() => { setShowSaved((current) => !current); setActiveCategory('All'); setQuery(''); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }} aria-label={showSaved ? 'Show all items' : 'Show saved items, ' + savedIds.length + ' saved'}>
            <Icon name="heart" size={18} /><span>Saved</span>{savedIds.length > 0 && <span className="saved-count">{savedIds.length}</span>}
          </button>
          <button className="bag-button" type="button" onClick={() => setBagOpen(true)}><Icon name="bag" size={18} /><span>Bag</span><span className="bag-count">{bagCount}</span></button></>}
        </div>
      </header>

      <main>
        {view === 'home' ? <RoleLanding /> : view === 'maker' ? <MakerDashboard makers={makers} products={products} onSave={saveMakerProduct} onCreateMaker={createMakerProfile} onUploadImage={uploadMakerImage} notify={notify} /> : <>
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
          {loading ? (
            <div className="empty-state" role="status"><span className="empty-icon"><Icon name="spark" size={24} /></span><h3>Finding the good stuff.</h3><p>Loading Kala Connect from the local database.</p></div>
          ) : loadError ? (
            <div className="empty-state" role="alert"><span className="empty-icon"><Icon name="spark" size={24} /></span><h3>Could not reach Kala Connect.</h3><p>{loadError} Start the app with <strong>npm run dev</strong>, then reload this page.</p><button className="outline-button" type="button" onClick={() => window.location.reload()}>Try again</button></div>
          ) : filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <article className="product-card" key={product.id} style={{ '--card-index': index }}>
                  <div className="product-image-wrap">
                    <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button className={'save-button ' + (savedIds.includes(product.id) ? 'is-saved' : '')} type="button" onClick={() => toggleSaved(product)} aria-label={savedIds.includes(product.id) ? 'Remove ' + product.name + ' from saved items' : 'Save ' + product.name} aria-pressed={savedIds.includes(product.id)}><Icon name="heart" size={18} /></button>
                    <button className="quick-add" type="button" onClick={() => addToBag(product)}>Add to bag <Icon name="arrow" size={16} /></button>
                  </div>
                  <div className="product-info">
                    <div className="product-title-row"><h3>{product.name}</h3><span>{formatPrice(product.price)}</span></div>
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
                <div className="workshop-image-wrap"><img src={workshop.image} alt="" loading="lazy" /><span className="workshop-date">{formatWorkshopDate(workshop.date)}</span></div>
                <div className="workshop-card-content"><div><p className="workshop-maker">with {workshop.maker}</p><h3>{workshop.title}</h3></div><div className="workshop-details"><span>{workshop.place}</span><strong>{formatPrice(workshop.price)}</strong></div><button className="workshop-link" type="button" onClick={() => setSelectedWorkshop(workshop)}>Explore this workshop <Icon name="arrow" size={16} /></button></div>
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
                <div className="newsletter-success" role="status"><span className="success-check">✓</span><div><strong>You’re on the list.</strong><span>Your email is saved in the local database.</span></div></div>
              ) : (
                <form className="newsletter-form" onSubmit={submitNewsletter}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit">Count me in <Icon name="arrow" size={17} /></button></form>
              )}
              <span className="newsletter-note">Saved locally for this prototype. No emails are sent yet.</span>
            </div>
          </div>
        </section>
        </>}
      </main>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand-block"><a className="brand brand-footer" href="#top"><BrandMark /><span>Kala<span className="brand-light">Connect</span></span></a><p>Good work, closer to home.</p></div>
          <div className="footer-links"><span>EXPLORE</span><a href="/shop#shop">Shop the finds</a><a href="/shop#makers">Meet the makers</a><a href="/shop#workshops">Join a workshop</a></div>
          <div className="footer-links"><span>THE DETAILS</span><a href="/shop#story">Our story</a><a href="/shop#story">How it works</a><a href="mailto:hello@kalaconnect.example">Say hello</a></div>
          <div className="footer-signoff"><span>MADE WITH CARE, IN INDIA</span><div className="footer-stamp">कला</div></div>
        </div>
        <div className="footer-bottom section-wrap"><span>© 2026 Kala Connect · A full-stack project prototype</span><a href="#top">Back to top ↑</a></div>
      </footer>

      {bagOpen && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setBagOpen(false) }}>
          <aside className="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title">
            <div className="drawer-heading"><div><p className="eyebrow">YOUR LITTLE COLLECTION</p><h2 id="bag-title">Your bag <span>({bagCount})</span></h2></div><button className="icon-button" type="button" onClick={() => setBagOpen(false)} aria-label="Close bag"><Icon name="close" /></button></div>
            {cartItems.length ? (
              <><div className="bag-lines">{cartItems.map((item) => <div className="bag-line" key={item.id}><img src={item.image} alt="" /><div className="bag-line-info"><strong>{item.name}</strong><span>by {item.maker} · Qty {item.quantity}</span><b>{formatPrice(item.price * item.quantity)}</b></div><button type="button" className="remove-item" onClick={() => removeFromBag(item)}>Remove</button></div>)}</div><div className="bag-summary"><span>Subtotal</span><strong>{formatPrice(bagTotal)}</strong></div><button className="checkout-button" type="button" onClick={placeDemoOrder}>Place demo order <Icon name="arrow" size={17} /></button><p className="bag-footnote">Demo checkout records the order. No payment or shipping details are collected.</p></>
            ) : (
              <div className="bag-empty"><span><Icon name="bag" size={26} /></span><h3>Your bag is taking a quiet moment.</h3><p>Find something handmade that feels like you.</p><button className="outline-button" type="button" onClick={() => { setBagOpen(false); goToShop() }}>Explore the finds</button></div>
            )}
            {lastOrder && <div className="order-confirmation" role="status"><strong>Order placed</strong><span>Reference: {lastOrder.id.slice(0, 8).toUpperCase()}</span><span>{formatPrice(lastOrder.total)} · demo order</span></div>}
            {orders.length > 0 && <section className="order-history"><div className="maker-panel-heading"><div><p className="eyebrow">CUSTOMER ACCOUNT</p><h2>Recent orders</h2></div></div>{orders.slice(0, 5).map((order) => <div className="order-history-row" key={order.id}><span>#{order.id.slice(0, 8).toUpperCase()} · {order.itemCount} item{order.itemCount === 1 ? '' : 's'}</span><strong>{formatPrice(order.total)}</strong></div>)}</section>}
          </aside>
        </div>
      )}

      {selectedWorkshop && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedWorkshop(null) }}>
          <section className="workshop-modal" role="dialog" aria-modal="true" aria-labelledby="workshop-modal-title">
            <button className="icon-button modal-close" type="button" onClick={() => setSelectedWorkshop(null)} aria-label="Close workshop details"><Icon name="close" /></button>
            <img src={selectedWorkshop.image} alt="" />
            <div className="workshop-modal-body"><p className="eyebrow">A KALA CONNECT WORKSHOP</p><h2 id="workshop-modal-title">{selectedWorkshop.title}</h2><p className="workshop-modal-maker">with {selectedWorkshop.maker} · {selectedWorkshop.place}</p><p>{selectedWorkshop.description}</p><div className="modal-action-row"><strong>{formatPrice(selectedWorkshop.price)} <small>per person</small></strong><button className="checkout-button" type="button" onClick={() => saveWorkshopInterest(selectedWorkshop)}>Save my interest <Icon name="arrow" size={17} /></button></div></div>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  )
}

export default App
