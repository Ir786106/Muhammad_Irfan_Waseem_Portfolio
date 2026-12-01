import { randomUUID } from 'node:crypto';

export async function createDemoAccount({ administrator = false } = {}) {
  const email = 'portfolio-' + randomUUID() + '@example.test';
  const password = randomUUID();
  const auth = await fetch('http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  if (!auth.ok) throw new Error('Could not create a local Auth emulator account.');
  if (administrator) {
    const { localId } = await auth.json();
    const roles = 'http://127.0.0.1:8189/v1/projects/demo-portfolio-cms/databases/(default)/documents/administrators/';
    const role = await fetch(roles + localId, {
      method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { enabled: { booleanValue: true } } })
    });
    if (!role.ok) throw new Error('Could not provision the local administrator.');
  }
  return { email, password };
}

if (process.argv.includes('--create-admin')) {
  console.log(await createDemoAccount({ administrator: true }));
}
