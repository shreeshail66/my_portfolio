
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  const { name, email, message, botcheck } = req.body || {};

  if (botcheck) {
    return res.status(200).json({ success: true });
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({
      success: false,
      message: 'Please complete all required fields.'
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.'
    });
  }

  if (cleanName.length > 120 || cleanMessage.length > 1000) {
    return res.status(400).json({
      success: false,
      message: 'Please check the length of your message.'
    });
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;

  if (!accessKey) {
    return res.status(503).json({
      success: false,
      message: 'Contact service is not configured.'
    });
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: 'New Portfolio Contact',
        from_name: cleanName,
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage
      })
    });

    const responseText = await response.text();

let result;

try {
  result = JSON.parse(responseText);
} catch {
  result = { message: responseText };
}

if (!response.ok || !result.success) {
  console.error('Web3Forms error:', response.status, result.message);

  return res.status(502).json({
    success: false,
    message: result.message || `Web3Forms returned HTTP ${response.status}.`
  });
}
    return res.status(200).json({
      success: true,
      message: 'Message sent successfully.'
    });
  } catch {
    return res.status(502).json({
      success: false,
      message: 'Network error. Please try again.'
    });
  }
}
