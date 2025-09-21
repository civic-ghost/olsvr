// server.js
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';

const app = express();
const PORT = 8080;

// 🔧 Using localhost since server runs on same machine as Ollama
// This server could be on a different machine from the Ollama server
// and in that case set the IP address accordingly.
const OLLAMA_URL = 'http://localhost:11434/api/chat';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

app.post('/chat', async (req, res) => {
  try {
    const ollamaRes = await fetch( OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });

    if (!ollamaRes.body) {
      res.status(500).json({ error: 'No response body from Ollama' });
      return;
    }

    res.setHeader('Content-Type', 'application/json');  // match type
    // Important: set Transfer-Encoding to chunked so the browser knows it's streaming
    res.setHeader('Transfer-Encoding', 'chunked');

    const reader = ollamaRes.body.getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();

  } catch (error) {
    console.error('Error proxying to Ollama:', error);
    res.status(500).json({ error: 'Failed to connect to Ollama server' });
  }
});

// Bind to 0.0.0.0 to accept connections from any IP on the network
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Chat server running at http://0.0.0.0:${PORT}`);
  console.log(`Access from network using: http://[this-machine-ip]:${PORT}`);
});