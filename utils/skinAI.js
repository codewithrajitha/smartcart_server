const tf = require('@tensorflow/tfjs');
// 1. Create Mock Training Data (Skin profiles mapped to Product Tags)
// Inputs: [IsOily (0/1), IsDry (0/1), AcneScore (0-1), DarkCircleScore (0-1)]
const trainingInputs = tf.tensor2d([
  [1, 0, 0.8, 0.1], // Oily skin, high acne -> Needs Acne Treatment
  [1, 0, 0.2, 0.1], // Oily skin, low acne  -> Needs Oil Control Cleanser
  [0, 1, 0.1, 0.9], // Dry skin, high circles -> Needs Rich Eye Cream
  [0, 0, 0.1, 0.1], // Normal skin, no issues -> Needs General Moisturizer
]);

// Outputs: [AcneTreatment, OilControl, EyeCream, GeneralMoisturizer] (One-hot encoded matches)
const trainingOutputs = tf.tensor2d([
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
]);

// 2. Compile a Multilayer Perceptron Neural Network
const model = tf.sequential();
model.add(tf.layers.dense({ inputShape: [4], units: 8, activation: 'relu' })); // Hidden Layer
model.add(tf.layers.dense({ units: 4, activation: 'softmax' }));               // Output Layer

model.compile({
  optimizer: 'adam',
  loss: 'categoricalCrossentropy',
  metrics: ['accuracy']
});

// 3. Train the local model instantly on startup
async function trainModel() {
  console.log('🔄 Training local Skin Recommendation AI...');
  await model.fit(trainingInputs, trainingOutputs, { epochs: 100, verbose: 0 });
  console.log('✅ Local AI training completed successfully!');
}
trainModel();

// 4. Export the Prediction Engine
async function predictRoutine(skinType, acneScore, darkCircleScore) {
  // Format raw metrics to match tensor structure
  const isOily = skinType === 'Oily' ? 1 : 0;
  const isDry = skinType === 'Dry' ? 1 : 0;
  const normalizedAcne = acneScore / 100;
  const normalizedCircles = darkCircleScore / 100;

  const inputTensor = tf.tensor2d([[isOily, isDry, normalizedAcne, normalizedCircles]]);
  const prediction = model.predict(inputTensor);
  const data = await prediction.data(); // Get array of raw probability values

  // Find the label index with the highest probability match
  const maxIndex = data.indexOf(Math.max(...data));
  const categories = ['Acne', 'Oil Control', 'Dark Circles', 'General'];
  
  return categories[maxIndex];
}

module.exports = { predictRoutine };