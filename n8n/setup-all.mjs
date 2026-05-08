import { readFileSync } from 'fs';

const N8N_URL = 'http://localhost:5678';
const SLEEP = (ms) => new Promise(r => setTimeout(r, ms));

async function waitForN8n() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(N8N_URL + '/rest/healthz', { signal: AbortSignal.timeout(2000) });
      if (res.ok || res.status === 404) { console.log('n8n is ready!'); return; }
    } catch {}
    process.stdout.write('.');
    await SLEEP(1000);
  }
  throw new Error('n8n did not start');
}

async function main() {
  console.log('Waiting for n8n to start...');
  await waitForN8n();

  // Setup owner
  console.log('\nSetting up owner...');
  const setupRes = await fetch(`${N8N_URL}/rest/owner/setup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@professor-astra.com',
      password: 'Professor123!',
      firstName: 'Admin',
      lastName: 'User'
    })
  });
  console.log('Setup:', setupRes.ok ? '✓' : 'already exists');

  // Login
  console.log('Logging in...');
  const loginRes = await fetch(`${N8N_URL}/rest/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrLdapLoginId: 'admin@professor-astra.com', password: 'Professor123!' })
  });
  
  if (!loginRes.ok) { console.error('Login failed:', await loginRes.text()); process.exit(1); }
  const cookies = loginRes.headers.get('set-cookie') || '';
  const headers = { 'Content-Type': 'application/json', 'Cookie': cookies };
  console.log('✓ Logged in');

  // Load and prepare workflow
  const workflow = JSON.parse(readFileSync('workflows/ai-professor-workflow.json', 'utf-8'));
  workflow.nodes = workflow.nodes.map(node => {
    if (node.name === 'Call AgentRouter LLM API') {
      return { ...node, parameters: { ...node.parameters, headerParameters: { parameters: [
        { name: 'Authorization', value: 'Bearer sk-0Z7RwlNdelld3gkxIwCcnnAF5peN4PmsHW4lGoB5spHuxMnZ' },
        { name: 'Content-Type', value: 'application/json' }
      ] } } };
    }
    return node;
  });

  // Create workflow
  console.log('Creating AI Professor workflow...');
  const { id, versionId, ...clean } = workflow;
  const createRes = await fetch(`${N8N_URL}/rest/workflows`, {
    method: 'POST', headers, body: JSON.stringify(clean)
  });
  if (!createRes.ok) { console.error('Create failed:', await createRes.text()); process.exit(1); }
  const result = await createRes.json();
  const wid = result.data.id;
  const vId = result.data.versionId || result.data.id;
  console.log(`✓ Workflow created (ID: ${wid}, version: ${vId})`);

  // Now activate with the versionId from the response
  console.log('Activating...');
  const act = await fetch(`${N8N_URL}/rest/workflows/${wid}/activate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ versionId: vId })
  });
  if (!act.ok) { 
    // Try without body
    const act2 = await fetch(`${N8N_URL}/rest/workflows/${wid}/activate`, {
      method: 'POST', headers
    });
    if (!act2.ok) {
      console.error('Activate failed:', await act2.text());
      process.exit(1);
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(' 🎉 AI PROFESSOR ASTRA AGENT IS LIVE!');
  console.log('='.repeat(50));
  console.log('\n  Webhook:  http://localhost:5678/webhook/ai-professor/chat');
  console.log('  Editor:   http://localhost:5678');
  console.log('  Email:    admin@professor-astra.com');
  console.log('  Password: Professor123!');
  console.log('\n  Test:');
  console.log('  curl -X POST http://localhost:5678/webhook-test/ai-professor/chat -H "Content-Type: application/json" -d "{\"message\":\"Hello!\",\"studentName\":\"Test\",\"mode\":\"general\"}"');
}

main().catch(console.error);
