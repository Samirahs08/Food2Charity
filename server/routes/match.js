const express = require('express');
const router = express.Router();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let donationsCol, requestsCol, usersCol, matchesCol;

async function getCollections() {
  if (!donationsCol) {
    await client.connect();
    const db = client.db('food2charity');
    donationsCol = db.collection('donations');
    requestsCol  = db.collection('requests');
    usersCol     = client.db('foodbridge').collection('users');
    matchesCol   = db.collection('matches');
  }
  return { donationsCol, requestsCol, usersCol, matchesCol };
}

// ── Smart Matching Algorithm ─────────────────────────────────────────────────
function calculateMatchScore(donation, receiver) {
  let score = 0;
  const breakdown = {};

  // Proximity score (0-40 pts) — simulate based on location strings
  const donorLoc  = (donation.pickupAddress || '').toLowerCase();
  const recLoc    = (receiver.location || '').toLowerCase();
  if (donorLoc && recLoc) {
    // Same city gets high proximity score
    const donorCity = donorLoc.split(',')[0]?.trim();
    const recCity   = recLoc.split(',')[0]?.trim();
    if (donorCity && recCity && donorCity === recCity) {
      score += 40;
      breakdown.proximity = 40;
    } else if (donorLoc.includes(recCity) || recLoc.includes(donorCity)) {
      score += 25;
      breakdown.proximity = 25;
    } else {
      score += 10;
      breakdown.proximity = 10;
    }
  } else {
    score += 5;
    breakdown.proximity = 5;
  }

  // Urgency score (0-30 pts)
  if (donation.urgent) {
    score += 30;
    breakdown.urgency = 30;
  } else {
    score += 10;
    breakdown.urgency = 10;
  }

  // Request history score (0-20 pts) — fewer past requests = higher priority
  const pastRequests = receiver.requestCount || 0;
  if (pastRequests === 0) {
    score += 20;
    breakdown.history = 20;
  } else if (pastRequests < 5) {
    score += 15;
    breakdown.history = 15;
  } else if (pastRequests < 10) {
    score += 10;
    breakdown.history = 10;
  } else {
    score += 5;
    breakdown.history = 5;
  }

  // Activity score (0-10 pts) — recently active receivers get bonus
  if (receiver.lastActive) {
    const daysSince = (Date.now() - new Date(receiver.lastActive).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 1) { score += 10; breakdown.activity = 10; }
    else if (daysSince < 7) { score += 7; breakdown.activity = 7; }
    else { score += 3; breakdown.activity = 3; }
  } else {
    score += 5;
    breakdown.activity = 5;
  }

  return { score: Math.min(score, 100), breakdown };
}

// POST /api/match/run — trigger matching for a donation ID
router.post('/run', async (req, res) => {
  try {
    const { donationsCol, usersCol, matchesCol } = await getCollections();
    const { donationId } = req.body;

    if (!donationId) return res.status(400).json({ message: 'donationId is required.' });

    const donation = await donationsCol.findOne({ _id: new ObjectId(donationId) });
    if (!donation) return res.status(404).json({ message: 'Donation not found.' });

    // Get all receivers
    const receivers = await usersCol.find({ role: 'receiver' }).toArray();

    // Get request counts for each receiver
    const { requestsCol } = await getCollections();
    const receiverScores = [];

    for (const receiver of receivers) {
      const requestCount = await requestsCol.countDocuments({ receiverEmail: receiver.email });
      const { score, breakdown } = calculateMatchScore(donation, { ...receiver, requestCount });

      receiverScores.push({
        receiverId: receiver._id.toString(),
        receiverEmail: receiver.email,
        receiverName: receiver.name,
        receiverLocation: receiver.location || '',
        score,
        breakdown,
      });
    }

    // Sort by score descending
    receiverScores.sort((a, b) => b.score - a.score);
    const topMatches = receiverScores.slice(0, 5);

    // Save match record
    const matchRecord = {
      donationId: donationId,
      donationName: donation.foodName,
      donorEmail: donation.donorEmail,
      donorName: donation.donorName,
      category: donation.category,
      urgent: donation.urgent || false,
      suggestions: topMatches,
      status: 'pending', // pending | approved | rejected
      assignedReceiver: topMatches[0] || null,
      createdAt: new Date(),
    };

    // Upsert: replace existing match for this donation
    await matchesCol.updateOne(
      { donationId },
      { $set: matchRecord },
      { upsert: true }
    );

    // Emit socket event if io is available
    const io = req.app.get('io');
    if (io) {
      io.emit('donation:new', { donation, topMatches });
      if (topMatches[0]) {
        io.emit('match:assigned', {
          donationId,
          donationName: donation.foodName,
          receiver: topMatches[0],
        });
      }
    }

    res.json({ matchRecord, topMatches });
  } catch (err) {
    console.error('POST /api/match/run error:', err);
    res.status(500).json({ message: 'Matching failed.' });
  }
});

// GET /api/match/suggestions/:donationId — return top matches
router.get('/suggestions/:donationId', async (req, res) => {
  try {
    const { matchesCol } = await getCollections();
    const match = await matchesCol.findOne({ donationId: req.params.donationId });
    if (!match) return res.status(404).json({ message: 'No matches found for this donation.' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch suggestions.' });
  }
});

// GET /api/match/all — fetch all matches (for admin)
router.get('/all', async (req, res) => {
  try {
    const { matchesCol } = await getCollections();
    const matches = await matchesCol.find({}).sort({ createdAt: -1 }).toArray();
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch matches.' });
  }
});

// PATCH /api/match/:id/approve — admin approves a match
router.patch('/:id/approve', async (req, res) => {
  try {
    const { matchesCol, donationsCol, requestsCol } = await getCollections();
    const { receiverEmail, receiverName } = req.body;

    const match = await matchesCol.findOne({ _id: new ObjectId(req.params.id) });
    if (!match) return res.status(404).json({ message: 'Match not found.' });

    // Update match status
    const assignedReceiver = receiverEmail
      ? match.suggestions.find(s => s.receiverEmail === receiverEmail) || match.assignedReceiver
      : match.assignedReceiver;

    await matchesCol.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: 'approved', assignedReceiver, approvedAt: new Date() } }
    );

    // Create the actual request
    if (assignedReceiver) {
      const donation = await donationsCol.findOne({ _id: new ObjectId(match.donationId) });
      if (donation && donation.status === 'pending') {
        await requestsCol.insertOne({
          donationId: match.donationId,
          donationName: match.donationName,
          donorEmail: match.donorEmail,
          donorName: match.donorName,
          receiverEmail: assignedReceiver.receiverEmail,
          receiverName: assignedReceiver.receiverName,
          status: 'accepted',
          createdAt: new Date(),
        });
        await donationsCol.updateOne(
          { _id: new ObjectId(match.donationId) },
          { $set: { status: 'accepted', matchedReceiverId: assignedReceiver.receiverEmail, updatedAt: new Date() } }
        );
      }
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('match:approved', { matchId: req.params.id, assignedReceiver });
      io.emit('request:accepted', { donationId: match.donationId, receiver: assignedReceiver });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('PATCH /api/match/:id/approve error:', err);
    res.status(500).json({ message: 'Failed to approve match.' });
  }
});

// PATCH /api/match/:id/reject — reject and re-run matching
router.patch('/:id/reject', async (req, res) => {
  try {
    const { matchesCol } = await getCollections();
    await matchesCol.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: 'rejected', rejectedAt: new Date() } }
    );

    const io = req.app.get('io');
    if (io) io.emit('match:rejected', { matchId: req.params.id });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject match.' });
  }
});

module.exports = router;
