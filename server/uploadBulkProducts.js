const fs = require('fs');
const path = require('path');

const upload = async () => {
  try {
    const port = process.env.PORT || 5000;
    const baseUrl = `http://127.0.0.1:${port}`;
    console.log(`Initializing automated bulk catalog importer via API at ${baseUrl}...`);

    // 1. Read the bulk products JSON file
    const fileName = process.argv[2] || 'diverse_bulk_products.json';
    const filePath = path.join(__dirname, '..', fileName);
    if (!fs.existsSync(filePath)) {
      console.error(`CRITICAL: Bulk data file not found at: ${filePath}`);
      process.exit(1);
    }
    const productsData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    console.log(`Successfully loaded ${productsData.length} premium products from ${fileName}.`);

    // 2. Perform Administrative Login to get JWT Token
    console.log('Requesting secure administrator authentication token...');
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@shopnow.com',
        password: 'adminpassword123'
      })
    });

    if (!loginRes.ok) {
      const errorText = await loginRes.text();
      throw new Error(`Auth Failed (${loginRes.status}): ${errorText}`);
    }

    const authData = await loginRes.json();
    const token = authData.token;
    console.log('Administrator authentication verified. Token successfully acquired.');

    // 3. Post the bulk array to /api/products
    console.log('Uploading 55 products in bulk to the database...');
    const uploadRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(productsData)
    });

    if (!uploadRes.ok) {
      const errorText = await uploadRes.text();
      throw new Error(`Bulk upload failed (${uploadRes.status}): ${errorText}`);
    }

    const result = await uploadRes.json();
    console.log('\n======================================================');
    console.log(`🎉 SUCCESS: ${result.message || 'Bulk upload complete.'}`);
    console.log(`🛒 Total Products Imported: ${result.data?.length || 0}`);
    console.log('======================================================\n');

  } catch (error) {
    console.error('\n❌ BULK UPLOAD FAILED:');
    console.error(error.message);
    console.error('\nNOTE: Please make sure the backend server is running on localhost port 5000 first (run "npm run dev" or "node server.js" in the server directory).\n');
    process.exit(1);
  }
};

upload();
