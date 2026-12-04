/** Keep a leading + and digits only. */
export const cleanPhone = (p: string) => p.trim().replace(/(?!^\+)[^\d]/g, '')
export const telHref = (p: string) => `tel:${cleanPhone(p)}`
/** 10+ digits, or a short service number like 1962. */
export const isValidPhone = (p: string) => /^\+?\d{10,15}$/.test(cleanPhone(p))
