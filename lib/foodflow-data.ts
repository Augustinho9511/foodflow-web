export type Role = 'ROLE_CUSTOMER' | 'ROLE_ADMIN'
export type User = { id: string; name: string; email: string; role: Role; token?: string }
export type Product = { id: number; name: string; description: string; price: number; category: string; image: string; rating: number; active: boolean }
export type CartLine = { product: Product; quantity: number }
export type OrderItemSummary = { id: string | number; date: string; items: string; total: number; status: string }

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

export const categories = ['Todos', 'Hambúrgueres', 'Pizzas', 'Bebidas', 'Sobremesas']

export const categoryDefaultImages: Record<string, string> = {
  'Hambúrgueres': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  'Pizzas': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
  'Bebidas': 'https://images.unsplash.com/photo-1513558161293-cdacff3b4c2a?auto=format&fit=crop&w=900&q=85',
  'Sobremesas': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85',
}

export function getDefaultImageForCategory(category: string): string {
  return categoryDefaultImages[category] ?? categoryDefaultImages['Hambúrgueres']
}

export const initialProducts: Product[] = []

export const initialOrders: OrderItemSummary[] = [
  { id: 'FF-1048', date: 'Hoje, 12:42', items: 'Smash clássico, Limonada siciliana', total: 45.8, status: 'Em preparo' },
  { id: 'FF-1032', date: 'Ontem, 19:18', items: 'Pizza Margherita, Brownie da casa', total: 67.8, status: 'Entregue' },
  { id: 'FF-1019', date: '12 mai, 20:05', items: 'Burger BBQ, Batata trufada', total: 59.4, status: 'Entregue' },
]

export const formatPrice = (price: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price)

function authHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

function extractErrorMessage(errorBody: string, fallback: string): string {
  if (!errorBody) return fallback
  try {
    const parsed = JSON.parse(errorBody)
    if (typeof parsed?.message === 'string') return parsed.message
    if (typeof parsed === 'object' && parsed !== null) {
      const firstValue = Object.values(parsed)[0]
      if (typeof firstValue === 'string') return firstValue
    }
  } catch {
    return errorBody
  }
  return fallback
}

function mapProductFromApi(item: Record<string, unknown>, index = 0): Product {
  const category = String(item.category ?? 'Sobremesas')
  const rawImage = typeof item.imageUrl === 'string' && item.imageUrl.trim()
    ? item.imageUrl
    : typeof item.image === 'string' && item.image.trim()
      ? item.image
      : getDefaultImageForCategory(category)

  return {
    id: Number(item.id ?? index + 1),
    name: String(item.name ?? 'Produto'),
    description: String(item.description ?? ''),
    price: Number(item.price ?? 0),
    category,
    image: rawImage,
    rating: Number(item.rating ?? 4.8),
    active: item.active !== false,
  }
}

export async function loginRequest(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new Error(extractErrorMessage(errorBody, 'Não foi possível entrar. Confira seu e-mail e senha.'))
  }

  const data = await response.json()
  const rawUser = data?.user ?? data

  return {
    id: String(rawUser.id),
    name: rawUser.name,
    email: rawUser.email,
    role: (rawUser.role ?? data?.role ?? 'ROLE_CUSTOMER') as Role,
    token: data?.token,
  }
}

export async function registerRequest(name: string, email: string, password: string, role: Role): Promise<User> {
  const response = await fetch(`${API_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role }),
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new Error(extractErrorMessage(errorBody, 'Não foi possível criar a conta. Verifique os dados informados.'))
  }

  const data = await response.json()
  const rawUser = data?.user ?? data

  return {
    id: String(rawUser.id ?? Date.now()),
    name: rawUser.name ?? name,
    email: rawUser.email ?? email,
    role: (rawUser.role ?? role) as Role,
    token: data?.token,
  }
}

export async function fetchProductsRequest(includeInactive = false, token?: string): Promise<Product[]> {
  try {
    const endpoint = includeInactive ? `${API_URL}/api/products` : `${API_URL}/api/products/active`
    const response = await fetch(endpoint, { headers: authHeaders(token) })
    if (!response.ok && includeInactive) {
      const fallbackRes = await fetch(`${API_URL}/api/products/active`)
      if (!fallbackRes.ok) return []
      const fallbackData = await fallbackRes.json()
      return Array.isArray(fallbackData) ? fallbackData.map((item, idx) => mapProductFromApi(item, idx)) : []
    }
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data.map((item, idx) => mapProductFromApi(item, idx)) : []
  } catch {
    return []
  }
}

export async function createProductRequest(
  product: Omit<Product, 'id' | 'rating' | 'active'>,
  token?: string
): Promise<Product> {
  const response = await fetch(`${API_URL}/api/products`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.image,
      image: product.image,
      active: true,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new Error(extractErrorMessage(errorBody, 'Não foi possível salvar o produto no banco de dados.'))
  }

  const saved = await response.json()
  return mapProductFromApi(saved)
}

export async function updateProductRequest(
  id: number,
  product: Omit<Product, 'id' | 'rating' | 'active'> & { active?: boolean },
  token?: string
): Promise<Product> {
  const response = await fetch(`${API_URL}/api/products/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.image,
      image: product.image,
      active: product.active ?? true,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new Error(extractErrorMessage(errorBody, 'Não foi possível atualizar o produto.'))
  }

  const updated = await response.json()
  return mapProductFromApi(updated)
}

export async function deleteProductRequest(id: number, token?: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/products/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new Error(extractErrorMessage(errorBody, 'Não foi possível excluir o produto.'))
  }
}

export async function createOrderRequest(userId: string, items: CartLine[], token?: string) {
  return fetch(`${API_URL}/api/orders`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      userId: Number.isNaN(Number(userId)) ? userId : Number(userId),
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    }),
  })
}

export async function fetchUserOrdersRequest(userId: string, token?: string): Promise<OrderItemSummary[]> {
  try {
    const response = await fetch(`${API_URL}/api/orders/user/${userId}`, {
      headers: authHeaders(token),
    })
    if (!response.ok) return []
    const data = await response.json()
    if (!Array.isArray(data)) return []

    return data.map((order: Record<string, unknown>) => {
      const rawItems = Array.isArray(order.items) ? order.items : []
      const itemsText = rawItems
        .map((item: Record<string, unknown>) => {
          const productObj = item.product as Record<string, unknown> | undefined
          const productName = String(item.productName ?? productObj?.name ?? 'Item')
          const qty = Number(item.quantity ?? 1)
          return `${productName} × ${qty}`
        })
        .join(', ')

      return {
        id: String(order.id ?? ''),
        date: order.createdAt ? new Date(String(order.createdAt)).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Recente',
        items: itemsText || 'Pedido realizado',
        total: Number(order.totalAmount ?? order.total ?? 0),
        status: String(order.status ?? 'Pendente'),
      }
    })
  } catch {
    return []
  }
}