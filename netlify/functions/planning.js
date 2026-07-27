const { getStore } = require('@netlify/blobs');
const crypto = require('crypto');

// Hash SHA-256 du mot de passe admin. Par défaut, reprend le même mot de
// passe que celui déjà utilisé dans index.html, pour que rien ne change
// pour vous. Pour changer le mot de passe sans toucher au code :
// 1. Calculez le hash SHA-256 de votre nouveau mot de passe
// 2. Définissez la variable d'environnement ADMIN_PASSWORD_HASH sur Netlify
// 3. Mettez aussi à jour ADMIN_HASH_SHA256 dans index.html (utilisé pour
//    déverrouiller l'interface côté client)
const ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH
  || '441a79503eea8d9a63f06609014e507f4a123962abc4f755164ac5e33570665c';

const KEY = 'data';

function sha256(str) {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex');
}

exports.handler = async (event) => {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_AUTH_TOKEN;

  if (!siteID || !token) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: "Configuration manquante : ajoutez les variables d'environnement NETLIFY_SITE_ID et NETLIFY_AUTH_TOKEN dans les paramètres du site Netlify (voir LISEZ-MOI.md)."
      })
    };
  }

  const store = getStore({ name: 'planning', siteID, token });

  if (event.httpMethod === 'GET') {
    const data = await store.get(KEY, { type: 'json' });
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify(data || {})
    };
  }

  if (event.httpMethod === 'POST') {
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch (e) {
      return { statusCode: 400, body: JSON.stringify({ message: 'JSON invalide.' }) };
    }

    const { password, ...payload } = body;
    if (sha256(password) !== ADMIN_HASH) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "Mot de passe administrateur invalide, la sauvegarde a été refusée." })
      };
    }

    payload.updatedAt = new Date().toISOString();
    await store.setJSON(KEY, payload);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true })
    };
  }

  return { statusCode: 405, body: 'Méthode non autorisée' };
};
