const express = require('express');
const app = express();

// Middleware untuk parsing JSON
app.use(express.json());

// Endpoint root untuk pengecekan
app.get('/', (req, res) => {
  res.send('DompetX Webhook Receiver is running. Gunakan POST /webhook untuk menerima event.');
});

// Endpoint webhook utama
app.post('/webhook', (req, res) => {
  const receivedTime = new Date().toISOString();
  console.log(`[${receivedTime}] Webhook diterima:`);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  console.log('Body:', JSON.stringify(req.body, null, 2));

  // Validasi minimal: pastikan body tidak kosong
  if (!req.body || Object.keys(req.body).length === 0) {
    console.warn('Body kosong, mengembalikan 400');
    return res.status(400).send('Empty body');
  }

  const { eventType, data, paymentId } = req.body;

  // Validasi field wajib (berdasarkan contoh payload)
  if (!eventType) {
    console.warn('Missing eventType, mengembalikan 400');
    return res.status(400).send('Missing eventType');
  }

  // Log status pembayaran jika tersedia
  if (data && data.status) {
    console.log(`Status pembayaran: ${data.status}, reference: ${data.reference || '-'}, amount: ${data.amount || '-'} ${data.currency || ''}`);
  }

  // ===== DI SINI ANDA DAPAT MENAMBAHKAN LOGIKA BISNIS =====
  // Misalnya: simpan ke database, update status order, kirim notifikasi, dll.
  // Contoh:
  // if (data && data.reference) {
  //   await updateOrderStatus(data.reference, data.status);
  // }
  // =========================================================

  // Respons 200 OK sesuai kebijakan retry DompetX
  res.status(200).json({
    received: true,
    message: 'Webhook processed successfully'
  });
});

// Penanganan 404 untuk endpoint lain
app.use((req, res) => {
  res.status(404).send('Endpoint not found');
});

// Export untuk Vercel (serverless function)
module.exports = app;

// Untuk menjalankan secara lokal (tidak digunakan di Vercel)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server lokal berjalan di port ${PORT}`);
  });
}
