// Re-import AI Professor workflow with fixed responseMode
import { readFileSync } from 'fs';

const N8N_URL = 'http://localhost:5678';
const workflow = JSON.parse(readFileSync('workflows/ai-professor-workflow.json', 'utf-8'));

async function main() {
  // Login
  const loginRes = await fetch(`${N8N_URL}/rest/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrLdapLoginId: 'admin@professor-astra.com', password: 'Professor123!' })
  });
  if (!loginRes.ok) { console.error('Login failed:', await loginRes.text()); process.exit(1); }
  const cookies = loginRes.headers.get('set-cookie') || '';
  const headers = { 'Content-Type': 'application/json', 'Cookie': cookies };
  console.log('✓ Logged in');

  // List existing workflows
  const listRes = await fetch(`${N8N_URL}/rest/workflows`, { headers });
  const list = await listRes.json();
  for (const wf of list.data) {
    if (wf.name.includes('Professor')) {
      console.log(`Deleting old workflow: ${wf.id}...`);
      await fetch(`${N8N_URL}/rest/workflows/${wf.id}`, { method: 'DELETE', headers });
    }
  }

  // Create workflow fresh
  const { id, versionId, ...clean } = workflow;
  console.log('Creating AI Professor workflow...');
  const createRes = await fetch(`${N8N_URL}/rest/workflows`, {
    method: 'POST',
    headers,
    body: JSON.stringify(clean)
  });
  if (!createRes.ok) { console.error('Create failed:', await createRes.text()); process.exit(1); }
  const result = await createRes.json();
  const wid = result.data.id;
  console.log(`✓ Created (ID: ${wid})`);

  // Get the workflow to find its versionId
  console.log('Fetching versionId...');
  const getRes = await fetch(`${N8N_URL}/rest/workflows/${wid}`, { headers });
  const full = await getRes.json();
  const vId = full.data.versionId;
  console.log(`versionId: ${vId}`);

  // Activate with versionId
  console.log('Activating...');
  const actRes = await fetch(`${N8N_URL}/rest/workflows/${wid}/activate`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ versionId: vId })
  });
  
  if (!actRes.ok) {
    const errText = await actRes.text();
    console.error('Activation failed:', errText);
    process.exit(1);
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(' 🎉 AI PROFESSOR ASTRA AGENT IS LIVE!');
  console.log('='.repeat(50));
  console.log('\n  Webhook:  http://localhost:5678/webhook/ai-professor/chat');
  console.log('  Editor:   http://localhost:5678');
  console.log('  Email:    admin@professor-astra.com');
  console.log('  Password: Professor123!');
}

main().catch(console.error);
