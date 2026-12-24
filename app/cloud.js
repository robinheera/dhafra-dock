/* Dhafra Dock: shared mode. Accounts and requests are shared between phones in real time.
   Uses Firebase Authentication (email and password) and Cloud Firestore, both on the free
   Spark plan. Loaded by app.js only when CONFIG.FIREBASE is filled in.

   Each phone number becomes a sign-in address like 971501234567@phone.dhafradock.app,
   so people only ever type their phone number and password. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, deleteUser, EmailAuthProvider, reauthenticateWithCredential
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, collection, doc, getDoc, setDoc, deleteDoc, onSnapshot, query, where, enableNetwork, disableNetwork
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const COLLECTIONS = ['users', 'storage', 'tyres', 'rescues', 'photos'];   // plus "outings" and "cards", further down
const RECORDS = ['storage', 'tyres', 'rescues', 'photos'];

export function start(config, hooks) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const known = {};          // collection -> id -> the record as last seen or written
  let unsubscribers = [];
  let pending = 0;           // sign-up or account deletion in progress

  COLLECTIONS.forEach((c) => { known[c] = {}; });
  known.outings = {};

  // What this phone has written and the database hasn't confirmed yet, by record. With no signal a change waits here
  // and goes by itself when there is one again, so the screen has to say "not sent yet" instead of "sent".
  const SLOW = 4000;
  const waiting = {};        // record id -> { n: how many changes, long: true once it has taken a few seconds }
  function follow(id, written) {
    const w = waiting[id] = waiting[id] || { n: 0, long: false };
    w.n += 1;
    const end = () => { w.n -= 1; if (!w.n && waiting[id] === w) { delete waiting[id]; hooks.onSent(w.long); } };
    written.then(end, end);
    setTimeout(() => { if (waiting[id] === w && !w.long) { w.long = true; hooks.onSent(true); } }, SLOW);
    return written;
  }
  // 0: the database has it. 1: on its way. 2: still on this phone, because there is no internet
  function unsent(id) { const w = waiting[id]; return !w ? 0 : w.long || navigator.onLine === false ? 2 : 1; }

  const emailFor = (phone) => String(phone).replace(/\D/g, '') + '@phone.dhafradock.app';
  const clean = (o) => JSON.parse(JSON.stringify(o));   // Firestore refuses undefined values

  function codeOf(e) {
    const c = (e && e.code) || '';
    if (c === 'auth/email-already-in-use') return 'exists';
    if (c === 'auth/weak-password') return 'pass';
    if (['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/wrong-password',
      'auth/user-not-found', 'auth/invalid-email', 'auth/missing-password'].indexOf(c) >= 0) return 'login';
    if (c === 'auth/too-many-requests') return 'tooMany';
    if (['auth/operation-not-allowed', 'auth/configuration-not-found', 'auth/api-key-not-valid',
      'auth/invalid-api-key', 'permission-denied'].indexOf(c) >= 0 || c.indexOf('api-key') >= 0) return 'setup';
    return 'net';
  }

  function stopListening() {
    unsubscribers.forEach((u) => u());
    unsubscribers = [];
    COLLECTIONS.forEach((c) => { known[c] = {}; });
    known.outings = {};
    cardThere = null;
  }
  function listen(uid) {
    stopListening();
    listenOutings(uid);
    COLLECTIONS.forEach((c) => listenTo(uid, c, 0));
  }
  function listenTo(uid, c, tries) {
    let failed = tries;      // in a row
    unsubscribers.push(onSnapshot(collection(fs, c), (snap) => {
      failed = 0;
      const list = snap.docs.map((d) => Object.assign({}, d.data(), { id: d.id }));
      known[c] = {};
      // keep separate copies: the app edits its own objects, and we compare against these
      list.forEach((r) => { known[c][r.id] = clean(r); });
      hooks.onData(c, list, !!(snap.metadata && snap.metadata.fromCache));
    }, (err) => {            // an error ends a listener for good: say so once, and start a new one a little later
      if (!failed) hooks.onError(codeOf(err));
      later(uid, failed, () => listenTo(uid, c, failed + 1));
    }));
  }
  function later(uid, failed, again) {
    const wait = setTimeout(() => { if (auth.currentUser && auth.currentUser.uid === uid) again(); }, Math.min(60000, 5000 * 2 ** failed));
    unsubscribers.push(() => clearTimeout(wait));
  }
  // "Back by": only the two people in an outing can read it, so a phone asks for its own, as the visitor and as the
  // business, and passes them on once both answers are in. With older rules there are none, and the app leaves it out.
  function listenOutings(uid) {
    const part = { userId: null, hostId: null };
    const listenFor = (field, tries) => {
      let failed = tries;
      unsubscribers.push(onSnapshot(query(collection(fs, 'outings'), where(field, '==', uid)), (snap) => {
        failed = 0;
        part[field] = snap.docs.map((d) => Object.assign({}, d.data(), { id: d.id }));
        if (!part.userId || !part.hostId) return;
        const list = part.userId.concat(part.hostId);
        known.outings = {};
        list.forEach((r) => { known.outings[r.id] = clean(r); });
        hooks.onData('outings', list, !!(snap.metadata && snap.metadata.fromCache));
      }, (err) => {
        if (err && err.code === 'permission-denied') hooks.onOff('outings');
        else later(uid, failed, () => listenFor(field, failed + 1));
      }));
    };
    Object.keys(part).forEach((field) => listenFor(field, 0));
  }

  onAuthStateChanged(auth, (user) => {
    if (user) listen(user.uid); else stopListening();
    hooks.onAuth(user ? user.uid : null);
  });

  // A phone that was locked for a while, or went from Wi-Fi to mobile data, can be left with a connection that looks open
  // and is dead. It would then show an old screen ("waiting for them to accept") while the other phone has moved on. So
  // when the page wakes up, hang up and connect again: whatever it missed comes in at once, and saved writes are sent.
  let asleepAt = 0;
  let calling = false;
  function reconnect() {
    if (!auth.currentUser || pending || calling) return;
    calling = true;
    disableNetwork(fs).then(() => enableNetwork(fs)).catch(() => enableNetwork(fs)).catch(() => {}).then(() => { calling = false; });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) asleepAt = Date.now();
    else if (asleepAt && Date.now() - asleepAt > 5000) reconnect();
  });
  window.addEventListener('online', reconnect);
  window.addEventListener('pageshow', (e) => { if (e.persisted) reconnect(); });

  // Send only what changed since the last version seen, merged into the stored record.
  function changes(c, record) {
    const data = clean(record);
    const old = known[c][data.id];
    if (!old) return data;
    const diff = {};
    Object.keys(data).forEach((k) => {
      if (JSON.stringify(data[k]) !== JSON.stringify(old[k])) diff[k] = data[k];
    });
    return Object.keys(diff).length ? diff : null;
  }
  function write(c, record) {
    const data = changes(c, record);
    if (!data) return null;
    known[c][record.id] = Object.assign({}, known[c][record.id] || {}, clean(record));
    return follow(record.id, setDoc(doc(fs, c, record.id), data, { merge: true }));
  }

  function push(db) {
    const user = auth.currentUser;
    if (!user) return;
    const writes = [];
    RECORDS.forEach((c) => {
      (db[c] || []).forEach((r) => {
        if (!r || !r.id) return;
        const w = write(c, r);
        if (w) writes.push(w);
      });
    });
    const profile = (db.users || []).find((u) => u.id === user.uid);
    if (profile) {
      const w = write('users', profile);
      if (w) writes.push(w);
    }
    // refused by the rules: usually somebody else was faster, for example two helpers who took a call at the same moment
    Promise.all(writes).catch((e) => hooks.onError(e && e.code === 'permission-denied' ? 'late' : codeOf(e)));
  }

  // One record, and whether it really arrived: "sent" in the app has to be true.
  async function writeOne(c, record) {
    try { await write(c, record); return true; } catch (e) { return false; }
  }
  function remove(c, id) { deleteDoc(doc(fs, c, id)).catch(() => {}); }

  // A business's public card, for the page behind the QR code on its poster. Anyone can read one card by its address,
  // without an account; nobody can list them, and there is no phone number in it (firebase/firestore.rules).
  let cardThere = null;      // what the database has, as text, once it has been read
  let cardQueue = Promise.resolve();
  const inOrder = (v) => (Array.isArray(v) ? v.map(inOrder) : v && typeof v === 'object'
    ? Object.keys(v).sort().reduce((o, k) => { o[k] = inOrder(v[k]); return o; }, {}) : v);
  async function readCard(id) {
    try { const s = await getDoc(doc(fs, 'cards', id)); return s.exists() ? s.data() : null; } catch (e) { return null; }
  }
  function syncCard(id, card) {
    const text = JSON.stringify(inOrder(clean(card)));
    cardQueue = cardQueue.then(async () => {
      if (cardThere === null) { const now = await readCard(id); cardThere = now ? JSON.stringify(inOrder(now)) : ''; }
      if (cardThere === text) return;
      await setDoc(doc(fs, 'cards', id), clean(card));
      cardThere = text;
    }).catch(() => {});      // without the newest rules there is no card, and the page asks people to make an account
  }

  async function signUp(phone, pass, profile) {
    pending += 1;
    let cred = null;
    try {
      cred = await createUserWithEmailAndPassword(auth, emailFor(phone), pass);
      const p = clean(Object.assign({}, profile, { id: cred.user.uid }));
      known.users[p.id] = clean(p);
      hooks.onProfile(p);
      await setDoc(doc(fs, 'users', p.id), p);
      return p.id;
    } catch (e) {
      // the account exists but its details could not be saved: remove it so the person can try again
      if (cred && cred.user) { try { await deleteUser(cred.user); } catch (ignored) { await signOut(auth); } }
      throw codeOf(e);
    } finally {
      pending -= 1;
    }
  }

  async function logIn(phone, pass) {
    try {
      await signInWithEmailAndPassword(auth, emailFor(phone), pass);
    } catch (e) {
      throw codeOf(e);
    }
  }

  async function logOut() {
    try { await signOut(auth); } catch (e) { hooks.onError(codeOf(e)); }
  }

  // Delete everything this person created, then the account itself.
  // The password is checked first, so the account is never left half-deleted.
  async function deleteAccount(db, pass) {
    const user = auth.currentUser;
    if (!user) throw 'login';
    pending += 1;
    try {
      try {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, pass));
      } catch (e) {
        throw codeOf(e);
      }
      const uid = user.uid;
      const mine = (c) => (db[c] || []).filter((r) => r.userId === uid);
      const myStorage = mine('storage').map((r) => r.id);
      const photos = (db.photos || []).filter((p) => myStorage.indexOf(p.bookingId) >= 0 || p.by === uid);
      try {
        await Promise.all(photos.map((p) => deleteDoc(doc(fs, 'photos', p.id))));
        await Promise.all(['storage', 'tyres', 'rescues'].flatMap((c) => mine(c).map((r) => deleteDoc(doc(fs, c, r.id)))));
        await Promise.all(mine('outings').map((r) => deleteDoc(doc(fs, 'outings', r.id)).catch(() => {})));
        await deleteDoc(doc(fs, 'cards', uid)).catch(() => {});
        await deleteDoc(doc(fs, 'users', uid));
        await deleteUser(user);
      } catch (e) {
        throw codeOf(e);
      }
    } finally {
      pending -= 1;
    }
  }

  return { signUp, logIn, logOut, push, unsent, write: writeOne, remove, readCard, syncCard, deleteAccount, busy: () => pending > 0 };
}
