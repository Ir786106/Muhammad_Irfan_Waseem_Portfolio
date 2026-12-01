import { validateProject, nextRevision } from '../projects.mjs';

const $ = selector => document.querySelector(selector);
const status = $('#status');
const login = $('#login');
const dashboard = $('#dashboard');
const editor = $('#editor');
const fields = editor.elements;
let records = [];
let current = null;
let editing = false;
let dirty = false;
let busy = false;
let session = 0;

function message(text) {
  status.textContent = text;
}

function discard() {
  return !dirty || confirm('Discard unsaved edits?');
}

function render() {
  const query = $('#query').value.trim().toLowerCase();
  const filter = $('#filter').value;
  const visible = records.filter(({ id, title, status }) => (!filter || status === filter)
    && (id.includes(query) || title.toLowerCase().includes(query)));
  $('#projects').replaceChildren(...visible.map(record => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = record.title + ' · ' + record.status;
    button.addEventListener('click', () => openEditor(record));
    row.append(button);
    return row;
  }));
  if (!visible.length) {
    const empty = document.createElement('li');
    empty.textContent = 'No matching projects.';
    $('#projects').append(empty);
  }
}

function openEditor(record, force = false) {
  if (!force && (busy || !discard())) return;
  current = record;
  editing = true;
  editor.hidden = false;
  fields.slug.value = record?.id ?? '';
  fields.slug.readOnly = record !== null;
  fields.title.value = record?.title ?? '';
  fields.summary.value = record?.summary ?? '';
  fields.displayOrder.value = record?.displayOrder ?? 0;
  fields.featured.checked = record?.featured ?? false;
  $('#save').hidden = record?.status === 'archived';
  $('#publish').hidden = record?.status !== 'draft';
  $('#archive').hidden = !record || record.status === 'archived';
  $('#restore').hidden = record?.status !== 'archived';
  $('#editor-title').textContent = record ? 'Edit ' + record.title : 'New project draft';
  dirty = false;
  if (!force) (record ? fields.title : fields.slug).focus();
}

function closeEditor() {
  editing = dirty = false;
  current = null;
  editor.reset();
  editor.hidden = true;
}

async function start() {
  if (location.hostname !== '127.0.0.1') {
    message('This preview runs only on 127.0.0.1.');
    return;
  }
  const [appApi, authApi, dbApi] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js')
  ]);
  const app = appApi.initializeApp({ projectId: 'demo-portfolio-cms', apiKey: 'demo' });
  const auth = authApi.initializeAuth(app, { persistence: authApi.inMemoryPersistence });
  authApi.connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
  const db = dbApi.getFirestore(app);
  dbApi.connectFirestoreEmulator(db, '127.0.0.1', 8189);

  async function refresh(activeSession) {
    const result = await dbApi.getDocs(dbApi.collection(db, 'portfolioProjects'));
    if (activeSession !== session) return;
    records = result.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
    render();
  }

  authApi.onAuthStateChanged(auth, async user => {
    const activeSession = ++session;
    login.hidden = dashboard.hidden = true;
    closeEditor();
    records = [];
    render();
    if (!user) {
      login.hidden = false;
      message('Sign in with an approved local administrator account.');
      return;
    }
    try {
      const access = await dbApi.getDoc(dbApi.doc(db, 'administrators', user.uid));
      if (activeSession !== session) return;
      if (!access.exists()) {
        message('This account does not have administrator access.');
        login.hidden = false;
        return;
      }
      await refresh(activeSession);
      if (activeSession !== session) return;
      dashboard.hidden = false;
      message('Signed in as a local administrator.');
    } catch {
      if (activeSession !== session) return;
      login.hidden = false;
      message('The local Firestore emulator could not be reached. Check that it is running.');
    }
  });

  login.addEventListener('submit', async event => {
    event.preventDefault();
    const button = login.querySelector('button');
    button.disabled = true;
    try {
      await authApi.signInWithEmailAndPassword(auth, login.elements.email.value, login.elements.password.value);
    } catch {
      message('Sign-in failed. Check the account and ensure the Auth emulator is running.');
    } finally {
      login.elements.password.value = '';
      button.disabled = false;
    }
  });

  async function save(status) {
    if (!editing || busy || !editor.reportValidity()) return;
    if (status === 'archived' && !confirm('Archive this project? It will no longer be public.')) return;
    const activeSession = session;
    const slug = fields.slug.value;
    const expected = current?.revision ?? 0;
    const project = {
      title: fields.title.value, summary: fields.summary.value, displayOrder: fields.displayOrder.valueAsNumber,
      featured: fields.featured.checked, status
    };
    busy = true;
    const controls = [...editor.querySelectorAll('input, textarea, button')];
    for (const control of controls) control.disabled = true;
    $('#logout').disabled = true;
    try {
      validateProject(slug, project);
      const ref = dbApi.doc(db, 'portfolioProjects', slug);
      const saved = await dbApi.runTransaction(db, async transaction => {
        const snapshot = await transaction.get(ref);
        const previous = snapshot.exists() ? snapshot.data() : null;
        const data = nextRevision(slug, previous, expected, project);
        transaction.set(ref, {
          ...data, createdAt: previous?.createdAt ?? dbApi.serverTimestamp(), updatedAt: dbApi.serverTimestamp()
        });
        return data;
      });
      if (activeSession !== session) return;
      openEditor({ id: slug, ...saved }, true);
      message('Saved as ' + status + '.');
      await refresh(activeSession).catch(() => message('Project saved. Reload the page to refresh the project list.'));
    } catch (error) {
      if (activeSession !== session) return;
      message(error.code ? 'Save failed. Check administrator access and the emulator connection.' : error.message);
    } finally {
      busy = false;
      for (const control of controls) control.disabled = false;
      $('#logout').disabled = false;
    }
  }

  $('#query').addEventListener('input', render);
  $('#filter').addEventListener('change', render);
  $('#new-project').addEventListener('click', () => openEditor(null));
  $('#close-editor').addEventListener('click', () => { if (discard()) closeEditor(); });
  $('#logout').addEventListener('click', () => { if (discard()) void authApi.signOut(auth); });
  editor.addEventListener('input', () => { dirty = true; });
  editor.addEventListener('submit', event => { event.preventDefault(); void save(current?.status ?? 'draft'); });
  for (const [button, state] of [['publish', 'published'], ['archive', 'archived'], ['restore', 'draft']]) {
    $('#' + button).addEventListener('click', () => { void save(state); });
  }
  window.addEventListener('beforeunload', event => {
    if (dirty) event.preventDefault();
  });
}

start().catch(() => message('The Firebase SDK could not load. Check network access to the Google SDK and restart this page.'));
