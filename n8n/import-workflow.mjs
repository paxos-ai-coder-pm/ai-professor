// Auto-setup: Create n8n owner, import AI Professor workflow, activate it
import { readFileSync } from 'fs';

const N8N_URL = 'http://localhost:5678';
const workflow = JSON.parse(readFileSync('workflows/ai-professor-workflow.json', 'utf-8'));

const OWNER_EMAIL = 'admin@professor-astra.com';
const OWNER_PASSWORD = 'Professor123!';
const API_KEY = 'sk-0Z7RwlNdelld3gkxIwCcnnAF5peN4PmsHW4lGoB5spHuxMnZ';

async function main() {
  try {
    // Step 1: Setup owner account
    console.log('Setting up owner account...');
    const setupRes = await fetch(`${N8N_URL}/rest/owner/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: OWNER_EMAIL,
        password: OWNER_PASSWORD,
        firstName: 'Admin',
        lastName: 'User'
      })
    });

    if (!setupRes.ok) {
      const err = await setupRes.text();
      if (err.includes('already setup')) {
        console.log('Owner already exists, logging in...');
      } else {
        console.error('Setup error:', err);
        process.exit(1);
      }
    } else {
      console.log('✓ Owner account created');
    }

    // Step 2: Login (n8n expects 'emailOrLdapLoginId' not 'emailAddress')
    const loginRes = await fetch(`${N8N_URL}/rest/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrLdapLoginId: OWNER_EMAIL, password: OWNER_PASSWORD })
    });

    if (!loginRes.ok) {
      console.error('Login failed:', await loginRes.text());
      process.exit(1);
    }

    const loginData = await loginRes.json();
    const cookies = loginRes.headers.get('set-cookie') || '';
    console.log('✓ Logged in successfully');

    const headers = {
      'Content-Type': 'application/json',
      'Cookie': cookies
    };

    // Step 3: Inject API key into the workflow
    workflow.nodes = workflow.nodes.map(node => {
      if (node.name === 'Call AgentRouter LLM API') {
        return {
          ...node,
          parameters: {
            ...node.parameters,
            headerParameters: {
              parameters: [
                { name: 'Authorization', value: `Bearer ${API_KEY}` },
                { name: 'Content-Type', value: 'application/json' }
              ]
            }
          }
        };
      }
      return node;
    });

    // Step 4: Create workflow (strip id/versionId so n8n generates its own)
    console.log('Creating workflow...');
    const { id, versionId, ...cleanWorkflow } = workflow;
    
    const createRes = await fetch(`${N8N_URL}/rest/workflows`, {
      method: 'POST',
      headers,
      body: JSON.stringify(cleanWorkflow)
    });

    if (!createRes.ok) {
      console.error('Failed to create workflow:', await createRes.text());
      process.exit(1);
    }

    const result = await createRes.json();
    const workflowId = result.data.id;
    console.log(`✓ Workflow created! (ID: ${workflowId})`);

    // Step 5: Activate
    console.log('Activating workflow...');
    const activateRes = await fetch(`${N8N_URL}/rest/workflows/${workflowId}/activate`, {
      method: 'POST',
      headers
    });

    if (!activateRes.ok) {
      console.error('Activation failed:', await activateRes.text());
      process.exit(1);
    }

    console.log('\n' + '='.repeat(60));
    console.log('  🎉 AI PROFESSOR ASTRA AGENT IS READY!');
    console.log('='.repeat(60));
    console.log('\n  Webhook URL:');
    console.log('  http://localhost:5678/webhook/ai-professor/chat');
    console.log('\n  n8n Editor:');
    console.log('  http://localhost:5678');
    console.log('\n  Login Credentials:');
    console.log(`  Email:    ${OWNER_EMAIL}`);
    console.log(`  Password: ${OWNER_PASSWORD}`);
    console.log('\n  Test the agent with:');
    console.log('  curl -X POST http://localhost:5678/webhook-test/ai-professor/chat ^');
    console.log('    -H "Content-Type: application/json" ^');
    console.log('    -d "{\\"message\\":\\"What is organizational culture?\\",\\"studentName\\":\\"John\\",\\"mode\\":\\"general\\"}"');
    console.log('='.repeat(60));

  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
