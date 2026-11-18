export function contactMailto(recipient, { name = '', email = '', message = '' }) {
  const sender = name.trim() || 'visitor';
  const subject = `Portfolio inquiry from ${sender}`;
  const body = [
    message.trim() || 'Hi Parth, I found your portfolio.',
    email.trim() ? `Reply-to email: ${email.trim()}` : '',
  ].filter(Boolean).join('\n\n');
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
