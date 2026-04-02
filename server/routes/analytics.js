const express = require('express');
const router = express.Router();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let donationsCol, requestsCol, usersCol;

async function getCollections() {
  if (!donationsCol) {
    await client.connect();
    const db = client.db('food2charity');
    donationsCol = db.collection('donations');
    requestsCol  = db.collection('requests');
    usersCol     = client.db('foodbridge').collection('users');
  }
  return { donationsCol, requestsCol, usersCol };
}

function parseDateRange(req) {
  const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = req.query.to ? new Date(req.query.to) : new Date();
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

// ═══════════════════════════════════════════════════════════
// GET /api/analytics/donor/:id — donor-specific analytics
// ═══════════════════════════════════════════════════════════
router.get('/donor/:id', async (req, res) => {
  try {
    const { donationsCol } = await getCollections();
    const { from, to } = parseDateRange(req);
    const email = req.params.id; // we use email as ID

    const donations = await donationsCol
      .find({ donorEmail: email, createdAt: { $gte: from, $lte: to } })
      .sort({ createdAt: 1 })
      .toArray();

    // 1. Donations over time (daily aggregation for line chart)
    const dailyMap = {};
    donations.forEach(d => {
      const day = new Date(d.createdAt).toISOString().slice(0, 10);
      dailyMap[day] = (dailyMap[day] || 0) + 1;
    });
    const donationsOverTime = Object.entries(dailyMap).map(([date, count]) => ({ date, count }));

    // 2. Breakdown by category (pie chart)
    const catMap = {};
    donations.forEach(d => {
      const cat = d.category || 'Other';
      catMap[cat] = (catMap[cat] || 0) + 1;
    });
    const categoryBreakdown = Object.entries(catMap).map(([name, value]) => ({ name, value }));

    // 3. Monthly totals (bar chart)
    const monthMap = {};
    donations.forEach(d => {
      const month = new Date(d.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthMap[month] = (monthMap[month] || 0) + 1;
    });
    const monthlyTotals = Object.entries(monthMap).map(([month, count]) => ({ month, count }));

    // 4. Stat cards
    const totalKg = donations.reduce((sum, d) => {
      const qty = parseInt(d.quantity) || 0;
      if (d.unit === 'kg') return sum + qty;
      if (d.unit === 'servings') return sum + qty * 0.3;
      if (d.unit === 'boxes') return sum + qty * 2;
      if (d.unit === 'liters') return sum + qty;
      return sum + qty;
    }, 0);

    const mealsEnabled = donations
      .filter(d => d.status === 'completed')
      .reduce((sum, d) => sum + (parseInt(d.quantity) || 0), 0);

    const topCategory = categoryBreakdown.sort((a, b) => b.value - a.value)[0]?.name || 'N/A';

    res.json({
      donationsOverTime,
      categoryBreakdown,
      monthlyTotals,
      stats: {
        totalKgDonated: Math.round(totalKg),
        mealsEnabled,
        topCategory,
        totalDonations: donations.length,
        completedDonations: donations.filter(d => d.status === 'completed').length,
      }
    });
  } catch (err) {
    console.error('GET /api/analytics/donor error:', err);
    res.status(500).json({ message: 'Failed to fetch donor analytics.' });
  }
});

// ═══════════════════════════════════════════════════════════
// GET /api/analytics/platform — platform-wide analytics (admin)
// ═══════════════════════════════════════════════════════════
router.get('/platform', async (req, res) => {
  try {
    const { donationsCol, requestsCol, usersCol } = await getCollections();
    const { from, to } = parseDateRange(req);

    const [donations, requests, allUsers] = await Promise.all([
      donationsCol.find({ createdAt: { $gte: from, $lte: to } }).sort({ createdAt: 1 }).toArray(),
      requestsCol.find({ createdAt: { $gte: from, $lte: to } }).sort({ createdAt: 1 }).toArray(),
      usersCol.find({}, { projection: { password: 0 } }).toArray(),
    ]);

    // 1. Donations vs requests over time (area chart)
    const timeMap = {};
    donations.forEach(d => {
      const day = new Date(d.createdAt).toISOString().slice(0, 10);
      if (!timeMap[day]) timeMap[day] = { date: day, donations: 0, requests: 0 };
      timeMap[day].donations += 1;
    });
    requests.forEach(r => {
      const day = new Date(r.createdAt).toISOString().slice(0, 10);
      if (!timeMap[day]) timeMap[day] = { date: day, donations: 0, requests: 0 };
      timeMap[day].requests += 1;
    });
    const donationsVsRequests = Object.values(timeMap).sort((a, b) => a.date.localeCompare(b.date));

    // 2. Top cities (bar chart) — from donation locations
    const cityMap = {};
    donations.forEach(d => {
      const city = d.location || d.pickupLocation || 'Unknown';
      cityMap[city] = (cityMap[city] || 0) + 1;
    });
    const topCities = Object.entries(cityMap)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 3. Fulfillment rate (donut chart)
    const completed = donations.filter(d => d.status === 'completed').length;
    const pending = donations.filter(d => d.status === 'pending').length;
    const cancelled = donations.filter(d => d.status === 'cancelled').length;
    const accepted = donations.filter(d => d.status === 'accepted').length;
    const fulfillmentRate = [
      { name: 'Completed', value: completed, fill: '#10b981' },
      { name: 'Pending', value: pending, fill: '#f59e0b' },
      { name: 'Accepted', value: accepted, fill: '#3b82f6' },
      { name: 'Cancelled', value: cancelled, fill: '#ef4444' },
    ];

    // 4. Top 10 donors this month
    const donorMap = {};
    donations.forEach(d => {
      const key = d.donorEmail || 'Unknown';
      if (!donorMap[key]) donorMap[key] = { email: key, name: d.donorName || key, count: 0, kgTotal: 0 };
      donorMap[key].count += 1;
      const qty = parseInt(d.quantity) || 0;
      donorMap[key].kgTotal += d.unit === 'kg' ? qty : (d.unit === 'servings' ? qty * 0.3 : qty);
    });
    const topDonors = Object.values(donorMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((d, i) => ({ ...d, rank: i + 1, kgTotal: Math.round(d.kgTotal) }));

    // 5. Most requested food categories
    const reqCatMap = {};
    requests.forEach(r => {
      const cat = r.category || r.donationCategory || 'Other';
      reqCatMap[cat] = (reqCatMap[cat] || 0) + 1;
    });
    // supplement from donations that were requested
    donations.filter(d => d.status !== 'pending').forEach(d => {
      const cat = d.category || 'Other';
      reqCatMap[cat] = (reqCatMap[cat] || 0) + 1;
    });
    const mostRequestedCategories = Object.entries(reqCatMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      donationsVsRequests,
      topCities,
      fulfillmentRate,
      topDonors,
      mostRequestedCategories,
      overview: {
        totalDonations: donations.length,
        totalRequests: requests.length,
        totalUsers: allUsers.length,
        totalDonors: allUsers.filter(u => u.role === 'donor').length,
        totalReceivers: allUsers.filter(u => u.role === 'receiver').length,
      }
    });
  } catch (err) {
    console.error('GET /api/analytics/platform error:', err);
    res.status(500).json({ message: 'Failed to fetch platform analytics.' });
  }
});

// ═══════════════════════════════════════════════════════════
// GET /api/analytics/demand — demand vs supply insights
// ═══════════════════════════════════════════════════════════
router.get('/demand', async (req, res) => {
  try {
    const { donationsCol, requestsCol, usersCol } = await getCollections();
    const { from, to } = parseDateRange(req);

    const [donations, requests, receivers] = await Promise.all([
      donationsCol.find({ createdAt: { $gte: from, $lte: to } }).toArray(),
      requestsCol.find({ createdAt: { $gte: from, $lte: to } }).toArray(),
      usersCol.find({ role: 'receiver' }).toArray(),
    ]);

    // 1. Category demand vs supply
    const categories = ['Cooked Food', 'Raw Vegetables', 'Packaged Food', 'Beverages', 'Dairy', 'Grains', 'Fruits', 'Bakery', 'Other'];
    const categoryInsights = categories.map(cat => {
      const supply = donations.filter(d => (d.category || 'Other') === cat).length;
      const demand = requests.filter(r => (r.category || r.donationCategory || 'Other') === cat).length
        + donations.filter(d => (d.category || 'Other') === cat && d.status !== 'pending').length;
      const gap = demand - supply;
      let urgency = 'sufficient';
      if (gap > 5) urgency = 'critical';
      else if (gap > 2) urgency = 'moderate';
      return { category: cat, supply, demand, gap, urgency };
    });

    // 2. Area insights — receiver density vs donor activity
    const areaMap = {};
    // Count donations per area
    donations.forEach(d => {
      const area = d.location || d.pickupLocation || 'Unknown';
      if (!areaMap[area]) areaMap[area] = { area, donorActivity: 0, receiverDensity: 0 };
      areaMap[area].donorActivity += 1;
    });
    // Count receivers per area
    receivers.forEach(r => {
      const area = r.location || 'Unknown';
      if (!areaMap[area]) areaMap[area] = { area, donorActivity: 0, receiverDensity: 0 };
      areaMap[area].receiverDensity += 1;
    });

    const areaInsights = Object.values(areaMap).map(a => {
      let urgency = 'sufficient';
      if (a.receiverDensity > 0 && a.donorActivity === 0) urgency = 'critical';
      else if (a.receiverDensity > a.donorActivity * 2) urgency = 'moderate';
      return { ...a, urgency };
    }).sort((a, b) => {
      const urgencyOrder = { critical: 0, moderate: 1, sufficient: 2 };
      return (urgencyOrder[a.urgency] || 2) - (urgencyOrder[b.urgency] || 2);
    });

    res.json({
      categoryInsights,
      areaInsights,
      summary: {
        totalSupply: donations.length,
        totalDemand: requests.length,
        criticalCategories: categoryInsights.filter(c => c.urgency === 'critical').length,
        criticalAreas: areaInsights.filter(a => a.urgency === 'critical').length,
      }
    });
  } catch (err) {
    console.error('GET /api/analytics/demand error:', err);
    res.status(500).json({ message: 'Failed to fetch demand insights.' });
  }
});

module.exports = router;
