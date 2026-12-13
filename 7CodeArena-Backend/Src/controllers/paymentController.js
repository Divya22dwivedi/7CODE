const Razorpay = require("razorpay");
const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (req, res) => {
  const options = {
    amount: req.body.amount * 100, // Amount in paise
    currency: "USD",
    receipt: `receipt_${Date.now()}`,
  };
  try {
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planType, amount } = req.body;
  const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
  hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
  const generated_signature = hmac.digest("hex");

  if (generated_signature === razorpay_signature) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + (planType === "yearly" ? 365 : 30));

    const user = await User.findByIdAndUpdate(req.user.id, {
      isPremium: true,
      subscriptionType: planType,
      premiumUntil: expiryDate,
      $push: { invoices: { orderId: razorpay_order_id, amount, date: new Date() } }
    }, { new: true });

    await sendEmail({
      email: user.email,
      subject: "Welcome to Premium!",
      message: `Hi ${user.username}, your premium access is active until ${expiryDate.toLocaleDateString()}.`
    });

    res.json({ status: "success" });
  } else {
    res.status(400).json({ status: "failure" });
  }
};