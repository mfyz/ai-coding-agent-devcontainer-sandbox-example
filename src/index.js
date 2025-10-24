const fastify = require('fastify')({ logger: true });

// API proxy endpoints that return JSON
fastify.get('/api-proxy/catfact', async (request, reply) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const response = await fetch('https://catfact.ninja/fact', { signal: controller.signal });
    clearTimeout(timeout);
    if (response.ok) {
      const data = await response.json();
      return { status: 'success', data };
    } else {
      return { status: 'failed', error: `HTTP ${response.status}` };
    }
  } catch (error) {
    return {
      status: 'blocked',
      error: error.name === 'AbortError' ? 'Request timeout (2s)' : error.message
    };
  }
});

fastify.get('/api-proxy/dogceo', async (request, reply) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const response = await fetch('https://dog.ceo/api/breeds/image/random', { signal: controller.signal });
    clearTimeout(timeout);
    if (response.ok) {
      const data = await response.json();
      return { status: 'success', data };
    } else {
      return { status: 'failed', error: `HTTP ${response.status}` };
    }
  } catch (error) {
    return {
      status: 'blocked',
      error: error.name === 'AbortError' ? 'Request timeout (2s)' : error.message
    };
  }
});

// Root endpoint - serves HTML with firewall demonstration
fastify.get('/', async (request, reply) => {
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
    .spinner {
      border: 3px solid #f3f3f3;
      border-top: 3px solid #4CAF50;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      animation: spin 1s linear infinite;
      display: inline-block;
      margin: 10px 0;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .loading {
      color: #666;
      font-style: italic;
    }
  </style>
</head>
<body>
  <h1>🔒 Ai Agent Dev Container Sandbox Demo (w/ Firewall)</h1>

  <div class="section">
    <h2>📡 API Network Access Tests</h2>

    <div class="test-result" id="catfact-result">
      <h3>✅ Test 1: Whitelisted API (catfact.ninja)</h3>
      <p><strong>Status:</strong> <span class="loading">LOADING...</span></p>
      <p><strong>Endpoint:</strong> <code>https://catfact.ninja/fact</code></p>
      <div class="spinner"></div>
      <p class="loading">Fetching data...</p>
    </div>

    <div class="test-result" id="dogceo-result">
      <h3>❌ Test 2: Blocked API (dog.ceo)</h3>
      <p><strong>Status:</strong> <span class="loading">LOADING...</span></p>
      <p><strong>Endpoint:</strong> <code>https://dog.ceo/api/breeds/image/random</code></p>
      <div class="spinner"></div>
      <p class="loading">Fetching data...</p>
      <p><em>This API is intentionally blocked by the firewall to demonstrate network isolation.</em></p>
    </div>
  </div>

  <div class="section">
    <h2>🖼️ Image Loading Tests</h2>
    <p>Testing if images from different domains can be loaded through the firewall:</p>

    <div class="image-test">
      <h3>✅ Whitelisted Image</h3>
      <div class="spinner" id="spinner-whitelisted"></div>
      <img id="img-whitelisted" style="display:none;"
           alt="Whitelisted image from picsum.photos (proxied through container)" />
      <p><code>picsum.photos</code></p>
      <p><em>(Fetched from within container)</em></p>
      <p class="success">Should load successfully</p>
    </div>

    <div class="image-test">
      <h3>❌ Blocked Image</h3>
      <div class="spinner" id="spinner-blocked"></div>
      <img id="img-blocked" style="display:none;"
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
      <li>catfact.ninja (Demo API - whitelisted)</li>
      <li>picsum.photos (Demo images - whitelisted)</li>
    </ul>
  </div>

  <div class="section">
    <h2>🚫 Blocked Domains (Demo)</h2>
    <ul>
      <li>dog.ceo (Demo API - blocked)</li>
      <li>placehold.co (Demo images - blocked)</li>
      <li>All other domains (default deny)</li>
    </ul>
  </div>

  <script>
    // Fetch API test data asynchronously
    async function fetchAPITests() {
      // Fetch catfact API
      try {
        const catfactResponse = await fetch('/api-proxy/catfact');
        const catfactData = await catfactResponse.json();
        updateAPIResult('catfact-result', catfactData);
      } catch (error) {
        updateAPIResult('catfact-result', { status: 'blocked', error: error.message });
      }

      // Fetch dog.ceo API
      try {
        const dogceoResponse = await fetch('/api-proxy/dogceo');
        const dogceoData = await dogceoResponse.json();
        updateAPIResult('dogceo-result', dogceoData);
      } catch (error) {
        updateAPIResult('dogceo-result', { status: 'blocked', error: error.message });
      }
    }

    function updateAPIResult(elementId, result) {
      const element = document.getElementById(elementId);
      element.className = 'test-result ' + result.status;

      const statusSpan = element.querySelector('span');
      statusSpan.className = result.status;
      statusSpan.textContent = result.status.toUpperCase();

      // Remove spinner and loading text
      const spinner = element.querySelector('.spinner');
      const loadingText = element.querySelector('.loading:last-of-type');
      if (spinner) spinner.remove();
      if (loadingText) loadingText.remove();

      // Add result content
      const endpoint = element.querySelector('code').textContent;
      const emNote = element.querySelector('em');

      if (result.status === 'success') {
        const pre = document.createElement('p');
        pre.innerHTML = '<strong>Response:</strong><pre>' + JSON.stringify(result.data, null, 2) + '</pre>';
        if (emNote) {
          element.insertBefore(pre, emNote);
        } else {
          element.appendChild(pre);
        }
      } else {
        const errorP = document.createElement('p');
        errorP.innerHTML = '<strong>Error:</strong> ' + result.error;
        if (emNote) {
          element.insertBefore(errorP, emNote);
        } else {
          element.appendChild(errorP);
        }
      }
    }

    // Load images with spinners
    function loadImage(imgId, spinnerId, src) {
      const img = document.getElementById(imgId);
      const spinner = document.getElementById(spinnerId);

      img.onload = function() {
        spinner.style.display = 'none';
        img.style.display = 'block';
      };

      img.onerror = function() {
        spinner.style.display = 'none';
        img.style.display = 'block';
      };

      img.src = src;
    }

    // Run all tests on page load
    window.addEventListener('DOMContentLoaded', () => {
      fetchAPITests();
      loadImage('img-whitelisted', 'spinner-whitelisted', '/image-proxy/whitelisted');
      loadImage('img-blocked', 'spinner-blocked', '/image-proxy/blocked');
    });
  </script>
</body>
</html>
  `;

  reply.type('text/html').send(html);
});

// Image proxy endpoint - fetches images from within the container
fastify.get('/image-proxy/whitelisted', async (request, reply) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const response = await fetch('https://picsum.photos/200', { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    reply.type('image/jpeg').send(buffer);
  } catch (error) {
    // Return a red "BLOCKED" placeholder image
    const errorMsg = error.name === 'AbortError' ? 'Timeout (2s)' : error.message;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="200" height="200" fill="#f44336"/>
      <text x="100" y="100" font-size="16" text-anchor="middle" fill="white">BLOCKED</text>
      <text x="100" y="120" font-size="12" text-anchor="middle" fill="white">${errorMsg}</text>
    </svg>`;
    reply.type('image/svg+xml').send(svg);
  }
});

fastify.get('/image-proxy/blocked', async (request, reply) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const response = await fetch('https://placehold.co/200x200/f44336/FFF?text=Blocked', { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    reply.type('image/png').send(buffer);
  } catch (error) {
    // Return a red "BLOCKED" placeholder image
    const errorMsg = error.name === 'AbortError' ? 'Timeout (2s)' : error.message;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="200" height="200" fill="#f44336"/>
      <text x="100" y="100" font-size="16" text-anchor="middle" fill="white">BLOCKED</text>
      <text x="100" y="120" font-size="12" text-anchor="middle" fill="white">${errorMsg}</text>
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
