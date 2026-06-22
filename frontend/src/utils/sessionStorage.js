const USER_STORAGE_KEY = 'user'
const CART_STORAGE_KEY = 'cart'

export const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export const writeCachedUser = (user) => {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  } catch {
    // ignore quota / private mode errors
  }
}

const emptyCart = () => ({ items: [], total: 0, itemCount: 0 })

export const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return emptyCart()
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.items)) return emptyCart()
    return {
      items: parsed.items,
      total: Number(parsed.total) || 0,
      itemCount: Number(parsed.itemCount) || 0,
    }
  } catch {
    return emptyCart()
  }
}

export const writeStoredCart = (cart) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // ignore quota / private mode errors
  }
}

export const clearStoredCart = () => {
  try {
    localStorage.removeItem(CART_STORAGE_KEY)
  } catch {
    // ignore
  }
}
