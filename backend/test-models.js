const https = require('https');
require('dotenv').config();

https.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`, (res) => {
  let data = '';
  res.on('data', chunk => { data += chunk; });
  res.on('end', () => { console.log(JSON.parse(data)); });
});
