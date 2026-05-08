// Test the AI Professor agent (production webhook)
const res = await fetch('http://localhost:5678/webhook/ai-professor/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: 'What is organizational culture?',
    studentName: 'John',
    mode: 'general'
  })
});

const data = await res.json();
console.log('Status:', res.status);
console.log('Response:', JSON.stringify(data, null, 2));
