const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Stripe = require("stripe");
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Create Stripe Checkout Session
app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const { productName, size, color, quantity, price } = req.body;

    // Add $2 for 2XL
    let finalPrice = price;
    if (size === "2XL") finalPrice += 2;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: productName,
              description: `Size: ${size}, Color: ${color}`, // <-- shows in Stripe Checkout
              metadata: { size, color }, // for your backend reference
            },
            unit_amount: finalPrice * 100, // price in cents
          },
          quantity,
        },
      ],
      mode: "payment",
      shipping_address_collection: {
        allowed_countries: ["US"],
      },
      success_url: "https://imperfecthappinessbook.com/shop",
      cancel_url: "https://imperfecthappinessbook.com/shop",
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe session creation failed:", err);
    res.status(500).json({ error: "Stripe session creation failed" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
