const express = require('express');
const router = express.Router();
const Product = require('../models/ProductModel'); // Assuming you have a Product model defined
const { predictRoutine } = require('../utils/skinAI'); // Local AI script

router.post('/recommend_local_ai', async (req, res) => {
  try {
    const { skinType, acneScore, darkCircleScore } = req.body;

    // 1. Ask your local TensorFlow model to process the numbers and predict the ideal concern match
    const aiPredictedConcern = await predictRoutine(skinType, acneScore, darkCircleScore);

    console.log(`AI recommendation verdict: User needs products tagged for [${aiPredictedConcern}]`);

    // 2. Query MongoDB based on what the native AI model concluded
    let searchConcern = 'General';
    if (aiPredictedConcern === 'Acne') searchConcern = 'Acne';
    if (aiPredictedConcern === 'Dark Circles') searchConcern = 'Dark Circles';

    const recommendedProducts = await Product.find({
      $or: [
        { skinConcern: searchConcern },
        { skinType: { $in: [skinType, 'All'] } }
      ]
    }).limit(3);

    res.json({
      success: true,
      aiVerdict: aiPredictedConcern,
      products: recommendedProducts
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Local AI pipeline failed." });
  }
});

module.exports = router;