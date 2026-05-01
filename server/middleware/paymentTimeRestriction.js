/**
 * Payment Time Restriction Middleware
 * Allows payments only between 10:00 AM - 11:00 AM IST
 */
export const checkPaymentTimeWindow = (req, res, next) => {
  try {
    // Get current time in IST (UTC+5:30)
    const now = new Date();
    const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const hours = istTime.getHours();
    const minutes = istTime.getMinutes();

    // Payment window: 10:00 AM - 11:00 AM (hours 10 only)
    const isPaymentWindow = hours === 10;

    if (!isPaymentWindow) {
      const nextPaymentWindow = hours < 10 
        ? `Today at 10:00 AM IST` 
        : `Tomorrow at 10:00 AM IST`;
      
      return res.status(403).json({
        message: "Payments are only allowed between 10:00 AM - 11:00 AM IST",
        current_time_ist: istTime.toLocaleTimeString('en-IN'),
        next_payment_window: nextPaymentWindow,
        payment_window_start: "10:00 AM IST",
        payment_window_end: "11:00 AM IST",
        error: "PAYMENT_OUTSIDE_WINDOW"
      });
    }

    // Store payment window info in request for logging
    req.paymentTime = {
      ist_time: istTime.toLocaleTimeString('en-IN'),
      is_payment_window: true
    };

    next();
  } catch (error) {
    console.error("Payment time restriction error:", error);
    res.status(500).json({ message: "Error checking payment window" });
  }
};

export default checkPaymentTimeWindow;
