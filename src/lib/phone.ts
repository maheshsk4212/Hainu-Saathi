/** Keep a leading + and digits only. */
export const cleanPhone = (p: string) => p.trim().replace(/(?!^\+)[^\d]/g, '')
export const telHref = (p: string) => `tel:${cleanPhone(p)}`
/** 10+ digits, or a short service number like 1962. */
export const isValidPhone = (p: string) => /^\+?\d{10,15}$/.test(cleanPhone(p))

/** Indian mobile number (+91 then 10 digits starting 6–9), as 91XXXXXXXXXX; null for landlines and short codes. */
export function indianMobile(p: string): string | null {
  const d = cleanPhone(p).replace(/^\+/, '')
  if (/^91[6-9]\d{9}$/.test(d)) return d
  if (/^0?[6-9]\d{9}$/.test(d)) return `91${d.slice(-10)}`
  return null
}

export const whatsappHref = (p: string) => {
  const m = indianMobile(p)
  return m ? `https://wa.me/${m}` : null
}
