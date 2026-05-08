// Activate the already-imported AI Professor workflow
import { readFileSync } from 'fs';
const N8N_URL = 'http://localhost:5678';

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

  // List workflows
  const listRes = await fetch(`${N8N_URL}/rest/workflows`, { headers });
  const list = await listRes.json();
  console.log('Available workflows:', list.data.map(w => `${w.id}: ${w.name} (active: ${w.active})`).join(', '));

  // Find our workflow
  const wf = list.data.find(w => w.name.includes('Professor'));
  if (!wf) { console.error('Workflow not found'); process.exit(1); }

  console.log(`Found: ${wf.id} - ${wf.name} (active: ${wf.active})`);

  if (wf.active) {
    console.log(' Already active!');
    return;
  }

  // Get full workflow to find versionId
  const getRes = await fetch(`${N8N_URL}/rest/workflows/${wf.id}`, { headers });
  const full = await getRes.json();
  const versionId = full.data.versionId;
  console.log(`VersionId: ${versionId}`);

  // Activate
  const actRes = await fetch(`${N8N_URL}/rest/workflows/${wf.id}/activate`, {
    method: 'POST', headers, body: JSON.stringify({ versionId })
  });
  
  if (!actRes.ok) {
    const err = await actRes.text();
    console.log('Activation failed with body, trying without body...', err);
    const actRes2 = await fetch(`${N8N_URL}/rest/workflows/${wf.id}/activate`, {
      method: 'POST', headers
    });
    if (!actRes2.ok) {
      console.error('Still failed:', await actRes2.text());
      process.exit(1);
    }
    console.log('✓ Activated (no body)');
  } else {
    console.log('✓ Activated!');
  }

  // Also set API key
  const apiKey = 'sk-0Z7RwlNdelld3gkxIwCcnnAF5peN4PmsHW4lGoB5spHuxMnZ';
  const updatedNodes = full.data.nodes.map(node => {
    if (node.name === 'Call AgentRouter LLM API') {
      return { ...node, parameters: { ...node.parameters, headerParameters: { parameters: [
        { name: 'Authorization', value: `Bearer ${apiKey}` },
        { name: 'Content-Type', value: 'application/json' }
      ] } } };
    }
    return node;
  });
  
  await fetch(`${N8N_URL}/rest/workflows/${wf.id}`, {
    method: 'PATCH', headers, body: JSON.stringify({ nodes: updatedNodes })
  });
  console.log('✓ API key configured');

  console.log('\n' + '='.repeat(50));
  console.log(' 🎉 AGENT IS LIVE!');
  console.log('='.repeat(50));
  console.log(` Webhook: http://localhost:5678/webhook/ai-professor/chat`);
  console.log(` Editor:  http://localhost:5678`);
  console.log(` Email:   admin@professor-astra.com`);
  console.log(` Password: Professor123!`);
}

main().catch(console.error);
