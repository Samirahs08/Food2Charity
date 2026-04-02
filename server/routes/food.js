const router = require("express").Router();
const Food = require("../models/food");

// ADD FOOD
router.post("/add", async (req, res) => {
  const food = new Food(req.body);
  await food.save();
  res.json(food);
});

// GET FOOD
router.get("/", async (req, res) => {
  const foods = await Food.find().populate("donor");
  res.json(foods);
});

// CLAIM FOOD
router.put("/claim/:id", async (req, res) => {
  const food = await Food.findByIdAndUpdate(req.params.id, {
    status: "claimed"
  });
  res.json(food);
});

module.exports = router;