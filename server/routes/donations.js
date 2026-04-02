const express = require('express');
const router = express.Router();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const { haversineDistance, parseCoords } = require('../utils/geo');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let donationsCol, requestsCol;

async function getCollections() {
  if (!donationsCol) {
    await client.connect();
    const db = client.db('food2charity');
    donationsCol  = db.collection('donations');
    requestsCol   = db.collection('requests');
  }
  return { donationsCol, requestsCol };
}

// POST /api/donations — create a donation and run simple matching
router.post('/', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const body = req.body;
    const donation = {
      ...body,
      status: 'pending',      // pending | accepted | completed | cancelled
      createdAt: new Date(),
      matchedReceiverId: null,
    };
    const result = await donationsCol.insertOne(donation);
    res.status(201).json({ insertedId: result.insertedId, donation });
  } catch (err) {
    console.error('POST /api/donations error:', err);
    res.status(500).json({ message: 'Failed to create donation.' });
  }
});

// GET /api/donations/available — for receivers to browse (with proximity sorting)
router.get('/available', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const { search = '', category = '', lat, lng } = req.query;

    const query = { status: 'pending' };
    if (search)   query.foodName = { $regex: search, $options: 'i' };
    if (category) query.category = category;

    let donations = await donationsCol
      .find(query)
      .sort({ urgent: -1, createdAt: -1 })
      .toArray();

    // If receiver sends their coordinates, calculate real distances & sort
    const receiverLat = parseFloat(lat);
    const receiverLng = parseFloat(lng);

    if (!isNaN(receiverLat) && !isNaN(receiverLng)) {
      donations = donations.map(d => {
        const donationCoords = parseCoords(d.pickupAddress) || (d.lat && d.lng ? { lat: d.lat, lng: d.lng } : null);

        let distance = null;
        if (donationCoords) {
          distance = haversineDistance(receiverLat, receiverLng, donationCoords.lat, donationCoords.lng);
        }

        // Smart matching score: proximity + urgency + freshness
        let matchScore = 0;

        // Proximity score (0-50): closer = higher 
        if (distance !== null) {
          if (distance <= 2)       matchScore += 50;
          else if (distance <= 5)  matchScore += 40;
          else if (distance <= 10) matchScore += 30;
          else if (distance <= 20) matchScore += 20;
          else                     matchScore += 5;
        } else {
          matchScore += 10; // unknown distance gets neutral score
        }

        // Urgency score (0-30)
        if (d.urgent) matchScore += 30;

        // Freshness score (0-20): more recent = higher
        const hoursAgo = (Date.now() - new Date(d.createdAt).getTime()) / (1000 * 60 * 60);
        if (hoursAgo < 1)       matchScore += 20;
        else if (hoursAgo < 6)  matchScore += 15;
        else if (hoursAgo < 24) matchScore += 10;
        else                    matchScore += 5;

        return { ...d, distance, matchScore };
      });

      // Sort: highest match score first, then by distance (nearest first)
      donations.sort((a, b) => {
        if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        if (a.distance !== null) return -1;
        if (b.distance !== null) return 1;
        return 0;
      });
    } else {
      // No receiver coords — add null distance
      donations = donations.map(d => ({ ...d, distance: null, matchScore: null }));
    }

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch available donations.' });
  }
});

// GET /api/donations/my?email=... — fetch donor's own donations
router.get('/my', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const donations = await donationsCol
      .find({ donorEmail: email })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your donations.' });
  }
});

// PATCH /api/donations/:id/cancel — cancel a pending donation
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const result = await donationsCol.updateOne(
      { _id: new ObjectId(req.params.id), status: 'pending' },
      { $set: { status: 'cancelled', updatedAt: new Date() } }
    );
    if (result.matchedCount === 0)
      return res.status(404).json({ message: 'Donation not found or not cancellable.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel donation.' });
  }
});

// PATCH /api/donations/:id/confirm — donor confirms pickup complete
router.patch('/:id/confirm', async (req, res) => {
  try {
    const { donationsCol, requestsCol } = await getCollections();
    const result = await donationsCol.updateOne(
      { _id: new ObjectId(req.params.id), status: 'accepted' },
      { $set: { status: 'completed', completedAt: new Date() } }
    );
    if (result.matchedCount === 0)
      return res.status(404).json({ message: 'Donation not found or not in accepted state.' });

    // Also update the matching request to completed
    await requestsCol.updateOne(
      { donationId: req.params.id, status: { $in: ['pending', 'accepted', 'in_transit'] } },
      { $set: { status: 'completed', updatedAt: new Date() } }
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to confirm donation.' });
  }
});

module.exports = router;
