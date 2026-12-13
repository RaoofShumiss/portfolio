// De gedeelde fetch-client uit les 10. De pagina geeft pad, method en body mee.
export async function apiRequest(path, { body, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  const method = (options.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    // Een nieuw token gebruikt de huidige identiteit, ook na login/logout.
    const csrfResponse = await fetch('/auth/csrf', { credentials: 'include', cache: 'no-store' });
    if (!csrfResponse.ok) throw new Error('Beveiligingscontrole mislukt. Vernieuw de pagina.');
    const { token } = await csrfResponse.json();
    headers.set('X-CSRF-TOKEN', token);
  }
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    const messages = {
      400: 'Controleer de ingevulde gegevens.',
      401: 'Niet ingelogd. Log in om verder te gaan.',
      403: 'Onvoldoende rechten. Alleen Editor en Admin mogen gegevens beheren.',
      404: 'Niet gevonden.',
    };
    let message = messages[response.status] || 'De aanvraag is mislukt. Probeer het opnieuw.';
    if (response.status === 400) {
      const data = await response.json().catch(() => null);
      // Identity geeft een lijst terug; DTO-validatie geeft een errors-object terug.
      if (Array.isArray(data)) message = data.map(error => error.description).join(' ');
      else if (data?.errors) message = Object.values(data.errors).flat().join(' ');
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}
