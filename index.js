require('dotenv').config();
const path = require('path');
const express = require('express');
const app = require('./server'); // Assuming ./server exports your Express app

const PORT = process.env.PORT || 3000;

// Serve built frontend files if applicable
app.use(express.static(path.join(__dirname, 'client/dist')));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});