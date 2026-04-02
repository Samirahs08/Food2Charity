const express = require('express');
const router = express.Router();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let requestsCol, donationsCol;

async function getCollections() {
  if (!requestsCol) {
    await client.connect();
    const db = client.db('food2charity');
    requestsCol  = db.collection('requests');
    donationsCol = db.collection('donations');
  }
  return { requestsCol, donationsCol };
}

// POST /api/requests — receiver creates a request for a donation
router.post('/', async (req, res) => {
  try {
    const { requestsCol, donationsCol } = await getCollections();
    const { donationId, receiverEmail, receiverName, note } = req.body;

    if (!donationId || !receiverEmail)
      return res.status(400).json({ message: 'donationId and receiverEmail are required.' });

    // Check donation still available
    const donation = await donationsCol.findOne({
      _id: new ObjectId(donationId), status: 'pending'
    });
    if (!donation)
      return res.status(409).json({ message: 'This donation is no longer available.' });

    const newRequest = {
      donationId,
      donationName: donation.foodName,
      donorEmail: donation.donorEmail,
      donorName:  donation.donorName,
      receiverEmail,
      receiverName: receiverName || '',
      note: note || '',
      status: 'pending',     // pending | accepted | in_transit | completed | cancelled
      rating: null,
      createdAt: new Date(),
    };

    const result = await requestsCol.insertOne(newRequest);

    // Mark donation as accepted
    await donationsCol.updateOne(
      { _id: new ObjectId(donationId) },
      { $set: { status: 'accepted', matchedReceiverId: receiverEmail, updatedAt: new Date() } }
    );

    res.status(201).json({ insertedId: result.insertedId, request: newRequest });
  } catch (err) {
    console.error('POST /api/requests error:', err);
    res.status(500).json({ message: 'Failed to create request.' });
  }
});

// GET /api/requests/my?email=... — receiver's own requests
router.get('/my', async (req, res) => {
  try {
    const { requestsCol } = await getCollections();
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required.' });
    const requests = await requestsCol
      .find({ receiverEmail: email })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your requests.' });
  }
});

// PATCH /api/requests/:id/cancel — cancel a pending request
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { requestsCol, donationsCol } = await getCollections();

    const request = await requestsCol.findOne({ _id: new ObjectId(req.params.id) });
    if (!request || request.status !== 'pending')
      return res.status(404).json({ message: 'Request not found or not cancellable.' });

    await requestsCol.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: 'cancelled', updatedAt: new Date() } }
    );
    // Revert donation to pending
    await donationsCol.updateOne(
      { _id: new ObjectId(request.donationId) },
      { $set: { status: 'pending', matchedReceiverId: null } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel request.' });
  }
});

// POST /api/requests/:id/rate — receiver rates donor after completion
router.post('/:id/rate', async (req, res) => {
  try {
    const { requestsCol } = await getCollections();
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });

    const result = await requestsCol.updateOne(
      { _id: new ObjectId(req.params.id), status: 'completed' },
      { $set: { rating, comment: comment || '', ratedAt: new Date() } }
    );
    if (result.matchedCount === 0)
      return res.status(404).json({ message: 'Request not found or not yet completed.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit rating.' });
  }
});

module.exports = router;
