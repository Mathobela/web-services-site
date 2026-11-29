'use strict';
// CommonJS entry point for hosts that start the app with `node server.js`, `npm start`
// or cPanel/Passenger (which loads the startup file with require() and can't start .mjs directly).
import('./server/server.mjs')
  .then(({ server }) => {
    const port = process.env.PORT || 3000;
    server.listen(port, () => console.log(`Server listening on port ${port}`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
