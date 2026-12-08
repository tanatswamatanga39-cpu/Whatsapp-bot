const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Bot is online ✅'));
app.listen(10000, () => console.log('Server running'));

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, printQRInTerminal: true });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) start();
    } else if (connection === 'open') {
      console.log('✅ Bot connected as you!');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const sender = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    if (!text) return;
    const reply = getReplyLikeYou(text.toLowerCase());
    await sock.sendMessage(sender, { text: reply });
  });
}

function getReplyLikeYou(text) {
  if (text.includes('hi') || text.includes('hello') || text.includes('hey')) {
    return "Hi boss 👋 What's up? What phone are you looking for?";
  }
  if (text.includes('price') || text.includes('how much')) {
    return "Which one boss? DM me the model you want, I'll send you the best price I have in Harare 📱";
  }
  if (text.includes('where') || text.includes('location')) {
    return "I'm in Harare, I can do delivery or meet up. Where are you?";
  }
  if (text.includes('available')) {
    return "Yes it's available ✅ Send me a DM, I'll confirm for you now.";
  }
  return "Okay boss, I got you. Tell me more, what exactly do you need? 📱";
}

start();
