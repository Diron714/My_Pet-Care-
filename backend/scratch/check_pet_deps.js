import mysql from 'mysql2/promise';

async function check() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '1234567',
      database: 'mypetcare_db'
    });

    const targetIds = [10, 12, 13, 4, 5, 6, 7];
    
    const [exchanges] = await conn.query('SELECT exchange_id, pet_id, order_id FROM exchange_requests WHERE pet_id IN (?)', [targetIds]);
    console.log('EXCHANGES:', JSON.stringify(exchanges, null, 2));

    const [items] = await conn.query('SELECT order_item_id, item_id, order_id FROM order_items WHERE item_type = "pet" AND item_id IN (?)', [targetIds]);
    console.log('ORDER_ITEMS:', JSON.stringify(items, null, 2));

    const [carts] = await conn.query('SELECT cart_id, item_id FROM carts WHERE item_type = "pet" AND item_id IN (?)', [targetIds]);
    console.log('CARTS:', JSON.stringify(carts, null, 2));

    const [prebookings] = await conn.query('SELECT pre_booking_id, item_id FROM pre_bookings WHERE item_type = "pet" AND item_id IN (?)', [targetIds]);
    console.log('PREBOOKINGS:', JSON.stringify(prebookings, null, 2));

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    if (conn) await conn.end();
  }
}

check();
