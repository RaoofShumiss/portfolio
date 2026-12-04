// De gedeelde fetch-client uit les 10. De pagina geeft pad, method en body mee.
export async function apiRequest(path, { body, ...options } = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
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
      const data = await response.json();
      // Identity geeft een lijst terug; DTO-validatie geeft een errors-object terug.
      if (Array.isArray(data)) message = data.map(error => error.description).join(' ');
      else if (data.errors) message = Object.values(data.errors).flat().join(' ');
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}
