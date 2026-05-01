(async () => {
  try {
    const res = await fetch('http://localhost:5000/auth/getalluser');
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Headers:', Object.fromEntries(res.headers.entries()));
    console.log('Body:');
    console.log(text.substring(0, 400));
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
