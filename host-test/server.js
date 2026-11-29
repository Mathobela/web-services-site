'use strict';
// Host test: if this page shows "Hello from host-test", the host can run Node apps from this repo.
const http = require('http');
const port = process.env.PORT || 3000;
http
  .createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Hello from host-test. Node ${process.version}\n`);
  })
  .listen(port, () => console.log(`host-test listening on port ${port}`));
