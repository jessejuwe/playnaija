export function whatsappShare(text: string) {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`
  if (typeof window !== 'undefined') window.open(url, '_blank', 'noopener,noreferrer')
  return url
}

export function roomInviteLink(code: string, origin: string) {
  return `${origin}/lobby?code=${encodeURIComponent(code)}`
}
