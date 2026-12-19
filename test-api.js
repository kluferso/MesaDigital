const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    const url = req.url;
    const method = req.method;

    if (url.startsWith('/api/events') && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ events: [] }));
    } else if (url.startsWith('/api/setlists') && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ setlists: [] }));
    } else if (url.startsWith('/api/events') && method === 'POST') {
      // Handle PDF upload validation
      const boundary = req.headers['content-type'].split('boundary=')[1];
      const parts = body.split(`--${boundary}`);
      const filePart = parts.find(part => part.includes('filename="')); 
      const fileMatch = filePart?.match(/filename="([^"]+)"/);
      const fileName = fileMatch?.[1];
      const fileContent = filePart?.match(/data:application/pdf;base64,(.*)/)?.[1];

      if (fileName && fileContent) {
        fs.writeFile(`uploads/${fileName}`, fileContent, 'base64', err => {
          if (err) res.end('PDF upload failed');
          else res.end('PDF uploaded');
        });
      } else {
        res.end('Invalid PDF upload');
      }
    }
  });
});

server.listen(3000, () => console.log('Test API server running on port 3000'));
