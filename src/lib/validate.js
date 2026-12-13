// Returns the names of the fields that need fixing, in form order.
export function invalidFields({ fullName = '', artName = '', email = '', link = '' }) {
  const bad = []
  if (!fullName.trim()) bad.push('fullName')
  if (!artName.trim()) bad.push('artName')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) bad.push('email')
  if (!isWebLink(link.trim())) bad.push('link')
  return bad
}

function isWebLink(value) {
  if (!URL.canParse(value)) return false
  const { protocol, hostname } = new URL(value)
  return /^https?:$/.test(protocol) && hostname.includes('.')
}
