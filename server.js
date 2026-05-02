const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const WAITLIST_FILE = path.join(__dirname, 'waitlist.txt');

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Ensure waitlist file exists
if (!fs.existsSync(WAITLIST_FILE)) {
  fs.writeFileSync(
    WAITLIST_FILE,
    'VREN — Drop Zero Waitlist\n' +
    '==========================\n\n',
    'utf8'
  );
}

app.post('/api/waitlist', (req, res) => {
  const { name, email, interest } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' });
  }

  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  // Check for duplicate email
  const existing = fs.readFileSync(WAITLIST_FILE, 'utf8');
  if (existing.toLowerCase().includes(email.trim().toLowerCase())) {
    return res.status(409).json({ error: 'This email is already on the waitlist.' });
  }

  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const interestLabel = interest && interest !== '' ? interest : 'All pieces';

  const entry =
    `Name:      ${name.trim()}\n` +
    `Email:     ${email.trim()}\n` +
    `Interest:  ${interestLabel}\n` +
    `Joined:    ${timestamp}\n` +
    `---\n`;

  fs.appendFile(WAITLIST_FILE, entry, 'utf8', (err) => {
    if (err) {
      console.error('Failed to write to waitlist file:', err);
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
    console.log(`[${timestamp}] New signup: ${name.trim()} <${email.trim()}>`);
    res.status(200).json({ message: 'You are on the list.' });
  });
});

// View waitlist count (no personal data exposed)
app.get('/api/waitlist/count', (req, res) => {
  const content = fs.readFileSync(WAITLIST_FILE, 'utf8');
  const count = (content.match(/^Email:/gm) || []).length;
  res.json({ count });
});

app.listen(PORT, () => {
  console.log(`VREN server running at http://localhost:${PORT}`);
  console.log(`Waitlist data saved to: ${WAITLIST_FILE}`);
});
