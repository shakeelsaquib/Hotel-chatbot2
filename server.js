require('dotenv').config();
const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const path = require('path');

const AssistantV2 = require('ibm-watson/assistant/v2');
const { IamAuthenticator } = require('ibm-watson/auth');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const assistant = new AssistantV2({
  version: '2021-11-27',
  authenticator: new IamAuthenticator({ apikey: process.env.WATSON_API_KEY }),
  serviceUrl: process.env.WATSON_URL,
});

let sessionId;

app.get('/session', async (req, res) => {
  try {
    const session = await assistant.createSession({ assistantId: process.env.ASSISTANT_ID });
    sessionId = session.result.session_id;
    res.send({ sessionId });
  } catch (err) {
    res.status(500).send({ error: 'Failed to create session' });
  }
});

app.post('/message', async (req, res) => {
  const { message } = req.body;
  try {
    const response = await assistant.message({
      assistantId: process.env.ASSISTANT_ID,
      sessionId,
      input: { message_type: 'text', text: message },
    });
    res.send(response.result);
  } catch (err) {
    res.status(500).send({ error: 'Failed to send message' });
  }
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
