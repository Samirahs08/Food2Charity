const express = require('express');
const router = express.Router();

/* ── FAQ Knowledge Base (server-side) ── */
const FAQ_DATA = [
  {
    keywords: ['pickup', 'pick up', 'collect', 'where', 'location', 'address', 'place'],
    question: 'Where do I pick up the food?',
    answer: 'The pickup location is set by the donor when they list the food. After your request is accepted, you\'ll see the full pickup address and any special instructions on your My Requests page.',
    category: 'pickup',
  },
  {
    keywords: ['time', 'when', 'schedule', 'hours', 'timing', 'pickup time'],
    question: 'What time can I pick up?',
    answer: 'Each donation listing includes a pickup window set by the donor. You\'ll find the exact date & time on the food details page. After your request is accepted, you can view it under My Requests.',
    category: 'pickup',
  },
  {
    keywords: ['contact', 'reach', 'call', 'phone', 'message', 'talk', 'donor'],
    question: 'How do I contact the donor?',
    answer: 'For safety, direct contact details aren\'t shared initially. Once your food request is accepted, you\'ll see the donor\'s contact info on My Requests page.',
    category: 'communication',
  },
  {
    keywords: ['available', 'food', 'browse', 'what', 'find', 'list', 'see'],
    question: 'What food is available right now?',
    answer: 'You can browse all currently available food donations on our Available Foods page. Use search and filters to find exactly what you need.',
    category: 'food',
  },
  {
    keywords: ['how', 'works', 'process', 'steps', 'flow', 'start', 'use'],
    question: 'How does Food2Charity work?',
    answer: 'Donors list surplus food with photos, quantity, and pickup details. Our smart matching engine connects them with nearby receivers. Receivers can browse and request food, then pick it up.',
    category: 'general',
  },
  {
    keywords: ['register', 'sign up', 'join', 'create', 'account', 'signup'],
    question: 'How do I sign up?',
    answer: 'Click the Get Started button in the top navigation. Choose your role — Donor or Receiver — fill in your details, and you\'re all set!',
    category: 'account',
  },
  {
    keywords: ['donate', 'give', 'share', 'surplus', 'extra', 'leftover'],
    question: 'How do I donate food?',
    answer: 'After logging in as a Donor, go to your Dashboard → Add Donation. Fill in the food name, category, quantity, expiry time, pickup location, and upload a photo.',
    category: 'donation',
  },
  {
    keywords: ['request', 'claim', 'get', 'need', 'want', 'receive'],
    question: 'How do I request food?',
    answer: 'Browse the Available Foods page, find food near you, and click Request This Food. Add a note if needed, and the donor will be notified.',
    category: 'request',
  },
  {
    keywords: ['safe', 'safety', 'trust', 'verified', 'secure', 'quality'],
    question: 'Is the food safe?',
    answer: 'Yes! All donations include expiry dates and freshness info. Donors are verified through our registration process, and receivers can rate donors after pickup.',
    category: 'safety',
  },
  {
    keywords: ['match', 'matching', 'algorithm', 'smart', 'auto'],
    question: 'How does matching work?',
    answer: 'Our smart matching engine considers proximity, urgency, and history. When a donation is posted, qualified receivers are notified instantly.',
    category: 'matching',
  },
  {
    keywords: ['free', 'cost', 'price', 'pay', 'charge', 'money'],
    question: 'Is Food2Charity free?',
    answer: 'Absolutely! Food2Charity is completely free for both donors and receivers. No fees, no hidden charges.',
    category: 'general',
  },
];

// GET /api/chat/faq — return all FAQ items
router.get('/faq', (req, res) => {
  const faqs = FAQ_DATA.map(f => ({
    question: f.question,
    answer: f.answer,
    category: f.category,
  }));
  res.json(faqs);
});

// POST /api/chat/ask — keyword-match a question
router.post('/ask', (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ message: 'Question is required.' });

  const lower = question.toLowerCase().trim();

  let bestScore = 0;
  let bestMatch = null;

  for (const faq of FAQ_DATA) {
    let score = 0;
    for (const kw of faq.keywords) {
      if (lower.includes(kw)) {
        score += kw.split(' ').length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && bestScore > 0) {
    return res.json({
      matched: true,
      question: bestMatch.question,
      answer: bestMatch.answer,
      category: bestMatch.category,
      confidence: Math.min(bestScore / 3, 1),
    });
  }

  res.json({
    matched: false,
    answer: 'I\'m not sure about that. Try asking about pickups, available food, how to donate, or how matching works.',
  });
});

module.exports = router;
