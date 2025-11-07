// Import the necessary modules here
import nodemailer from "nodemailer";

//sending email is asynchronous operations
// so we use async/await function

export const sendOrderEmail = async (user, orderDetails) => {
  // Write your code here
  console.log("Inside sendOrderEmail", user);
  console.log("Inside sendOrderEmail", orderDetails);
  console.log(typeof orderDetails);

  // Create dynamic HTML for all ordered items
  const orderItemsHTML = orderDetails.orderedItems
    .map(
      (item) => `
    <div class="order-item">
      <img src="${item.image || "https://i.imgur.com/fhI4L6X.png"}" alt="${
        item.name
      }" />
      <div class="order-info">
        <p>${item.name}</p>
        <p>Qty: ${item.quantity}</p>
      </div>
      <div class="price">₹${item.price}</div>
    </div>
  `
    )
    .join(""); // join() combines the array into a single HTML string

  //create an email transporter, it takes email and
  //send it to the email server what we are using
  // like to gmail,yahoo,hotmail etc servers

  /*We have http protocol to interact with the server, but
nodemailer uses SMTP protocol to send email. */
  const transporter = nodemailer.createTransport({
    service: process.env.SMPT_SERVICE,
    auth: {
      user: process.env.STORFLEET_SMPT_MAIL,
      pass: process.env.STORFLEET_SMPT_MAIL_PASSWORD,
    },
  });

  ////Configure email content
  const mailOptions = {
    from: process.env.STORFLEET_MAIL,
    to: user.email,
    subject:
      "Thanks for Placing order on StoreFleet an Instant Product Delivery Service",
    html: `
   <!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Order Confirmation</title>
    <style>
      body {
        font-family: "Arial", sans-serif;
        background-color: #f7f9fc;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 20px auto;
        background-color: #ffffff;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      }
      .header {
        background-color: #ffffff;
        padding: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .logo {
        font-size: 24px;
        font-weight: bold;
        color: #2b5cff;
      }
      .nav a {
        color: #111;
        text-decoration: none;
        font-size: 14px;
        margin-left: 15px;
      }
      .hero {
        background-color: #f0f5ff;
        text-align: center;
        padding: 40px 20px;
      }
      .hero img {
        width: 60px;
        margin-bottom: 15px;
      }
      .hero h2 {
        margin: 0;
        font-size: 22px;
        color: #111;
      }
      .hero p {
        color: #555;
        font-size: 14px;
        margin: 10px 0 25px 0;
      }
      .btn {
        background-color: #2b5cff;
        color: #fff;
        padding: 12px 24px;
        border-radius: 6px;
        text-decoration: none;
        font-weight: bold;
        display: inline-block;
      }
      .status {
        display: flex;
        justify-content: space-around;
        text-align: center;
        padding: 25px 0;
      }
      .status div {
        color: #2b5cff;
        font-size: 14px;
      }
      .order-section {
        padding: 20px;
      }
      .order-section h3 {
        font-size: 18px;
        color: #111;
      }
      .order-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 15px 0;
        border-bottom: 1px solid #eee;
        padding-bottom: 10px;
      }
      .order-item img {
        width: 60px;
        height: 60px;
        object-fit: cover;
        border-radius: 5px;
      }
      .order-info {
        flex: 1;
        margin-left: 10px;
      }
      .order-info p {
        margin: 0;
        color: #333;
        font-size: 14px;
      }
      .price {
        font-weight: bold;
        color: #111;
      }
      .summary {
        margin-top: 15px;
        font-size: 14px;
      }
      .summary div {
        display: flex;
        justify-content: space-between;
        margin: 5px 0;
      }
      .total {
        font-weight: bold;
        font-size: 16px;
      }
      .addresses {
        display: flex;
        justify-content: space-between;
        margin-top: 25px;
        font-size: 14px;
        color: #333;
      }
      .footer {
        background-color: #2b5cff;
        color: #fff;
        padding: 25px;
        text-align: center;
      }
      .footer a {
        color: #fff;
        text-decoration: underline;
        font-size: 13px;
      }
      .footer p {
        font-size: 12px;
        margin: 8px 0 0;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Header -->
      <div class="header">
        <div class="logo">StoreFleet IPDS</div>
        <div class="nav">
          <a href="#">Track Package</a>
          <a href="#">Contact Us</a>
        </div>
      </div>

      <!-- Hero Section -->
      <div class="hero">
        <img src="https://cdn-icons-png.flaticon.com/512/4201/4201973.png" alt="Heart" />
        <h2>Thanks for the Order</h2>
        <p>
          Great news! Your order is all set to hit the road. We’re packing it up
          with care and it’ll be on its way to you soon.
        </p>
        <a href="#" class="btn">Setup Notifications</a>
      </div>

      <!-- Status -->
      <div class="status">
        <div>✅ Confirmed</div>
        <div>✈️ Shipping</div>
        <div>🎁 Delivered</div>
      </div>

      <!-- Order Section -->
      <div class="order-section">
        <h3>Your items in this order</h3>
        <p>Order number: <strong>${orderDetails._id}</strong></p>

          ${orderItemsHTML}

       
      

        // <div class="order-item">
        //   <img src="https://i.imgur.com/fMVsYjJ.png" alt="Jacket Beige" />
        //   <div class="order-info">
        //     <p>Jacket Archive Beige</p>
        //     <p>Size: L | Qty: 1</p>
        //   </div>
        //   <div class="price">$49</div>
        // </div>

        <!-- Summary -->
        <div class="summary">
          <div><span>Subtotal</span><span>${
            orderDetails.itemsPrice + orderDetails.taxPrice
          }</span></div>
          <div><span>Standard Delivery</span><span>${
            orderDetails.shippingPrice
          }</span></div>
          <div class="total"><span>Total</span><span>${
            orderDetails.totalPrice
          }</span></div>
        </div>

        <!-- Addresses -->
        <div class="addresses">
          <div>
            <strong>Shipping Address</strong>
            <p>

            Address: ${orderDetails.shippingInfo.address}<br/>,
            city: ${orderDetails.shippingInfo.city}<br/>,
            state: ${orderDetails.shippingInfo.state}<br/>,
            country: ${orderDetails.shippingInfo.country}<br/>,
            Pincode: ${orderDetails.shippingInfo.pincode}<br/>,
            Phone: ${orderDetails.shippingInfo.phoneNumber}<br/>.

            //   Gregory Swanson<br />
            //   26 Caesar Canyon Suite 723,<br />
            //   West Newell, 62418
            </p>
          </div>
          <div>
            <strong>Billing Address</strong>
            <p>
            Address: ${orderDetails.shippingInfo.address}<br/>,
            city: ${orderDetails.shippingInfo.city}<br/>,
            state: ${orderDetails.shippingInfo.state}<br/>,
            country: ${orderDetails.shippingInfo.country}<br/>,
            Pincode: ${orderDetails.shippingInfo.pincode}<br/>,
            Phone: ${orderDetails.shippingInfo.phoneNumber}<br/>.
            </p>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <p>Problems with your order?</p>
        <p>Email: <a href="cnprojecttest@gmail.com">hi@storefleet.com</a></p>
        <p>Call: +91 6363282088</p>
        <p>
          9101 hebbal road| Dasarahalli Main Entrance | Karanataka | INDIA
        </p>
        <p>
          <a href="#">Unsubscribe</a> or
          <a href="#">Change email preferences</a>
        </p>
      </div>
    </div>
  </body>
</html> `,
  };

  ///final step to send email
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
  } catch (err) {
    console.log(err);
  }
};
