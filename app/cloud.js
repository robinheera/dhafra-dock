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
  getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const COLLECTIONS = ['users', 'storage', 'tyres', 'rescues', 'photos'];
const RECORDS = ['storage', 'tyres', 'rescues', 'photos'];

export function start(config, hooks) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const known = {};          // collection -> id -> the record as last seen or written
  let unsubscribers = [];
  let pending = 0;           // sign-up or account deletion in progress

  COLLECTIONS.forEach((c) => { known[c] = {}; });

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
  }
  function listen() {
    stopListening();
    COLLECTIONS.forEach((c) => {
      const unsub = onSnapshot(collection(fs, c), (snap) => {
        const list = snap.docs.map((d) => Object.assign({}, d.data(), { id: d.id }));
        known[c] = {};
        // keep separate copies: the app edits its own objects, and we compare against these
        list.forEach((r) => { known[c][r.id] = clean(r); });
        hooks.onData(c, list, !!(snap.metadata && snap.metadata.fromCache));
      }, (err) => hooks.onError(codeOf(err)));
      unsubscribers.push(unsub);
    });
  }

  onAuthStateChanged(auth, (user) => {
    if (user) listen(); else stopListening();
    hooks.onAuth(user ? user.uid : null);
  });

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
    return setDoc(doc(fs, c, record.id), data, { merge: true });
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
    Promise.all(writes).catch((e) => hooks.onError(codeOf(e)));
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
        await deleteDoc(doc(fs, 'users', uid));
        await deleteUser(user);
      } catch (e) {
        throw codeOf(e);
      }
    } finally {
      pending -= 1;
    }
  }

  return { signUp, logIn, logOut, push, deleteAccount, busy: () => pending > 0 };
}
