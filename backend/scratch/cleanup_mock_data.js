import mysql from 'mysql2/promise';

async function performCleanup() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '1234567',
      database: 'mypetcare_db'
    });

    console.log('Starting targeted mock data cleanup...');

    const petIds = [10, 12, 13, 4, 5, 6, 7];
    const orderIds = [42, 46, 48];

    // Stage 1: Dependency removal
    console.log('- Removing exchange requests...');
    const [delExchanges] = await conn.query('DELETE FROM exchange_requests WHERE pet_id IN (?) OR order_id IN (?)', [petIds, orderIds]);
    console.log(`  Deleted ${delExchanges.affectedRows} exchange records.`);

    console.log('- Removing order items...');
    const [delItems] = await conn.query('DELETE FROM order_items WHERE (item_type = "pet" AND item_id IN (?)) OR order_id IN (?)', [petIds, orderIds]);
    console.log(`  Deleted ${delItems.affectedRows} order item records.`);

    console.log('- Removing notifications...');
    const [delNotes] = await conn.query('DELETE FROM notifications WHERE (notification_type = "order" AND related_id IN (?))', [orderIds]);
    console.log(`  Deleted ${delNotes.affectedRows} notification records.`);

    // Stage 2: Transaction removal
    console.log('- Removing mock orders...');
    const [delOrders] = await conn.query('DELETE FROM orders WHERE order_id IN (?)', [orderIds]);
    console.log(`  Deleted ${delOrders.affectedRows} order records.`);

    // Stage 3: Inventory & Temp Data
    console.log('- Removing cart & pre-booking entries...');
    await conn.query('DELETE FROM carts WHERE item_type = "pet" AND item_id IN (?)', [petIds]);
    await conn.query('DELETE FROM pre_bookings WHERE item_type = "pet" AND item_id IN (?)', [petIds]);

    console.log('- Removing mock pets...');
    const [delPets] = await conn.query('DELETE FROM pets WHERE pet_id IN (?)', [petIds]);
    console.log(`  Deleted ${delPets.affectedRows} pet records.`);

    console.log('\nCleanup completed successfully!');

  } catch (err) {
    console.error('CRITICAL ERROR DURING CLEANUP:', err.message);
  } finally {
    if (conn) await conn.end();
  }
}

performCleanup();
