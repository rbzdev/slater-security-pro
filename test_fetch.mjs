import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function run() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    console.log("Fetching from:", API_URL);
    // Since we don't have a token, we might get 401. Let's see if we get a response schema anyway.
    // Wait, the API requires a token.
    const res = await axios.get(`${API_URL}/zones/`);
    console.log(res.data);
  } catch (e) {
    if (e.response) {
      console.log("Status:", e.response.status);
      console.log("Data:", e.response.data);
    } else {
      console.log(e.message);
    }
  }
}
run();
