const axios = require('axios');

exports.analyzeCustomer = async (req, res) => {

  try {

    const customer = req.body;

    const response = await axios.post(
      'http://127.0.0.1:8000/predict',
      customer
    );

    return res.json(response.data);

  } catch (err) {

    console.error(err.message);

    return res.status(500).json({
      error: 'ML prediction failed'
    });
  }
};