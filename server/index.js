const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Create HTTP server and Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }
});

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());

// Make io accessible to routes
app.set('io', io);

// ── Socket.io Connection ─────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('join:role', (role) => {
    socket.join(role); // join room: 'donor', 'receiver', 'admin'
    console.log(`  → ${socket.id} joined room: ${role}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// ── Mount API Route Handlers ─────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/donations', require('./routes/donations'));
app.use('/api/requests',  require('./routes/requests'));
app.use('/api/match',     require('./routes/match'));
app.use('/api/admin',     require('./routes/admin'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/chat',      require('./routes/chat'));

// ── Legacy Food/Request Routes (MongoDB direct) ──────────────────────────────
const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

async function run() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB!");

    const db = client.db('food2charity');
    const foodCollection    = db.collection('foods');
    const requestCollection = db.collection('requests_legacy');

    app.post('/foods', async (req, res) => {
      try {
        const foodData = { ...req.body, status: 'available', createdAt: new Date() };
        const result = await foodCollection.insertOne(foodData);
        res.status(201).send(result);
      } catch (error) {
        res.status(500).send({ message: 'Error adding food: ' + error.message });
      }
    });

    app.get('/foods', async (req, res) => {
      try {
        const search = req.query.search || '';
        const sort = req.query.sort || '';
        let query = { status: 'available' };
        if (search) query.foodName = { $regex: search, $options: 'i' };
        let options = {};
        if (sort === 'asc')  options = { sort: { expiredDateTime: 1 } };
        if (sort === 'desc') options = { sort: { expiredDateTime: -1 } };
        const foods = await foodCollection.find(query, options).toArray();
        res.send(foods);
      } catch { res.status(500).send({ message: 'Error fetching foods' }); }
    });

    app.get('/foods/:id', async (req, res) => {
      try {
        const food = await foodCollection.findOne({ _id: new ObjectId(req.params.id) });
        res.send(food);
      } catch { res.status(500).send({ message: 'Error fetching food' }); }
    });

    app.get('/foods/donor/:email', async (req, res) => {
      try {
        const foods = await foodCollection.find({ 'donator.email': req.params.email }).toArray();
        res.send(foods);
      } catch { res.status(500).send({ message: 'Error' }); }
    });

    app.patch('/foods/:id', async (req, res) => {
      try {
        const result = await foodCollection.updateOne(
          { _id: new ObjectId(req.params.id) }, { $set: req.body }
        );
        res.send(result);
      } catch { res.status(500).send({ message: 'Error updating food' }); }
    });

    app.delete('/foods/:id', async (req, res) => {
      try {
        const result = await foodCollection.deleteOne({ _id: new ObjectId(req.params.id) });
        res.send(result);
      } catch { res.status(500).send({ message: 'Error deleting food' }); }
    });

    app.post('/requests', async (req, res) => {
      try {
        const result = await requestCollection.insertOne(req.body);
        await foodCollection.updateOne(
          { _id: new ObjectId(req.body.foodId) }, { $set: { status: 'requested' } }
        );
        res.status(201).send(result);
      } catch { res.status(500).send({ message: 'Error making request' }); }
    });

    app.get('/requests/:email', async (req, res) => {
      try {
        const reqs = await requestCollection.aggregate([
          { $match: { requesterEmail: req.params.email } },
          { $addFields: { foodIdObj: { $toObjectId: '$foodId' } } },
          { $lookup: { from: 'foods', localField: 'foodIdObj', foreignField: '_id', as: 'foodDetails' } },
          { $unwind: '$foodDetails' }
        ]).toArray();
        res.send(reqs);
      } catch (e) { res.status(500).send({ message: 'Error fetching requests', error: e.message }); }
    });

    app.delete('/requests/:id', async (req, res) => {
      try {
        const request = await requestCollection.findOne({ _id: new ObjectId(req.params.id) });
        if (!request) return res.status(404).send({ message: 'Not found' });
        const result = await requestCollection.deleteOne({ _id: new ObjectId(req.params.id) });
        if (result.deletedCount === 1) {
          await foodCollection.updateOne(
            { _id: new ObjectId(request.foodId) }, { $set: { status: 'available' } }
          );
        }
        res.send(result);
      } catch { res.status(500).send({ message: 'Error deleting request' }); }
    });

  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
  }
}

run();

app.get('/', (req, res) => res.send('Food2Charity Server is running! 🌿'));

// Use server.listen instead of app.listen for Socket.io
server.listen(port, () => console.log(`🚀 Server running on port: ${port}`));
