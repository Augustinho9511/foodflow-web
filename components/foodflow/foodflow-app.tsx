'use client'

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Clock3, Flame, LockKeyhole, LogOut, MapPin, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Star, Trash2, UserRound, X, Eye, EyeOff, UtensilsCrossed, PackageCheck, Pencil, Power, LoaderCircle } from 'lucide-react'
import { categories, createOrderRequest, createProductRequest, deleteProductRequest, fetchProductsRequest, fetchUserOrdersRequest, formatPrice, getDefaultImageForCategory, initialOrders, initialProducts, loginRequest, registerRequest, updateProductRequest, type CartLine, type Product, type Role, type User } from '@/lib/foodflow-data'

type Order = (typeof initialOrders)[number]
type CustomerProfile = { fullName: string; phone: string; cpf: string; cep: string; street: string; number: string; complement: string; neighborhood: string; city: string; state: string }
const emptyProfile: CustomerProfile = { fullName: 'Marina Costa', phone: '', cpf: '', cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' }
const STORAGE_USER_KEY = 'foodflow_user'

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxWidth = 640
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => reject(new Error('Não foi possível processar essa imagem.'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Não foi possível ler essa imagem.'))
    reader.readAsDataURL(file)
  })
}

function Brand({ compact = false, onClick }: { compact?: boolean; onClick?: () => void }) {
  const content = <><span className="grid size-11 place-items-center rounded-2xl border-2 border-foreground bg-primary text-primary-foreground shadow-[3px_3px_0_var(--foreground)] transition group-hover:-translate-y-0.5"><UtensilsCrossed size={21} strokeWidth={2.5} /></span>{!compact && <span className="font-serif text-[25px] font-bold tracking-[-0.05em]">Food<em className="text-primary">Flow</em></span>}</>
  const className = "group flex shrink-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
  return onClick ? <button type="button" aria-label="Voltar ao cardápio principal" onClick={onClick} className={className}>{content}</button> : <div className={className}>{content}</div>
}

function AuthScreen({ onLogin }: { onLogin: (user: User) => void }) {
  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<Role>('ROLE_CUSTOMER')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const authenticatedUser =
        tab === 'signup'
          ? await registerRequest(name, email, password, role)
          : await loginRequest(email, password)
      onLogin(authenticatedUser)
    } catch (requestError) {
      setError(
        requestError instanceof Error && requestError.message.includes('Failed to fetch')
          ? 'API indisponível no momento. Verifique se o backend está rodando na porta 8080 ou entre no modo demonstração.'
          : requestError instanceof Error
            ? requestError.message
            : 'Não foi possível concluir a solicitação.'
      )
    } finally {
      setLoading(false)
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
    <div className="grid w-full max-w-[1000px] overflow-hidden rounded-[30px] border border-border bg-card shadow-xl shadow-neutral-900/5 md:grid-cols-[1fr_1fr]">
      <section className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden bg-secondary p-10 md:flex">
        <div className="absolute inset-0 bg-cover bg-center opacity-90" style={{ backgroundImage: "url('/images/foodflow-hero.png')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/5 to-transparent" />
        <div className="relative z-10"><Brand /></div>
        <div className="relative z-10 max-w-sm text-white"><div className="mb-5 flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-sm font-semibold backdrop-blur-sm"><Flame size={15} /> Feito na hora, do seu jeito</div><h1 className="text-balance text-4xl font-extrabold leading-tight">Um bom dia começa com comida boa.</h1><p className="mt-3 text-sm leading-relaxed text-white/85">Seus sabores favoritos, preparados com carinho e entregues fresquinhos.</p></div>
      </section>
      <section className="flex flex-col justify-center px-6 py-9 sm:px-12 md:px-14">
        <div className="mb-8 md:hidden"><Brand /></div>
        <div className="mb-8"><p className="mb-2 text-sm font-semibold text-primary">Que bom ter você aqui</p><h2 className="text-3xl font-bold tracking-tight">{tab === 'login' ? 'Entre na sua conta' : 'Crie sua conta'}</h2><p className="mt-2 text-sm text-muted-foreground">{tab === 'login' ? 'Acesse para pedir seus pratos favoritos.' : 'É rapidinho. Seu próximo prato favorito espera.'}</p></div>
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-secondary p-1"><button type="button" onClick={() => { setTab('login'); setError('') }} className={`rounded-lg py-2.5 text-sm font-semibold transition ${tab === 'login' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}>Entrar</button><button type="button" onClick={() => { setTab('signup'); setError('') }} className={`rounded-lg py-2.5 text-sm font-semibold transition ${tab === 'signup' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}>Criar conta</button></div>
        <form onSubmit={submit} className="space-y-4">
          {tab === 'signup' && <label className="block text-sm font-medium">Seu nome<input required value={name} onChange={e => setName(e.target.value)} placeholder="Como podemos chamar você?" className="mt-2 h-12 w-full rounded-xl border border-input bg-card px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>}
          <label className="block text-sm font-medium">E-mail<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" className="mt-2 h-12 w-full rounded-xl border border-input bg-card px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
          <label className="block text-sm font-medium">Senha<div className="relative mt-2"><input required minLength={6} type={visible ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" className="h-12 w-full rounded-xl border border-input bg-card px-4 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" /><button type="button" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground">{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={role === 'ROLE_ADMIN'} onChange={e => setRole(e.target.checked ? 'ROLE_ADMIN' : 'ROLE_CUSTOMER')} className="size-4 accent-primary" /> {tab === 'signup' ? 'Cadastrar como administrador' : 'Entrar como administrador (demo)'}</label>
          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">{error}</p>}
          <button disabled={loading} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:brightness-95 disabled:opacity-70">{loading ? <><LoaderCircle size={18} className="animate-spin" /> {tab === 'signup' ? 'Criando conta...' : 'Entrando...'}</> : tab === 'login' ? 'Entrar' : 'Criar conta'}<ArrowRight size={17} /></button>
        </form>
        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
        <button type="button" onClick={() => onLogin({ id: 'demo-customer', name: 'Marina Costa', email: 'marina@email.com', role: 'ROLE_CUSTOMER' })} className="h-12 rounded-xl border border-border text-sm font-semibold transition hover:bg-secondary">Explorar como cliente</button>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><LockKeyhole size={13} /> Seus dados estão protegidos</p>
      </section>
    </div>
  </main>
}

function Header({ user, cartCount, query, onQueryChange, onHome, onCart, onOrders, onAdmin, onProfile, onLogout }: { user: User; cartCount: number; query: string; onQueryChange: (query: string) => void; onHome: () => void; onCart: () => void; onOrders: () => void; onAdmin: () => void; onProfile: () => void; onLogout: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return <header className="sticky top-0 z-30 border-b-2 border-foreground bg-background">
    <div className="bg-primary text-primary-foreground"><div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-6 overflow-hidden whitespace-nowrap px-4 text-[10px] font-black uppercase tracking-[0.16em] sm:px-6 sm:text-xs"><span className="flex items-center gap-2"><Flame size={14} /> Grátis acima de R$ 60</span><span className="hidden items-center gap-2 md:flex"><UtensilsCrossed size={14} /> Hambúrgueres na chapa toda sexta</span><span className="hidden items-center gap-2 lg:flex"><Flame size={14} /> Sobremesas fresquinhas saindo do forno</span></div></div>
    <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"><Brand onClick={onHome} />
      <label htmlFor="header-product-search" className="hidden h-12 min-w-0 max-w-xl flex-1 items-center gap-3 rounded-full border-2 border-foreground bg-card px-4 md:flex"><Search size={19} className="shrink-0 text-muted-foreground" /><span className="sr-only">Buscar pratos</span><input id="header-product-search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Buscar pratos..." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" /></label>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">{user.role === 'ROLE_ADMIN' && <button type="button" onClick={onAdmin} className="hidden px-3 py-2 text-sm font-bold text-primary sm:block">Painel admin</button>}<button type="button" onClick={onOrders} aria-label="Abrir meus pedidos" className="group hidden h-12 items-center gap-2 rounded-full border-2 border-foreground bg-card py-1 pl-1.5 pr-4 text-sm font-bold shadow-[3px_3px_0_var(--foreground)] transition hover:translate-y-0.5 hover:shadow-none sm:flex"><span className="grid size-8 place-items-center rounded-full bg-secondary text-foreground transition group-hover:bg-primary group-hover:text-primary-foreground"><PackageCheck size={17} /></span><span>Meus pedidos</span><ArrowRight size={14} aria-hidden="true" className="text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" /></button>
        <button type="button" aria-label="Abrir carrinho" onClick={onCart} className="relative grid size-12 place-items-center rounded-full border-2 border-foreground bg-primary text-primary-foreground shadow-[3px_3px_0_var(--foreground)] transition hover:translate-y-0.5 hover:shadow-none"><ShoppingBag size={21} />{cartCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-foreground text-[10px] font-bold text-background">{cartCount}</span>}</button>
        <div className="relative"><button type="button" aria-label="Menu do usuário" onClick={() => setMenuOpen(!menuOpen)} className="grid size-12 place-items-center rounded-full border-2 border-foreground bg-foreground text-sm font-bold text-background transition hover:scale-105">{user.name.split(' ').map(part => part[0]).slice(0,2).join('')}</button>{menuOpen && <div className="absolute right-0 top-14 z-50 w-56 rounded-2xl border-2 border-foreground bg-card p-2 shadow-[4px_4px_0_var(--foreground)]"><div className="border-b border-border px-3 py-2"><p className="text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div><button type="button" onClick={() => { onProfile(); setMenuOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-secondary"><UserRound size={16} /> Meu perfil</button>{user.role !== 'ROLE_ADMIN' && <button type="button" onClick={() => { onAdmin(); setMenuOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-secondary"><SlidersHorizontal size={16} /> Ver admin (demo)</button>}<button type="button" onClick={onLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-destructive hover:bg-secondary"><LogOut size={16} /> Sair</button></div>}</div>
      </div>
    </div>
  </header>
}

function ProfilePage({ user, initial, onClose, onHome, onSave }: { user: User; initial: CustomerProfile; onClose: () => void; onHome: () => void; onSave: (profile: CustomerProfile) => void }) {
  const [values, setValues] = useState(initial)
  function update(key: keyof CustomerProfile, value: string) { setValues(current => ({ ...current, [key]: value })) }
  const fieldClass = 'mt-2 h-12 w-full border border-border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15'
  return <div className="min-h-screen bg-background">
    <header className="border-b-2 border-foreground"><div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6"><Brand onClick={onHome} /><button type="button" onClick={onClose} className="flex items-center gap-2 text-sm font-bold transition hover:text-primary"><ArrowLeft size={17} /> Voltar ao cardápio</button></div></header>
    <main className="mx-auto max-w-5xl px-4 py-9 sm:px-6 sm:py-14">
      <div className="mb-8 border-b border-foreground/20 pb-7 sm:mb-10"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">Sua conta FoodFlow</p><h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">Seus dados, do seu jeito.</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Adicione suas informações para deixar os próximos pedidos mais rápidos e a entrega mais tranquila.</p></div>
      <form onSubmit={event => { event.preventDefault(); onSave(values) }} className="grid gap-8 lg:grid-cols-[1fr_270px]">
        <div className="space-y-8">
          <section className="bg-card p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center bg-primary text-primary-foreground"><UserRound size={19} /></span><div><h2 className="font-bold">Informações pessoais</h2><p className="text-sm text-muted-foreground">Dados para identificar e contatar você.</p></div></div><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold">Nome completo<input required autoComplete="name" value={values.fullName} onChange={event => update('fullName', event.target.value)} className={fieldClass} placeholder="Seu nome" /></label><label className="text-sm font-semibold">E-mail<input type="email" value={user.email} readOnly className={`${fieldClass} cursor-not-allowed bg-secondary text-muted-foreground`} /><span className="mt-1 block text-xs font-normal text-muted-foreground">O e-mail da conta não pode ser alterado aqui.</span></label><label className="text-sm font-semibold">Celular<input type="tel" autoComplete="tel" value={values.phone} onChange={event => update('phone', event.target.value)} className={fieldClass} placeholder="(11) 99999-9999" /></label><label className="text-sm font-semibold">CPF <span className="font-normal text-muted-foreground">(opcional)</span><input inputMode="numeric" value={values.cpf} onChange={event => update('cpf', event.target.value)} className={fieldClass} placeholder="000.000.000-00" /></label></div></section>
          <section className="bg-card p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center bg-primary text-primary-foreground"><MapPin size={19} /></span><div><h2 className="font-bold">Endereço de entrega</h2><p className="text-sm text-muted-foreground">Onde você quer receber seus pedidos?</p></div></div><div className="grid gap-5 sm:grid-cols-6"><label className="text-sm font-semibold sm:col-span-2">CEP<input autoComplete="postal-code" value={values.cep} onChange={event => update('cep', event.target.value)} className={fieldClass} placeholder="00000-000" /></label><label className="text-sm font-semibold sm:col-span-4">Rua / Avenida<input autoComplete="address-line1" value={values.street} onChange={event => update('street', event.target.value)} className={fieldClass} placeholder="Nome da rua" /></label><label className="text-sm font-semibold sm:col-span-2">Número<input value={values.number} onChange={event => update('number', event.target.value)} className={fieldClass} placeholder="Nº" /></label><label className="text-sm font-semibold sm:col-span-4">Complemento <span className="font-normal text-muted-foreground">(opcional)</span><input autoComplete="address-line2" value={values.complement} onChange={event => update('complement', event.target.value)} className={fieldClass} placeholder="Apto, bloco, referência" /></label><label className="text-sm font-semibold sm:col-span-2">Bairro<input value={values.neighborhood} onChange={event => update('neighborhood', event.target.value)} className={fieldClass} placeholder="Seu bairro" /></label><label className="text-sm font-semibold sm:col-span-3">Cidade<input autoComplete="address-level2" value={values.city} onChange={event => update('city', event.target.value)} className={fieldClass} placeholder="Sua cidade" /></label><label className="text-sm font-semibold sm:col-span-1">UF<input autoComplete="address-level1" maxLength={2} value={values.state} onChange={event => update('state', event.target.value.toUpperCase())} className={fieldClass} placeholder="SP" /></label></div></section>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="h-12 border border-border px-6 text-sm font-bold transition hover:bg-secondary">Cancelar</button><button type="submit" className="h-12 bg-primary px-7 text-sm font-bold text-primary-foreground transition hover:brightness-95">Salvar informações</button></div>
        </div>
        <aside className="h-fit border-l-2 border-primary bg-secondary p-5"><p className="text-[11px] font-bold uppercase tracking-[0.16em]">Perfil do cliente</p><p className="mt-4 text-lg font-bold">{values.fullName || user.name}</p><p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p><div className="mt-5 border-t border-foreground/15 pt-4 text-sm leading-relaxed text-muted-foreground">Suas informações são usadas para facilitar o contato e a entrega dos pedidos.</div></aside>
      </form>
    </main>
  </div>
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return <article className="group overflow-hidden rounded-[22px] border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)] transition duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0_var(--foreground)]">
    <div className="relative aspect-[1.2/1] overflow-hidden bg-secondary"><img src={product.image} alt={product.name} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = getDefaultImageForCategory(product.category) }} className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /><span className="absolute left-3 top-3 rounded-full border border-foreground/20 bg-background/95 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-foreground">{product.category}</span><span className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-foreground/20 bg-background/95 px-2.5 py-1 text-xs font-bold text-foreground"><Star size={13} fill="currentColor" className="text-primary" />{product.rating}</span></div>
    <div className="p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-bold tracking-tight">{product.name}</h3><p className="mt-1 line-clamp-2 min-h-10 text-[13px] leading-5 text-muted-foreground">{product.description}</p></div></div><div className="mt-4 flex items-center justify-between gap-2"><span className="font-bold">{formatPrice(product.price)}</span><button type="button" onClick={() => onAdd(product)} className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-primary hover:text-primary-foreground active:scale-95"><Plus size={16} /> Adicionar</button></div></div>
  </article>
}

function Drawer({ children, title, onClose }: { children: ReactNode; title: string; onClose: () => void }) {
  return <div className="fixed inset-0 z-50"><button type="button" aria-label="Fechar painel" onClick={onClose} className="absolute inset-0 bg-neutral-950/35 backdrop-blur-[1px]" /><aside role="dialog" aria-modal="true" aria-label={title} className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-2xl"><div className="flex h-[74px] shrink-0 items-center justify-between border-b border-border px-5"><h2 className="text-lg font-bold">{title}</h2><button type="button" aria-label="Fechar" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-secondary"><X size={20} /></button></div>{children}</aside></div>
}

function CartDrawer({ cart, onClose, onChange, onRemove, onCheckout }: { cart: CartLine[]; onClose: () => void; onChange: (id: number, amount: number) => void; onRemove: (id: number) => void; onCheckout: () => void }) {
  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  return <Drawer title={`Seu carrinho (${cart.reduce((n, item) => n + item.quantity, 0)})`} onClose={onClose}>{cart.length === 0 ? <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><span className="mb-4 grid size-20 place-items-center rounded-full bg-secondary text-muted-foreground"><ShoppingBag size={32} /></span><h3 className="text-lg font-bold">Seu carrinho está vazio</h3><p className="mt-2 text-sm text-muted-foreground">Adicione algo gostoso e ele aparece aqui.</p><button type="button" onClick={onClose} className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Explorar cardápio</button></div> : <><div className="flex-1 space-y-4 overflow-y-auto p-5">{cart.map(({ product, quantity }) => <div key={product.id} className="flex gap-3 border-b border-border pb-4"><img src={product.image} alt="" className="size-[76px] rounded-xl object-cover" /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><h3 className="truncate text-sm font-semibold">{product.name}</h3><button type="button" aria-label={`Remover ${product.name}`} onClick={() => onRemove(product.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button></div><p className="mt-1 text-sm text-muted-foreground">{formatPrice(product.price)}</p><div className="mt-2 flex items-center gap-3"><div className="flex items-center gap-3 rounded-lg border border-border px-2 py-1"><button type="button" aria-label="Diminuir quantidade" onClick={() => onChange(product.id, -1)}><Minus size={14} /></button><span className="min-w-4 text-center text-sm font-semibold">{quantity}</span><button type="button" aria-label="Aumentar quantidade" onClick={() => onChange(product.id, 1)}><Plus size={14} /></button></div><span className="text-sm font-semibold">{formatPrice(product.price * quantity)}</span></div></div></div>)}</div><div className="border-t border-border p-5"><div className="mb-4 flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span className="font-bold">{formatPrice(subtotal)}</span></div><div className="mb-4 flex justify-between text-sm"><span className="text-muted-foreground">Entrega</span><span className="font-semibold text-primary">Grátis</span></div><button type="button" onClick={onCheckout} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition hover:brightness-95">Finalizar pedido <ArrowRight size={17} /></button><p className="mt-3 text-center text-xs text-muted-foreground">Entrega estimada: 25–35 min</p></div></>}</Drawer>
}

function OrdersDrawer({ orders, onClose, onCancel }: { orders: Order[]; onClose: () => void; onCancel: (id: string | number) => void }) {
  return <Drawer title="Meus pedidos" onClose={onClose}><div aria-label="Lista de pedidos" className="flex-1 space-y-4 overflow-y-auto bg-secondary/50 p-5">{orders.length === 0 ? <div className="flex h-full flex-col items-center justify-center text-center"><span className="grid size-16 place-items-center rounded-full border-2 border-foreground bg-background shadow-[3px_3px_0_var(--foreground)]"><PackageCheck size={27} className="text-primary" /></span><h3 className="mt-5 text-lg font-bold">Ainda não há pedidos</h3><p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">Quando você fizer um pedido, poderá acompanhar o status por aqui.</p><button type="button" onClick={onClose} className="mt-5 rounded-full border-2 border-foreground bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[2px_2px_0_var(--foreground)]">Explorar cardápio</button></div> : orders.map(order => <article key={order.id} className="rounded-2xl border-2 border-foreground bg-background p-4 shadow-[3px_3px_0_var(--foreground)]"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><PackageCheck size={19} /></span><div><p className="font-bold">Pedido #{order.id}</p><p className="mt-1 text-xs text-muted-foreground">{order.date}</p></div></div><span className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${order.status === 'Entregue' ? 'border-foreground/20 bg-secondary text-foreground' : order.status === 'Cancelado' ? 'border-foreground/20 bg-secondary text-muted-foreground' : 'border-primary/40 bg-primary/10 text-foreground'}`}>{order.status === 'Entregue' ? <Check size={13} /> : order.status === 'Cancelado' ? <X size={13} /> : <Clock3 size={13} />}{order.status}</span></div><p className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">{order.items}</p><div className="mt-3 flex items-center justify-between"><span className="text-sm text-muted-foreground">Total do pedido</span><span className="text-lg font-extrabold">{formatPrice(order.total)}</span></div>{order.status === 'Pendente' && <button type="button" onClick={() => onCancel(order.id)} className="mt-4 rounded-full border border-foreground/20 px-3 py-1.5 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary">Cancelar pedido</button>}{order.status === 'Em preparo' && <div className="mt-4 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-foreground"><Clock3 size={15} className="text-primary" /> Seu pedido está sendo preparado</div>}</article>)}</div></Drawer>
}

function AdminPanel({ products, onClose, onHome, onToggle, onDelete, onNew, onEdit }: { products: Product[]; onClose: () => void; onHome: () => void; onToggle: (id: number) => void; onDelete: (id: number) => void; onNew: () => void; onEdit: (product: Product) => void }) {
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-background"><header className="sticky top-0 z-10 border-b border-border bg-card"><div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6"><div className="flex items-center gap-3"><button type="button" onClick={onClose} aria-label="Voltar ao cardápio" className="grid size-10 place-items-center rounded-xl border border-border hover:bg-secondary"><ArrowLeft size={18} /></button><Brand onClick={onHome} /><span className="hidden rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground sm:inline">Admin</span></div><button type="button" onClick={onNew} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus size={17} /> Novo produto</button></div></header><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><p className="text-sm font-semibold text-primary">GERENCIAMENTO</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Cardápio</h1><p className="mt-2 text-sm text-muted-foreground">Gerencie os produtos salvos no banco de dados que aparecem na sua vitrine.</p>{products.length === 0 ? <div className="mt-7 rounded-2xl border border-dashed border-border bg-card py-16 text-center"><p className="font-semibold">Nenhum produto cadastrado no banco</p><p className="mt-1 text-sm text-muted-foreground">Clique em &ldquo;Novo produto&rdquo; para cadastrar o primeiro item da vitrine.</p></div> : <div className="mt-7 overflow-hidden rounded-2xl border border-border bg-card"><div className="hidden grid-cols-[minmax(240px,1.5fr)_1fr_120px_170px] gap-4 border-b border-border bg-secondary/60 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid"><span>Produto</span><span>Categoria</span><span>Preço</span><span className="text-right">Ações</span></div><div className="divide-y divide-border">{products.map(product => <div key={product.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(240px,1.5fr)_1fr_120px_170px] sm:items-center sm:gap-4 sm:px-5"><div className="flex items-center gap-3"><img src={product.image} alt="" className="size-14 rounded-xl object-cover" /><div><p className="font-semibold">{product.name}</p><p className="text-xs text-muted-foreground">{product.active ? 'Visível na vitrine' : 'Pausado'}</p></div></div><span className="text-sm text-muted-foreground">{product.category}</span><span className="text-sm font-semibold">{formatPrice(product.price)}</span><div className="flex items-center justify-end gap-1"><button type="button" title={product.active ? 'Desativar' : 'Ativar'} aria-label={product.active ? 'Desativar produto' : 'Ativar produto'} onClick={() => onToggle(product.id)} className={`grid size-9 place-items-center rounded-lg ${product.active ? 'text-primary hover:bg-accent' : 'text-muted-foreground hover:bg-secondary'}`}><Power size={17} /></button><button type="button" aria-label={`Editar ${product.name}`} onClick={() => onEdit(product)} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary"><Pencil size={17} /></button><button type="button" aria-label="Excluir produto" onClick={() => onDelete(product.id)} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-destructive"><Trash2 size={17} /></button></div></div>)}</div></div>}<p className="mt-4 text-xs text-muted-foreground">{products.filter(product => product.active).length} produtos ativos de {products.length}</p></main></div>
}

function ProductModal({ onClose, onSave, initial, saving }: { onClose: () => void; onSave: (product: Omit<Product, 'id' | 'rating' | 'active'>) => Promise<void>; initial?: Product; saving: boolean }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(initial ? String(initial.price) : '')
  const [category, setCategory] = useState(initial?.category ?? 'Hambúrgueres')
  const [image, setImage] = useState(initial?.image ?? getDefaultImageForCategory(initial?.category ?? 'Hambúrgueres'))
  const [customImage, setCustomImage] = useState(Boolean(initial?.image))
  const [imageError, setImageError] = useState('')
  const [submitError, setSubmitError] = useState('')

  function handleCategoryChange(nextCategory: string) {
    setCategory(nextCategory)
    if (!customImage) {
      setImage(getDefaultImageForCategory(nextCategory))
    }
  }

  async function chooseImage(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Escolha uma imagem JPG, PNG ou WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('A imagem deve ter até 5 MB.')
      return
    }
    setImageError('')
    try {
      const optimizedBase64 = await compressImageFile(file)
      setImage(optimizedBase64)
      setCustomImage(true)
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Erro ao carregar imagem.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError('')
    try {
      await onSave({ name, description, price: Number(price), category, image })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao salvar produto no banco.')
    }
  }

  return <div className="fixed inset-0 z-[60] grid place-items-center bg-neutral-950/40 p-4"><form onSubmit={handleSubmit} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">{initial ? 'Editar produto' : 'Novo produto'}</h2><button type="button" onClick={onClose} aria-label="Fechar" className="grid size-9 place-items-center rounded-lg hover:bg-secondary"><X size={19} /></button></div><div className="space-y-4"><label className="block text-sm font-medium">Nome<input required value={name} onChange={e => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-input px-3 outline-none focus:border-primary" /></label><label className="block text-sm font-medium">Descrição<textarea required value={description} onChange={e => setDescription(e.target.value)} className="mt-1.5 min-h-20 w-full rounded-lg border border-input p-3 outline-none focus:border-primary" /></label><div><span className="text-sm font-medium">Foto do produto</span><div className="mt-2 flex items-center gap-3"><img src={image} alt={name ? `Prévia de ${name}` : 'Prévia da foto do produto'} className="size-20 shrink-0 rounded-xl object-cover" /><div className="min-w-0"><label htmlFor="product-image" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold transition hover:bg-secondary"><Pencil size={15} /> Escolher foto</label><input id="product-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => chooseImage(event.currentTarget.files?.[0])} /><p className="mt-1 text-xs text-muted-foreground">JPG, PNG ou WebP · até 5 MB</p></div></div>{imageError && <p role="alert" className="mt-2 text-sm text-destructive">{imageError}</p>}</div><div className="grid grid-cols-2 gap-3"><label className="block text-sm font-medium">Preço<input required type="number" min="0.01" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-input px-3 outline-none focus:border-primary" /></label><label className="block text-sm font-medium">Categoria<select value={category} onChange={e => handleCategoryChange(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-input bg-card px-3 outline-none focus:border-primary">{categories.slice(1).map(item => <option key={item}>{item}</option>)}</select></label></div>{submitError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{submitError}</p>}</div><div className="mt-6 flex gap-3"><button type="button" onClick={onClose} className="h-11 flex-1 rounded-xl border border-border font-semibold">Cancelar</button><button disabled={saving} type="submit" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground disabled:opacity-70">{saving ? <><LoaderCircle size={16} className="animate-spin" /> Salvando...</> : 'Salvar produto'}</button></div></form></div>
}

export function FoodFlowApp() {
  const [user, setUser] = useState<User | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileData, setProfileData] = useState<CustomerProfile>(emptyProfile)
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [cart, setCart] = useState<CartLine[]>([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todos')
  const [drawer, setDrawer] = useState<'cart' | 'orders' | null>(null)
  const [adminOpen, setAdminOpen] = useState(false)
  const [productModal, setProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | undefined>()
  const [savingProduct, setSavingProduct] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [toast, setToast] = useState('')
  const [mobileSearch, setMobileSearch] = useState(false)

  async function reloadProducts(currentUser?: User | null) {
    const includeInactive = currentUser?.role === 'ROLE_ADMIN'
    const remoteProducts = await fetchProductsRequest(includeInactive, currentUser?.token)
    setProducts(remoteProducts)
  }

  useEffect(() => {
    let active = true
    let parsedUser: User | null = null

    try {
      const savedUser = window.localStorage.getItem(STORAGE_USER_KEY)
      if (savedUser) {
        const parsed = JSON.parse(savedUser) as User
        if (parsed?.email && parsed?.role) {
          parsedUser = parsed
          setUser(parsed)
          setProfileData(current => ({ ...current, fullName: parsed.name || current.fullName }))
          if (parsed.id === 'demo-customer') {
            setOrders(initialOrders)
          } else {
            fetchUserOrdersRequest(parsed.id, parsed.token).then(list => {
              if (active) setOrders(list)
            })
          }
        }
      }
    } catch {
      // Ignora erro de leitura do storage
    }

    fetchProductsRequest(parsedUser?.role === 'ROLE_ADMIN', parsedUser?.token).then(remoteProducts => {
      if (active) setProducts(remoteProducts)
    })

    return () => { active = false }
  }, [])

  const filteredProducts = useMemo(() => products.filter(product => product.active && (category === 'Todos' || product.category === category) && `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase())), [products, category, query])
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(''), 2600) }

  async function handleLogin(nextUser: User) {
    setUser(nextUser)
    setCart([])
    setProfileData(current => ({ ...current, fullName: nextUser.name || current.fullName }))
    try {
      window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser))
    } catch {
      // Ignora erro de escrita no storage
    }

    await reloadProducts(nextUser)

    if (nextUser.id === 'demo-customer') {
      setOrders(initialOrders)
    } else {
      setOrders([])
      const remoteOrders = await fetchUserOrdersRequest(nextUser.id, nextUser.token)
      setOrders(remoteOrders)
    }

    if (nextUser.role === 'ROLE_ADMIN') setAdminOpen(true)
  }

  function handleLogout() {
    setUser(null)
    setOrders([])
    setCart([])
    setAdminOpen(false)
    setProfileOpen(false)
    try {
      window.localStorage.removeItem(STORAGE_USER_KEY)
    } catch {
      // Ignora erro de remoção no storage
    }
  }

  function addToCart(product: Product) { setCart(current => { const existing = current.find(line => line.product.id === product.id); return existing ? current.map(line => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { product, quantity: 1 }] }); notify(`${product.name} adicionado ao carrinho`) }
  function changeQuantity(id: number, amount: number) { setCart(current => current.map(line => line.product.id === id ? { ...line, quantity: line.quantity + amount } : line).filter(line => line.quantity > 0)) }

  async function checkout() {
    if (!user) return
    let createdOrderId: string | number = `FF-${Math.floor(1000 + Math.random() * 9000)}`
    try {
      const response = await createOrderRequest(user.id, cart, user.token)
      if (!response.ok) {
        const errText = await response.text().catch(() => '')
        notify(errText || 'Não foi possível finalizar o pedido')
        return
      }
      const created = await response.json().catch(() => null)
      if (created?.id) createdOrderId = created.id
    } catch {
      notify('Erro de conexão ao enviar o pedido')
      return
    }
    const total = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
    const order = { id: createdOrderId, date: 'Agora', items: cart.map(line => `${line.product.name} × ${line.quantity}`).join(', '), total, status: 'Pendente' }
    setOrders(current => [order, ...current])
    setCart([])
    setDrawer('orders')
    notify('Pedido realizado com sucesso!')
  }

  async function switchAdmin() {
    const nextAdminState = !adminOpen
    setAdminOpen(nextAdminState)
    const remoteProducts = await fetchProductsRequest(nextAdminState, user?.token)
    setProducts(remoteProducts)
  }

  function goHome() { setAdminOpen(false); setProfileOpen(false); setProductModal(false); setEditingProduct(undefined); setQuery(''); setCategory('Todos'); setMobileSearch(false) }

  async function saveProduct(product: Omit<Product, 'id' | 'rating' | 'active'>) {
    setSavingProduct(true)
    try {
      if (editingProduct) {
        const updated = await updateProductRequest(editingProduct.id, { ...product, active: editingProduct.active }, user?.token)
        setProducts(current => current.map(item => item.id === editingProduct.id ? { ...updated, image: product.image } : item))
        notify('Produto atualizado no banco')
      } else {
        const created = await createProductRequest(product, user?.token)
        setProducts(current => [{ ...created, image: product.image }, ...current])
        notify('Produto salvo no banco de dados!')
      }
      setProductModal(false)
      setEditingProduct(undefined)
    } finally {
      setSavingProduct(false)
    }
  }

  async function toggleProduct(id: number) {
    const target = products.find(p => p.id === id)
    if (!target) return
    try {
      const updated = await updateProductRequest(id, { ...target, active: !target.active }, user?.token)
      setProducts(current => current.map(product => product.id === id ? { ...updated, image: target.image } : product))
      notify(updated.active ? 'Produto ativado' : 'Produto pausado')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao alterar status do produto')
    }
  }

  async function deleteProduct(id: number) {
    try {
      await deleteProductRequest(id, user?.token)
      setProducts(current => current.filter(product => product.id !== id))
      notify('Produto removido do banco')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao remover produto')
    }
  }

  if (!user) return <AuthScreen onLogin={handleLogin} />
  if (adminOpen) return <><AdminPanel products={products} onClose={() => { setAdminOpen(false); reloadProducts(user) }} onHome={goHome} onToggle={toggleProduct} onDelete={deleteProduct} onNew={() => { setEditingProduct(undefined); setProductModal(true) }} onEdit={product => { setEditingProduct(product); setProductModal(true) }} />{productModal && <ProductModal initial={editingProduct} saving={savingProduct} onClose={() => { setProductModal(false); setEditingProduct(undefined) }} onSave={saveProduct} />}{toast && <Toast message={toast} />}</>
  if (profileOpen) return <ProfilePage user={user} initial={profileData} onClose={() => setProfileOpen(false)} onHome={goHome} onSave={savedProfile => { setProfileData(savedProfile); setUser(current => current ? { ...current, name: savedProfile.fullName } : current); setProfileOpen(false); notify('Dados do perfil salvos') }} />

  return <div className="min-h-screen"><Header user={user} cartCount={cartCount} query={query} onQueryChange={setQuery} onHome={goHome} onCart={() => setDrawer('cart')} onOrders={() => setDrawer('orders')} onAdmin={switchAdmin} onProfile={() => setProfileOpen(true)} onLogout={handleLogout} />
    <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <section className="mt-8 flex min-h-[300px] items-center justify-between gap-6 overflow-hidden rounded-[32px] bg-foreground px-7 py-10 text-background sm:min-h-[340px] sm:px-12 lg:px-14">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex -rotate-2 items-center rounded-xl border-2 border-background/25 bg-primary px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary-foreground sm:text-xs">Cozinha aberta agora</p>
          <h1 className="text-balance font-serif text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[64px]">Comida de verdade,<br /><em className="text-primary">entrega rápida.</em></h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-background/90 sm:text-lg">Explore nosso cardápio e monte seu pedido em minutos —<br className="hidden sm:block" /> sem complicação, sem fila, sem espera.</p>
        </div>
        <div className="hidden size-40 shrink-0 flex-col items-center justify-center rounded-full border-[5px] border-dashed border-primary/60 text-center md:flex lg:size-44"><UtensilsCrossed size={40} className="text-primary" /><span className="mt-2 font-serif text-sm font-bold uppercase tracking-[0.12em]">Feito na hora</span></div>
      </section>
      <section className="mt-8 flex items-center justify-between gap-3"><h2 id="cardapio" className="sr-only">O cardápio</h2><div className={`${mobileSearch ? 'flex' : 'hidden'} min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-foreground bg-card px-4 py-2.5 sm:hidden`}><Search size={17} className="shrink-0 text-muted-foreground" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar pratos..." aria-label="Buscar pratos" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca"><X size={16} /></button>}</div><button type="button" aria-label={mobileSearch ? 'Fechar busca' : 'Buscar pratos'} onClick={() => setMobileSearch(!mobileSearch)} className="ml-auto grid size-11 place-items-center rounded-full border-2 border-foreground bg-card sm:hidden">{mobileSearch ? <X size={19} /> : <Search size={19} />}</button></section>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-2">{categories.map(item => <button type="button" key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border-2 border-foreground px-5 py-2.5 text-sm font-bold transition ${category === item ? 'bg-foreground text-background' : 'bg-card text-foreground shadow-[2px_2px_0_var(--foreground)] hover:-translate-y-0.5'}`}>{item}</button>)}</div>
      {filteredProducts.length ? <section aria-label="Produtos" className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}</section> : <div className="mt-8 rounded-2xl border border-dashed border-border py-16 text-center"><Search className="mx-auto text-muted-foreground" size={26} /><p className="mt-3 font-semibold">{products.length === 0 ? 'Nenhum produto cadastrado ainda' : 'Não encontramos esse prato'}</p><p className="mt-1 text-sm text-muted-foreground">{products.length === 0 ? 'Cadastre novos itens no painel Admin para que apareçam aqui.' : 'Tente outra busca ou categoria.'}</p>{products.length > 0 && <button type="button" onClick={() => { setQuery(''); setCategory('Todos') }} className="mt-4 text-sm font-semibold text-primary">Limpar filtros</button>}</div>}
      <section className="mt-10 flex flex-col items-start justify-between gap-3 rounded-2xl bg-accent px-5 py-5 text-accent-foreground sm:flex-row sm:items-center sm:px-7"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-background text-primary"><PackageCheck size={22} /></span><div><p className="font-bold">Entrega grátis no seu primeiro pedido</p><p className="mt-0.5 text-sm text-background/80">Aproveite e peça algo especial hoje.</p></div></div><button type="button" onClick={() => setDrawer('orders')} className="text-sm font-bold text-accent-foreground">Acompanhar pedido <ArrowRight size={15} className="ml-1 inline" /></button></section>
    </main>
    <footer className="border-t border-border bg-card"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6"><Brand onClick={goHome} /><span>© 2026 FoodFlow. Comida boa aproxima.</span><span className="flex items-center gap-1"><BadgeCheck size={14} /> Pedir é simples assim</span></div></footer>
    {drawer === 'cart' && <CartDrawer cart={cart} onClose={() => setDrawer(null)} onChange={changeQuantity} onRemove={id => setCart(current => current.filter(line => line.product.id !== id))} onCheckout={checkout} />}{drawer === 'orders' && <OrdersDrawer orders={orders} onClose={() => setDrawer(null)} onCancel={id => setOrders(current => current.map(order => order.id === id ? { ...order, status: 'Cancelado' } : order))} />}{toast && <Toast message={toast} />}
  </div>
}

function Toast({ message }: { message: string }) {
  return <div role="status" className="animate-slide-in fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-xl"><span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={13} /></span>{message}</div>
}