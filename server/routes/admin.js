const express = require('express');
const router = express.Router();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let usersCol, donationsCol, requestsCol, matchesCol;

async function getCollections() {
  if (!usersCol) {
    await client.connect();
    const db = client.db('food2charity');
    usersCol     = client.db('foodbridge').collection('users');
    donationsCol = db.collection('donations');
    requestsCol  = db.collection('requests');
    matchesCol   = db.collection('matches');
  }
  return { usersCol, donationsCol, requestsCol, matchesCol };
}

// GET /api/admin/stats — platform overview
router.get('/stats', async (req, res) => {
  try {
    const { usersCol, donationsCol, requestsCol } = await getCollections();

    const [totalUsers, totalDonors, totalReceivers, totalDonations, fulfilledRequests, allDonations] = await Promise.all([
      usersCol.countDocuments({}),
      usersCol.countDocuments({ role: 'donor' }),
      usersCol.countDocuments({ role: 'receiver' }),
      donationsCol.countDocuments({}),
      requestsCol.countDocuments({ status: 'completed' }),
      donationsCol.find({ status: 'completed' }).toArray(),
    ]);

    const foodSavedKg = allDonations.reduce((sum, d) => {
      const qty = parseInt(d.quantity) || 0;
      if (d.unit === 'kg') return sum + qty;
      if (d.unit === 'servings') return sum + qty * 0.3;
      if (d.unit === 'boxes') return sum + qty * 2;
      if (d.unit === 'liters') return sum + qty;
      return sum + qty;
    }, 0);

    res.json({
      totalUsers,
      totalDonors,
      totalReceivers,
      totalDonations,
      fulfilledRequests,
      foodSavedKg: Math.round(foodSavedKg),
      pendingDonations: await donationsCol.countDocuments({ status: 'pending' }),
      activeDonations: await donationsCol.countDocuments({ status: 'accepted' }),
    });
  } catch (err) {
    console.error('GET /api/admin/stats error:', err);
    res.status(500).json({ message: 'Failed to fetch stats.' });
  }
});

// GET /api/admin/users — all users with filters
router.get('/users', async (req, res) => {
  try {
    const { usersCol } = await getCollections();
    const { role, status, search } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status === 'suspended') query.suspended = true;
    if (status === 'active') query.suspended = { $ne: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await usersCol
      .find(query, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// PATCH /api/admin/users/:id/suspend — toggle suspend user
router.patch('/users/:id/suspend', async (req, res) => {
  try {
    const { usersCol } = await getCollections();
    const user = await usersCol.findOne({ _id: new ObjectId(req.params.id) });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const newSuspended = !user.suspended;
    await usersCol.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { suspended: newSuspended, updatedAt: new Date() } }
    );

    const io = req.app.get('io');
    if (io) io.emit('status:updated', { type: 'user_suspended', userId: req.params.id, suspended: newSuspended });

    res.json({ success: true, suspended: newSuspended });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user.' });
  }
});

// DELETE /api/admin/users/:id — delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { usersCol } = await getCollections();
    await usersCol.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user.' });
  }
});

// GET /api/admin/donations — all donations with filters
router.get('/donations', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const { status, category, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) query.foodName = { $regex: search, $options: 'i' };

    const donations = await donationsCol
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch donations.' });
  }
});

// PATCH /api/admin/donations/:id/force — force complete or cancel
router.patch('/donations/:id/force', async (req, res) => {
  try {
    const { donationsCol, requestsCol } = await getCollections();
    const { action } = req.body; // 'complete' or 'cancel'
    const newStatus = action === 'complete' ? 'completed' : 'cancelled';

    await donationsCol.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: newStatus, updatedAt: new Date(), forcedBy: 'admin' } }
    );

    // Update related requests
    if (action === 'complete') {
      await requestsCol.updateMany(
        { donationId: req.params.id },
        { $set: { status: 'completed', updatedAt: new Date() } }
      );
    }

    const io = req.app.get('io');
    if (io) io.emit('status:updated', { type: 'donation_forced', donationId: req.params.id, status: newStatus });

    res.json({ success: true, status: newStatus });
  } catch (err) {
    res.status(500).json({ message: 'Failed to force action.' });
  }
});

// GET /api/admin/activity — recent platform events
router.get('/activity', async (req, res) => {
  try {
    const { donationsCol, requestsCol, matchesCol } = await getCollections();

    const [recentDonations, recentRequests, recentMatches] = await Promise.all([
      donationsCol.find({}).sort({ createdAt: -1 }).limit(10).toArray(),
      requestsCol.find({}).sort({ createdAt: -1 }).limit(10).toArray(),
      matchesCol.find({}).sort({ createdAt: -1 }).limit(10).toArray(),
    ]);

    // Merge and sort by time
    const activities = [
      ...recentDonations.map(d => ({
        type: 'donation',
        title: `New donation: ${d.foodName}`,
        user: d.donorName,
        status: d.status,
        urgent: d.urgent,
        time: d.createdAt,
        id: d._id,
      })),
      ...recentRequests.map(r => ({
        type: 'request',
        title: `Request for: ${r.donationName}`,
        user: r.receiverName,
        status: r.status,
        time: r.createdAt,
        id: r._id,
      })),
      ...recentMatches.map(m => ({
        type: 'match',
        title: `Match: ${m.donationName}`,
        user: m.assignedReceiver?.receiverName || 'Pending',
        status: m.status,
        score: m.assignedReceiver?.score || 0,
        time: m.createdAt,
        id: m._id,
      })),
    ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 20);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch activity.' });
  }
});

// GET /api/admin/donations-receivers — all donations with matched receiver info
router.get('/donations-receivers', async (req, res) => {
  try {
    const { donationsCol, requestsCol } = await getCollections();
    const { status, search } = req.query;

    // Get all donations
    const donationQuery = {};
    if (status) donationQuery.status = status;
    if (search) {
      donationQuery.$or = [
        { foodName: { $regex: search, $options: 'i' } },
        { donorName: { $regex: search, $options: 'i' } },
      ];
    }

    const donations = await donationsCol
      .find(donationQuery)
      .sort({ createdAt: -1 })
      .toArray();

    // Get all requests to match against donations
    const allRequests = await requestsCol.find({}).toArray();
    const requestMap = {};
    for (const r of allRequests) {
      // Keep the most relevant request per donation (completed > accepted > pending)
      const existing = requestMap[r.donationId];
      if (!existing || statusPriority(r.status) > statusPriority(existing.status)) {
        requestMap[r.donationId] = r;
      }
    }

    // Also search by receiver name if search is active
    let records = donations.map(d => {
      const req = requestMap[d._id.toString()] || null;
      return {
        _id: d._id,
        foodName: d.foodName,
        category: d.category,
        quantity: d.quantity,
        unit: d.unit,
        donorName: d.donorName,
        donorEmail: d.donorEmail,
        donationStatus: d.status,
        donatedAt: d.createdAt,
        receiverName: req?.receiverName || null,
        receiverEmail: req?.receiverEmail || null,
        requestStatus: req?.status || null,
        receivedAt: req?.status === 'completed' ? (req.updatedAt || req.createdAt) : null,
        rating: req?.rating || null,
      };
    });

    // If searching, also filter by receiver name
    if (search) {
      const lowerSearch = search.toLowerCase();
      records = records.filter(r =>
        (r.foodName && r.foodName.toLowerCase().includes(lowerSearch)) ||
        (r.donorName && r.donorName.toLowerCase().includes(lowerSearch)) ||
        (r.receiverName && r.receiverName.toLowerCase().includes(lowerSearch))
      );
    }

    // Compute stats
    const completed = records.filter(r => r.requestStatus === 'completed' || r.donationStatus === 'completed').length;
    const inProgress = records.filter(r => ['pending', 'accepted', 'in_transit'].includes(r.requestStatus) || ['pending', 'accepted'].includes(r.donationStatus)).length;
    const ratings = records.filter(r => r.rating).map(r => r.rating);
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    res.json({
      records,
      stats: {
        total: records.length,
        completed,
        inProgress,
        avgRating: Math.round(avgRating * 10) / 10,
      },
    });
  } catch (err) {
    console.error('GET /api/admin/donations-receivers error:', err);
    res.status(500).json({ message: 'Failed to fetch donations-receivers data.' });
  }
});

function statusPriority(status) {
  const map = { cancelled: 0, pending: 1, accepted: 2, in_transit: 3, completed: 4 };
  return map[status] || 0;
}

module.exports = router;
