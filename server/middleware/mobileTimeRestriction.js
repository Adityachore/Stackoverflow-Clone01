import UAParser from 'ua-parser-js';

/**
 * Mobile Time Restriction Middleware
 * - Mobile device access: 10:00 AM - 1:00 PM IST only
 * - Desktop/Laptop: No time restriction
 */
export const mobileTimeRestriction = (req, res, next) => {
  try {
    const userAgent = req.headers['user-agent'] || '';
    const parser = new UAParser(userAgent);
    const device = parser.getDevice();
    const deviceType = device.type || 'desktop';

    // Check if mobile device
    const isMobileDevice = deviceType === 'mobile' || deviceType === 'tablet';

    if (!isMobileDevice) {
      // Desktop/Laptop - no restriction
      return next();
    }

    // Mobile device - check time window (10:00 AM - 1:00 PM IST)
    const now = new Date();
    const istTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const hours = istTime.getHours();

    // Access window: 10 AM to 1 PM (hours 10, 11, 12)
    const isMobileAccessWindow = hours >= 10 && hours < 13;

    if (!isMobileAccessWindow) {
      let nextAccessWindow;
      if (hours < 10) {
        nextAccessWindow = 'Today at 10:00 AM IST';
      } else if (hours >= 13) {
        nextAccessWindow = 'Tomorrow at 10:00 AM IST';
      }

      return res.status(403).json({
        message: "Mobile device access is restricted. Access allowed only between 10:00 AM - 1:00 PM IST",
        current_time_ist: istTime.toLocaleTimeString('en-IN'),
        device_type: deviceType,
        next_access_window: nextAccessWindow,
        access_window_start: "10:00 AM IST",
        access_window_end: "1:00 PM IST",
        error: "MOBILE_ACCESS_OUTSIDE_WINDOW"
      });
    }

    // Store mobile access info in request
    req.mobileAccessInfo = {
      ist_time: istTime.toLocaleTimeString('en-IN'),
      is_access_window: true,
      device_type: deviceType
    };

    next();
  } catch (error) {
    console.error("Mobile time restriction error:", error);
    next(); // Continue without restriction if parser fails
  }
};

export default mobileTimeRestriction;
