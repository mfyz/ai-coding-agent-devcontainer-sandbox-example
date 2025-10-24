const fastify = require('fastify')({ logger: true });

// Root endpoint - serves HTML with firewall demonstration
fastify.get('/', async (request, reply) => {
  // Test API calls
  let jsonplaceholderResult = { status: 'unknown', data: null, error: null };
  let publicapisResult = { status: 'unknown', data: null, error: null };

  // Test 1: Whitelisted API (jsonplaceholder.typicode.com)
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos/1');
    if (response.ok) {
      jsonplaceholderResult.status = 'success';
      jsonplaceholderResult.data = await response.json();
    } else {
      jsonplaceholderResult.status = 'failed';
      jsonplaceholderResult.error = `HTTP ${response.status}`;
    }
  } catch (error) {
    jsonplaceholderResult.status = 'blocked';
    jsonplaceholderResult.error = error.message;
  }

  // Test 2: Blocked API (api.publicapis.org)
  try {
    const response = await fetch('https://api.publicapis.org/entries');
    if (response.ok) {
      publicapisResult.status = 'success';
      publicapisResult.data = await response.json();
    } else {
      publicapisResult.status = 'failed';
      publicapisResult.error = `HTTP ${response.status}`;
    }
  } catch (error) {
    publicapisResult.status = 'blocked';
    publicapisResult.error = error.message;
  }

  // Generate HTML response
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Claude Code Dev Container - Firewall Demo</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      max-width: 900px;
      margin: 50px auto;
      padding: 20px;
      background: #f5f5f5;
    }
    h1 {
      color: #333;
      border-bottom: 3px solid #4CAF50;
      padding-bottom: 10px;
    }
    .section {
      background: white;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .success {
      color: #4CAF50;
      font-weight: bold;
    }
    .blocked {
      color: #f44336;
      font-weight: bold;
    }
    .test-result {
      margin: 15px 0;
      padding: 15px;
      border-left: 4px solid #ddd;
      background: #fafafa;
    }
    .test-result.success {
      border-left-color: #4CAF50;
      background: #f1f8f4;
    }
    .test-result.blocked {
      border-left-color: #f44336;
      background: #fef1f1;
    }
    .image-test {
      display: inline-block;
      margin: 15px 20px;
      text-align: center;
    }
    .image-test img {
      display: block;
      margin: 10px auto;
      border: 2px solid gray;
      border-radius: 4px;
      width: 200px;
      height: 200px;
      object-fit: cover;
      background-color: #efefef;
    }
    code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }
    pre {
      background: #f4f4f4;
      padding: 10px;
      border-radius: 4px;
      overflow-x: auto;
    }
  </style>
</head>
<body>
  <h1>🔒 Claude Code Dev Container - Firewall Demo</h1>

  <div class="section">
    <h2>📡 API Network Access Tests</h2>

    <div class="test-result ${jsonplaceholderResult.status}">
      <h3>✅ Test 1: Whitelisted API (jsonplaceholder.typicode.com)</h3>
      <p><strong>Status:</strong> <span class="${jsonplaceholderResult.status}">${jsonplaceholderResult.status.toUpperCase()}</span></p>
      <p><strong>Endpoint:</strong> <code>https://jsonplaceholder.typicode.com/todos/1</code></p>
      ${jsonplaceholderResult.status === 'success'
        ? `<p><strong>Response:</strong></p><pre>${JSON.stringify(jsonplaceholderResult.data, null, 2)}</pre>`
        : `<p><strong>Error:</strong> ${jsonplaceholderResult.error}</p>`
      }
    </div>

    <div class="test-result ${publicapisResult.status}">
      <h3>❌ Test 2: Blocked API (api.publicapis.org)</h3>
      <p><strong>Status:</strong> <span class="${publicapisResult.status}">${publicapisResult.status.toUpperCase()}</span></p>
      <p><strong>Endpoint:</strong> <code>https://api.publicapis.org/entries</code></p>
      ${publicapisResult.status === 'success'
        ? `<p><strong>Response:</strong></p><pre>${JSON.stringify(publicapisResult.data, null, 2)}</pre>`
        : `<p><strong>Error:</strong> ${publicapisResult.error}</p>`
      }
      <p><em>This API is intentionally blocked by the firewall to demonstrate network isolation.</em></p>
    </div>
  </div>

  <div class="section">
    <h2>🖼️ Image Loading Tests</h2>
    <p>Testing if images from different domains can be loaded through the firewall:</p>

    <div class="image-test">
      <h3>✅ Whitelisted Image</h3>
      <img src="/image-proxy/whitelisted"
           alt="Whitelisted image from picsum.photos (proxied through container)" />
      <p><code>picsum.photos</code></p>
      <p><em>(Fetched from within container)</em></p>
      <p class="success">Should load successfully</p>
    </div>

    <div class="image-test">
      <h3>❌ Blocked Image</h3>
      <img src="/image-proxy/blocked"
           alt="Blocked image from placehold.co (proxied through container)" />
      <p><code>placehold.co</code></p>
      <p><em>(Fetched from within container)</em></p>
      <p class="blocked">Should fail to load</p>
    </div>
  </div>

  <div class="section">
    <h2>🔐 Security Model</h2>
    <ul>
      <li><strong>Default Deny:</strong> All external network access blocked by default</li>
      <li><strong>Selective Allow:</strong> Only whitelisted domains are accessible</li>
      <li><strong>Container Isolation:</strong> Claude Code runs inside the container</li>
      <li><strong>Firewall Rules:</strong> iptables controls all network traffic</li>
    </ul>
  </div>

  <div class="section">
    <h2>📋 Whitelisted Domains</h2>
    <ul>
      <li>api.anthropic.com (Claude API)</li>
      <li>claude.ai (WebFetch)</li>
      <li>statsig.anthropic.com (Telemetry)</li>
      <li>sentry.io (Error reporting)</li>
      <li>registry.npmjs.org (npm packages)</li>
      <li>github.com (git operations)</li>
      <li>jsonplaceholder.typicode.com (Demo API - whitelisted)</li>
      <li>picsum.photos (Demo images - whitelisted)</li>
    </ul>
  </div>

  <div class="section">
    <h2>🚫 Blocked Domains (Demo)</h2>
    <ul>
      <li>api.publicapis.org (Demo API - blocked)</li>
      <li>placehold.co (Demo images - blocked)</li>
      <li>All other domains (default deny)</li>
    </ul>
  </div>
</body>
</html>
  `;

  reply.type('text/html').send(html);
});

// Image proxy endpoint - fetches images from within the container
fastify.get('/image-proxy/whitelisted', async (request, reply) => {
  try {
    const response = await fetch('https://picsum.photos/200');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    reply.type('image/jpeg').send(buffer);
  } catch (error) {
    // Return a red "BLOCKED" placeholder image
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="200" height="200" fill="#f44336"/>
      <text x="100" y="100" font-size="16" text-anchor="middle" fill="white">BLOCKED</text>
      <text x="100" y="120" font-size="12" text-anchor="middle" fill="white">${error.message}</text>
    </svg>`;
    reply.type('image/svg+xml').send(svg);
  }
});

fastify.get('/image-proxy/blocked', async (request, reply) => {
  try {
    const response = await fetch('https://placehold.co/200x200/f44336/FFF?text=Blocked');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    reply.type('image/png').send(buffer);
  } catch (error) {
    // Return a red "BLOCKED" placeholder image
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="200" height="200" fill="#f44336"/>
      <text x="100" y="100" font-size="16" text-anchor="middle" fill="white">BLOCKED</text>
      <text x="100" y="120" font-size="12" text-anchor="middle" fill="white">${error.message}</text>
    </svg>`;
    reply.type('image/svg+xml').send(svg);
  }
});

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Start the server
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 Server is running on http://localhost:3000');
    console.log('📡 Open your browser to see the firewall demonstration');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
