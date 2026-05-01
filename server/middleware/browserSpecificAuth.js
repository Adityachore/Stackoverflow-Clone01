import UAParser from 'ua-parser-js';

/**
 * Browser-specific Authentication Middleware
 * - Chrome: Requires OTP verification via email
 * - Microsoft browsers (Edge, IE): No additional authentication
 * - Other browsers: Default behavior
 */
export const browserSpecificAuth = (req, res, next) => {
  try {
    const userAgent = req.headers['user-agent'] || '';
    const parser = new UAParser(userAgent);
    const browser = parser.getBrowser();
    const browserName = browser.name || 'Unknown';
    const os = parser.getOS();
    const device = parser.getDevice();

    // Store browser info in request for later use
    req.browserInfo = {
      name: browserName,
      version: browser.version,
      os_name: os.name,
      os_version: os.version,
      device_type: device.type || 'desktop',
      user_agent: userAgent
    };

    // Check if Chrome - requires OTP
    if (browserName.toLowerCase().includes('chrome')) {
      req.requiresOTP = true;
      req.otpMethod = 'email';
    }
    // Microsoft browsers (Edge, IE) - no additional auth
    else if (browserName.toLowerCase().includes('edge') || 
             browserName.toLowerCase().includes('explorer') ||
             browserName.toLowerCase().includes('msie')) {
      req.requiresOTP = false;
      req.browserType = 'microsoft';
    }
    // Default: no additional auth
    else {
      req.requiresOTP = false;
    }

    next();
  } catch (error) {
    console.error("Browser detection error:", error);
    next(); // Continue without browser detection if parser fails
  }
};

export default browserSpecificAuth;
