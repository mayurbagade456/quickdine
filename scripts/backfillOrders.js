require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../backend/models/User');
const Order = require('../backend/models/Order');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const orders = await Order.find({ user: { $exists: false } });
    console.log('Orders without user:', orders.length);

    let updated = 0;
    for (const o of orders) {
      const email = o.customerDetails && o.customerDetails.email;
      if (!email) continue;
      const user = await User.findOne({ email });
      if (user) {
        o.user = user._id;
        await o.save();
        updated++;
        console.log('Updated order', o._id, '-> user', user._id);
      }
    }

    console.log('Done. Updated', updated, 'orders');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
