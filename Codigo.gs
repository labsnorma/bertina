/**
 * Bertina — un toque para que tu robot Dreame cambie de planta y limpie.
 * Bertina — one tap to make your Dreame robot switch floors and clean.
 *
 * Un proyecto de Labsnorma. Licencia MIT. No oficial / Unofficial.
 *
 * Es un Google Apps Script que habla con la nube de Dreamehome (API no oficial)
 * y se publica como "aplicación web" para llamarlo desde un atajo del móvil.
 * Probado solo en un Dreame L10s Ultra Gen 3 (región Europa, login con email).
 *
 * ── CONFIGURACIÓN ────────────────────────────────────────────────────────────
 * Editor de Apps Script -> Configuración del proyecto (engranaje)
 *   -> Propiedades del script -> Añadir propiedad:
 *
 *   DREAME_EMAIL      tu email de Dreamehome (la cuenta debe entrar con email,
 *                     no con Google ni Apple)
 *   DREAME_PASSWORD   tu contraseña de Dreamehome
 *   DREAME_TOKEN      una clave larga inventada por ti; sin ella el enlace no
 *                     hace nada. Cualquiera que la conozca puede mover tu robot
 *   DREAME_MAPA_1     id del mapa de la planta 1 (ver "leerMapas" abajo)
 *   DREAME_MAPA_2     id del mapa de la planta 2
 *
 *   Opcionales:
 *   DREAME_NOMBRE_1 / DREAME_NOMBRE_2   nombre que verás en los mensajes
 *   DREAME_REGION     eu (por defecto)
 *   DREAME_COUNTRY    ES (por defecto; si el login falla, prueba GB)
 *   DREAME_LANG       en (por defecto)
 *
 * Tu contraseña y tu clave viven SOLO en las propiedades del script de tu
 * cuenta de Google. No las escribas en el código ni las subas a ningún sitio.
 *
 * ── PRIMEROS PASOS ───────────────────────────────────────────────────────────
 *   1. pruebaLogin          -> comprueba que Dreame acepta tu inicio de sesión
 *   2. pruebaDispositivos   -> lista tus robots (modelo, nombre, did)
 *   3. leerMapas            -> muestra los ids de tus mapas guardados. Ejecútala
 *                              una vez con la planta 1 seleccionada en Dreamehome
 *                              y otra con la planta 2, y apunta el id de cada una
 *   4. probarCambioPlanta1 / probarCambioPlanta2   -> solo cambia de mapa
 *   5. limpiarPlanta1 / limpiarPlanta2             -> cambia de mapa Y limpia
 *      (¡arrancan el robot! Ponlo en la base de esa planta, con sitio libre)
 *   6. Implementar -> Nueva implementación -> Aplicación web
 *        Ejecutar como: Yo   |   Quién tiene acceso: Cualquier usuario
 *
 * ── LLAMADAS DESDE EL ATAJO ──────────────────────────────────────────────────
 *   ...exec?accion=planta1&token=TU_CLAVE   (o planta2)
 *   ...exec?accion=pausar|seguir|parar|base|localizar&token=TU_CLAVE
 *   ...exec?planta=1&token=TU_CLAVE         (equivalente a accion=planta1)
 *
 * ── CRÉDITOS ─────────────────────────────────────────────────────────────────
 * El protocolo y las órdenes salen del trabajo de la comunidad:
 *   - malard/node-dreame            (inicio de sesión, docs/auth-flow.md)
 *   - Tasshack/dreame-vacuum        (integración de Home Assistant: órdenes,
 *                                    selección de mapa, firma de peticiones)
 * Es una API no oficial y puede cambiar sin aviso. Sin garantías.
 */

// Constantes públicas de la app de Dreamehome, tal como las documentan los
// proyectos de arriba. No son secretos tuyos.
const CLIENT_ID_ = 'dreame_appv1';
const CLIENT_SECRET_ = 'AP^dv@z@SQYVxN88';
const PASSWORD_SALT_ = 'RAylYC%fmSKp7%Tq';
const RLC_KEY_ = 'EETjszu*XI5znHsI';
const APP_META_ = 'cv=i_829';
const TENANT_ID_ = '000000';

// ---------- Configuración ----------

function cfg_() {
  const p = PropertiesService.getScriptProperties();
  const email = p.getProperty('DREAME_EMAIL');
  const password = p.getProperty('DREAME_PASSWORD');
  if (!email || !password) {
    throw new Error('Faltan DREAME_EMAIL y/o DREAME_PASSWORD en las propiedades del script.');
  }
  const region = (p.getProperty('DREAME_REGION') || 'eu').toLowerCase();
  return {
    email: email,
    password: password,
    region: region,
    country: (p.getProperty('DREAME_COUNTRY') || 'ES').toUpperCase(),
    lang: (p.getProperty('DREAME_LANG') || 'en').toLowerCase(),
    base: 'https://' + region + '.iot.dreame.tech:13267',
  };
}

// ---------- Login ----------

function login_() {
  const c = cfg_();
  const cache = CacheService.getScriptCache();
  const cached = cache.get('dreame_token');
  if (cached) return JSON.parse(cached);

  const res = UrlFetchApp.fetch(c.base + '/dreame-auth/oauth/token', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    headers: baseHeaders_(c, 'bearer'),
    payload: {
      grant_type: 'password',
      scope: 'all',
      platform: 'IOS',
      type: 'account',
      username: c.email,
      password: md5Hex_(c.password + PASSWORD_SALT_),
      country: c.country,
      lang: c.lang,
    },
    muteHttpExceptions: true,
  });

  const code = res.getResponseCode();
  const text = res.getContentText();
  let body = null;
  try { body = JSON.parse(text); } catch (e) { /* no era JSON */ }

  if (code !== 200 || !body || !body.access_token) {
    throw new Error('Login fallido. HTTP ' + code + '. Respuesta: ' + text.slice(0, 400));
  }

  const session = {
    access_token: body.access_token,
    uid: body.uid,
    region: body.region,
    country: body.country,
    expires_in: body.expires_in,
  };
  // Se guarda un poco menos del tiempo de vida del token (7200 s).
  cache.put('dreame_token', JSON.stringify(session), Math.max(60, (body.expires_in || 7200) - 300));
  return session;
}

function baseHeaders_(c, dreameAuth) {
  return {
    'User-Agent': 'Dart/3.2 (dart:io)',
    'Authorization': 'Basic ' + Utilities.base64Encode(CLIENT_ID_ + ':' + CLIENT_SECRET_),
    'Dreame-Auth': dreameAuth,
    'Dreame-Meta': APP_META_,
    'Dreame-Rlc': aes128EcbHex_(RLC_KEY_, c.region + '|' + c.lang + '|' + c.country),
    'Tenant-Id': TENANT_ID_,
  };
}

// ---------- Dispositivos ----------

function listDevices_() {
  const c = cfg_();
  const s = login_();
  const res = UrlFetchApp.fetch(c.base + '/dreame-user-iot/iotuserbind/device/listV2', {
    method: 'post',
    contentType: 'application/json',
    headers: baseHeaders_(c, 'bearer ' + s.access_token),
    payload: JSON.stringify({ sharedStatus: 1, current: 1, size: 100, lang: c.lang, timestamp: Date.now() }),
    muteHttpExceptions: true,
  });
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code !== 200) {
    // Si el token caducó, se borra para que el siguiente intento haga login de nuevo.
    CacheService.getScriptCache().remove('dreame_token');
    throw new Error('Lista de dispositivos fallida. HTTP ' + code + '. Respuesta: ' + text.slice(0, 400));
  }
  const body = JSON.parse(text);
  const devices = findDeviceArray_(body);
  if (!devices) {
    throw new Error('No encuentro la lista de dispositivos en la respuesta: ' + text.slice(0, 600));
  }
  return devices;
}

// La respuesta anida la lista en un sitio que no conozco con certeza: se busca
// el primer array de objetos que tengan el campo "did".
function findDeviceArray_(node) {
  if (Array.isArray(node)) {
    if (node.length && typeof node[0] === 'object' && node[0] && 'did' in node[0]) return node;
    for (let i = 0; i < node.length; i++) {
      const r = findDeviceArray_(node[i]);
      if (r) return r;
    }
  } else if (node && typeof node === 'object') {
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const r = findDeviceArray_(node[keys[i]]);
      if (r) return r;
    }
  }
  return null;
}

// ---------- Funciones para ejecutar a mano ----------

function pruebaLogin() {
  const s = login_();
  Logger.log('LOGIN OK. region=%s country=%s uid=%s... caduca en %s s',
    s.region, s.country, String(s.uid).slice(0, 4), s.expires_in);
}

function pruebaDispositivos() {
  const devices = listDevices_();
  Logger.log('Dispositivos encontrados: %s', devices.length);
  devices.forEach(function (d) {
    Logger.log('modelo=%s | nombre=%s | did=%s | maestro=%s', d.model, d.customName, d.did, d.master);
  });
}

// Borra la sesión guardada (útil si cambias de cuenta o región).
function borrarSesion() {
  CacheService.getScriptCache().remove('dreame_token');
  Logger.log('Sesión borrada.');
}

// ---------- Cripto (Apps Script no trae AES, se incluye una implementación mínima) ----------

function md5Hex_(str) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, str, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); })
    .join('');
}

function asciiBytes_(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) out.push(str.charCodeAt(i) & 0xff);
  return out;
}

function xtime_(a) { return ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff; }
function rotl8_(x, s) { return ((x << s) | (x >> (8 - s))) & 0xff; }

function buildSbox_() {
  const sbox = new Array(256);
  let p = 1, q = 1;
  do {
    p = (p ^ ((p << 1) & 0xff) ^ ((p & 0x80) ? 0x1b : 0)) & 0xff;
    q = (q ^ (q << 1)) & 0xff;
    q = (q ^ (q << 2)) & 0xff;
    q = (q ^ (q << 4)) & 0xff;
    if (q & 0x80) q ^= 0x09;
    const x = q ^ rotl8_(q, 1) ^ rotl8_(q, 2) ^ rotl8_(q, 3) ^ rotl8_(q, 4);
    sbox[p] = (x ^ 0x63) & 0xff;
  } while (p !== 1);
  sbox[0] = 0x63;
  return sbox;
}

function expandKey_(key, sbox) {
  const w = [];
  for (let i = 0; i < 4; i++) w.push([key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]]);
  let rcon = 1;
  for (let i = 4; i < 44; i++) {
    let t = w[i - 1].slice();
    if (i % 4 === 0) {
      t = [sbox[t[1]] ^ rcon, sbox[t[2]], sbox[t[3]], sbox[t[0]]];
      rcon = xtime_(rcon);
    }
    w.push([w[i - 4][0] ^ t[0], w[i - 4][1] ^ t[1], w[i - 4][2] ^ t[2], w[i - 4][3] ^ t[3]]);
  }
  return w;
}

function encryptBlock_(input, w, sbox) {
  let s = input.slice();
  const addKey = function (round) {
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) s[4 * c + r] ^= w[4 * round + c][r];
  };
  const subBytes = function () { for (let i = 0; i < 16; i++) s[i] = sbox[s[i]]; };
  const shiftRows = function () {
    const n = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) n[4 * c + r] = s[4 * ((c + r) % 4) + r];
    s = n;
  };
  const mixColumns = function () {
    for (let c = 0; c < 4; c++) {
      const a0 = s[4 * c], a1 = s[4 * c + 1], a2 = s[4 * c + 2], a3 = s[4 * c + 3];
      s[4 * c]     = xtime_(a0) ^ (xtime_(a1) ^ a1) ^ a2 ^ a3;
      s[4 * c + 1] = a0 ^ xtime_(a1) ^ (xtime_(a2) ^ a2) ^ a3;
      s[4 * c + 2] = a0 ^ a1 ^ xtime_(a2) ^ (xtime_(a3) ^ a3);
      s[4 * c + 3] = (xtime_(a0) ^ a0) ^ a1 ^ a2 ^ xtime_(a3);
    }
  };
  addKey(0);
  for (let round = 1; round < 10; round++) { subBytes(); shiftRows(); mixColumns(); addKey(round); }
  subBytes(); shiftRows(); addKey(10);
  return s;
}

// AES-128 en modo ECB con relleno PKCS7, resultado en hexadecimal minúscula.
function aes128EcbHex_(keyStr, plainStr) {
  const key = asciiBytes_(keyStr);
  const data = asciiBytes_(plainStr);
  const pad = 16 - (data.length % 16);
  for (let i = 0; i < pad; i++) data.push(pad);
  const sbox = buildSbox_();
  const w = expandKey_(key, sbox);
  let out = '';
  for (let off = 0; off < data.length; off += 16) {
    const block = encryptBlock_(data.slice(off, off + 16), w, sbox);
    for (let i = 0; i < 16; i++) out += ('0' + block[i].toString(16)).slice(-2);
  }
  return out;
}

// ---------- Firma de peticiones ----------

function spliced_(obj, top) {
  const parts = [];
  Object.keys(obj).sort().forEach(function (k) {
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      const inner = spliced_(v, false);
      parts.push(inner ? k + '=[' + inner + ']' : k + '=]');
    } else if (Array.isArray(v)) {
      if (top) parts.push(k + '=' + sortedJson_(v));
    } else if (typeof v === 'boolean') {
      parts.push(k + '=' + (v ? 'true' : 'false'));
    } else if (v === null || v === undefined) {
      parts.push(k + '=null');
    } else if (top) {
      parts.push(k + '=' + v);
    } else {
      parts.push(k + '=' + JSON.stringify(v));
    }
  });
  return parts.join('&');
}

function sortedJson_(v) {
  if (Array.isArray(v)) return '[' + v.map(sortedJson_).join(',') + ']';
  if (v !== null && typeof v === 'object') {
    return '{' + Object.keys(v).sort().map(function (k) {
      return JSON.stringify(k) + ':' + sortedJson_(v[k]);
    }).join(',') + '}';
  }
  return JSON.stringify(v);
}

function signed_(params, nowMs) {
  const ms = nowMs || Date.now();
  const out = {};
  Object.keys(params).forEach(function (k) { out[k] = params[k]; });
  out.sign = md5Hex_(spliced_(params, true) + String(ms) + RLC_KEY_);
  out.timestamp = ms;
  return out;
}

// POST firmado a la API de Dreame. Devuelve {code, text, json}.
function apiPost_(path, params) {
  const c = cfg_();
  const s = login_();
  const res = UrlFetchApp.fetch(c.base + '/' + path, {
    method: 'post',
    contentType: 'application/json',
    headers: baseHeaders_(c, 'bearer ' + s.access_token),
    payload: JSON.stringify(signed_(params)),
    muteHttpExceptions: true,
  });
  const text = res.getContentText();
  let json = null;
  try { json = JSON.parse(text); } catch (e) { /* no era JSON */ }
  if (res.getResponseCode() === 401) CacheService.getScriptCache().remove('dreame_token');
  return { code: res.getResponseCode(), text: text, json: json };
}

// Primer robot de la cuenta.
function robot_() {
  const d = listDevices_()[0];
  if (!d) throw new Error('No hay ningún robot en la cuenta.');
  return d;
}

// ---------- Lectura de mapas ----------

function leerMapas() {
  const c = cfg_();
  const d = robot_();
  Logger.log('Robot: %s | did=%s | claves del dispositivo: %s', d.model, d.did, Object.keys(d).join(','));

  // 1) Propiedad 6.8 = lista de mapas guardados (apunta a un fichero en la nube).
  const p = apiPost_('dreame-user-iot/iotstatus/props', { did: String(d.did), keys: '6.8' });
  Logger.log('props 6.8 -> HTTP %s | %s', p.code, p.text.slice(0, 600));
  if (!p.json) return;

  const m = p.text.match(/"?(?:object_name|obj_name)\\?"?\s*:\s*\\?"([^"\\]+)/);
  if (!m) {
    Logger.log('No encuentro object_name en la respuesta. Pégame la línea de arriba.');
    return;
  }
  const objectName = m[1];
  Logger.log('object_name = %s', objectName);

  // 2) URL temporal de descarga del fichero.
  const u = apiPost_('dreame-user-iot/iotfile/getDownloadUrl', {
    did: String(d.did),
    model: d.model,
    filename: objectName,
    region: c.region,
  });
  Logger.log('getDownloadUrl -> HTTP %s | %s', u.code, u.text.slice(0, 300));
  const url = u.json && u.json.data;
  if (typeof url !== 'string' || url.indexOf('http') !== 0) {
    Logger.log('No hay URL de descarga. Pégame la línea de arriba.');
    return;
  }

  // 3) Descarga del fichero (JSON con la lista de mapas).
  const f = UrlFetchApp.fetch(url, { headers: { 'User-Agent': 'okhttp/4.12.0' }, muteHttpExceptions: true });
  const body = f.getContentText();
  Logger.log('fichero -> HTTP %s | %s bytes', f.getResponseCode(), body.length);
  let j = null;
  try { j = JSON.parse(body); } catch (e) { Logger.log('El fichero no es JSON. Inicio: %s', body.slice(0, 200)); return; }

  Logger.log('curr_id = %s', j.curr_id);
  (j.mapstr || []).forEach(function (m) {
    const o = {};
    Object.keys(m).forEach(function (k) { if (k !== 'map') o[k] = m[k]; });
    Logger.log('mapa: %s', JSON.stringify(o).slice(0, 300));
  });
}

// ---------- Mapas (plantas) ----------

// Los ids de mapa de cada planta se guardan en las propiedades del script
// (DREAME_MAPA_1 y DREAME_MAPA_2). Ejecuta leerMapas para averiguarlos.
function mapa_(planta) {
  const n = String(planta);
  if (n !== '1' && n !== '2') throw new Error('Planta desconocida: ' + planta);
  const props = PropertiesService.getScriptProperties();
  const id = parseInt(props.getProperty('DREAME_MAPA_' + n), 10);
  if (!id) {
    throw new Error('Falta DREAME_MAPA_' + n + ' en las propiedades del script. Ejecuta leerMapas para ver tus ids.');
  }
  return { id: id, nombre: props.getProperty('DREAME_NOMBRE_' + n) || ('planta ' + n) };
}

// ---------- Envío de órdenes al robot ----------

let ordenSeq_ = Math.floor(Math.random() * 90000) + 10000;

// method: 'action' | 'get_properties' | 'set_properties'; params: objeto (action) o lista
function enviarOrden_(d, method, params) {
  const did = String(d.did);
  const host = d.bindDomain ? '-' + String(d.bindDomain).split('.')[0] : '';
  const id = ++ordenSeq_;
  const r = apiPost_('dreame-iot-com' + host + '/device/sendCommand', {
    did: did,
    id: id,
    data: { did: did, id: id, method: method, params: params },
  });
  const res = r.json && r.json.data && r.json.data.result;
  const first = Array.isArray(res) ? res[0] : res;
  let code = null;
  if (first && first.code !== undefined) code = first.code;
  else if (r.json && r.json.code !== undefined) code = r.json.code;
  return { http: r.code, code: code, text: r.text.slice(0, 400) };
}

// Selecciona el mapa activo (acción 6.2 con el id del mapa).
function cambiarMapa_(d, mapId) {
  const valor = JSON.stringify({ sm: {}, mapid: mapId });
  return enviarOrden_(d, 'action', {
    did: String(d.did),
    siid: 6,
    aiid: 2,
    in: [{ piid: 4, value: valor }],
  });
}

// Empieza a limpiar (acción 2.1, la misma que el botón "iniciar"; también reanuda tras una pausa).
function empezarLimpieza_(d) {
  return enviarOrden_(d, 'action', { did: String(d.did), siid: 2, aiid: 1, in: [] });
}

// La nube a veces responde 80001 ("sin respuesta") aunque el robot SÍ ejecuta la orden.
function aceptable_(r) {
  return r.http === 200 && (r.code === 0 || r.code === 80001);
}

// ---------- Lógica principal ----------

// Cambia al mapa de la planta indicada y, si limpiar es true, empieza a limpiar.
// El robot debe estar en la base de esa planta.
function cambiarPlanta_(planta, limpiar) {
  const m = mapa_(planta);
  const d = robot_();

  const r1 = cambiarMapa_(d, m.id);
  Logger.log('cambiar mapa (%s, id %s) -> HTTP %s | code %s | %s', m.nombre, m.id, r1.http, r1.code, r1.text);
  if (!aceptable_(r1)) return 'ERROR al cambiar de mapa: ' + r1.text;
  if (!limpiar) return 'Orden de cambio a ' + m.nombre + ' enviada (code ' + r1.code + ').';

  Utilities.sleep(6000); // el robot necesita unos segundos tras cambiar de mapa

  const r2 = empezarLimpieza_(d);
  Logger.log('empezar limpieza -> HTTP %s | code %s | %s', r2.http, r2.code, r2.text);
  if (!aceptable_(r2)) return 'Mapa cambiado a ' + m.nombre + ' pero ERROR al empezar: ' + r2.text;
  return 'Limpiando ' + m.nombre + ' (cambio code ' + r1.code + ', inicio code ' + r2.code + ').';
}

// Órdenes simples, sin cambio de mapa.
function ordenSimple_(accion) {
  const acciones = {
    base:      { siid: 3, aiid: 1, texto: 'Volviendo a la base' },
    parar:     { siid: 4, aiid: 2, texto: 'Limpieza detenida' },
    pausar:    { siid: 2, aiid: 2, texto: 'Limpieza en pausa' },
    seguir:    { siid: 2, aiid: 1, texto: 'Reanudando limpieza' },
    localizar: { siid: 7, aiid: 1, texto: 'El robot dice dónde está' }, // sin verificar en el L10s Ultra Gen 3
  };
  const a = acciones[accion];
  if (!a) throw new Error('Acción desconocida: ' + accion);
  const d = robot_();
  const r = enviarOrden_(d, 'action', { did: String(d.did), siid: a.siid, aiid: a.aiid, in: [] });
  Logger.log('%s -> HTTP %s | code %s | %s', accion, r.http, r.code, r.text);
  if (!aceptable_(r)) return 'ERROR: ' + r.text;
  return a.texto + ' (code ' + r.code + ').';
}

// ---------- Para ejecutar a mano desde el editor ----------

function probarCambioPlanta1() { Logger.log(cambiarPlanta_(1, false)); }
function probarCambioPlanta2() { Logger.log(cambiarPlanta_(2, false)); }
function limpiarPlanta1() { Logger.log(cambiarPlanta_(1, true)); }
function limpiarPlanta2() { Logger.log(cambiarPlanta_(2, true)); }
function probarBase() { Logger.log(ordenSimple_('base')); }
function probarParar() { Logger.log(ordenSimple_('parar')); }

// ---------- Enlace web para los atajos ----------

// ?accion=planta1|planta2|pausar|seguir|parar|base|localizar&token=...
// ?planta=1|2&token=...
function doGet(e) {
  const p = (e && e.parameter) || {};
  const token = PropertiesService.getScriptProperties().getProperty('DREAME_TOKEN');
  if (!token || p.token !== token) return ContentService.createTextOutput('No autorizado');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return ContentService.createTextOutput('Ocupado, otra orden en curso');
  try {
    const acc = p.accion || '';
    let texto;
    if (acc === 'planta1' || acc === 'planta2') texto = cambiarPlanta_(acc.slice(-1), true);
    else if (acc) texto = ordenSimple_(acc);
    else texto = cambiarPlanta_(p.planta, true);
    return ContentService.createTextOutput(texto);
  } catch (err) {
    return ContentService.createTextOutput('ERROR: ' + err.message);
  } finally {
    lock.releaseLock();
  }
}
