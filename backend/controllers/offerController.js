import pool from '../config/database.js';

// =============================================
// OFFER MANAGEMENT
// =============================================

// GET /api/offers - Get all offers (active for public, all for admin)
export const getAllOffers = async (req, res) => {
  try {
    const userRole = String(req.user?.role || '').trim().toLowerCase();
    const { active } = req.query;
    
    let query = `SELECT * FROM offers WHERE 1=1`;
    const params = [];

    // For public/customer, only show active and valid offers
    if (!userRole || userRole === 'customer') {
      query += ` AND is_active = TRUE AND valid_from <= NOW() AND valid_until >= NOW()`;
    } else if (active === 'true') {
      query += ` AND is_active = TRUE`;
    } else if (active === 'false') {
      query += ` AND is_active = FALSE`;
    }

    query += ` ORDER BY created_at DESC`;

    const [offers] = await pool.query(query, params);

    res.json({
      success: true,
      data: offers
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching offers',
      error: error.message
    });
  }
};

// GET /api/offers/:id - Get offer by ID
export const getOfferById = async (req, res) => {
  try {
    const { id } = req.params;

    const [offers] = await pool.query(
      `SELECT * FROM offers WHERE offer_id = ?`,
      [id]
    );

    if (offers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.json({
      success: true,
      data: offers[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching offer',
      error: error.message
    });
  }
};

// POST /api/offers - Create new offer (Admin only)
export const createOffer = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const {
            title, description, discount_type, discount_value, min_purchase,
            max_discount, valid_from, valid_until, is_active,
            promo_code, target_type, target_item_ids = []
        } = req.body;
        const created_by = req.user.userId;

        // Validate required fields
        if (!title || !discount_type || !discount_value || !valid_from || !valid_until) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        const validTypes = ['percentage', 'fixed_amount', 'loyalty_points'];
        if (!validTypes.includes(discount_type)) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Invalid discount type'
            });
        }

        const [result] = await connection.query(
            `INSERT INTO offers (title, description, discount_type, discount_value, min_purchase, max_discount, valid_from, valid_until, is_active, created_by, promo_code, target_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, description || null, discount_type, discount_value, min_purchase || 0, max_discount || null, valid_from, valid_until, is_active !== false, created_by, promo_code || null, target_type || 'all']
        );

        const offerId = result.insertId;

        // Handle targeting
        if (target_type !== 'all' && target_item_ids.length > 0) {
            const values = target_item_ids.map(itemId => [offerId, itemId]);
            await connection.query(
                `INSERT INTO offer_targets (offer_id, item_id) VALUES ?`,
                [values]
            );
        }

        // Log action
        await connection.query(
            `INSERT INTO audit_logs (user_id, action_type, entity_type, entity_id, description)
       VALUES (?, 'CREATE', 'offer', ?, ?)`,
            [created_by, offerId, `Created offer: ${title}`]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Offer created successfully',
            data: { offer_id: offerId }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Create offer error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating offer',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

// PUT /api/offers/:id - Update offer (Admin only)
export const updateOffer = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const {
            title, description, discount_type, discount_value, min_purchase,
            max_discount, valid_from, valid_until, is_active,
            promo_code, target_type, target_item_ids = []
        } = req.body;

        // Check if offer exists
        const [existing] = await connection.query(`SELECT offer_id FROM offers WHERE offer_id = ?`, [id]);
        if (existing.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Offer not found'
            });
        }

        await connection.query(
            `UPDATE offers SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        discount_type = COALESCE(?, discount_type),
        discount_value = COALESCE(?, discount_value),
        min_purchase = COALESCE(?, min_purchase),
        max_discount = ?,
        valid_from = COALESCE(?, valid_from),
        valid_until = COALESCE(?, valid_until),
        is_active = COALESCE(?, is_active),
        promo_code = ?,
        target_type = COALESCE(?, target_type),
        updated_at = NOW()
       WHERE offer_id = ?`,
            [title, description, discount_type, discount_value, min_purchase, max_discount, valid_from, valid_until, is_active, promo_code || null, target_type, id]
        );

        // Update targeting items
        await connection.query(`DELETE FROM offer_targets WHERE offer_id = ?`, [id]);
        if (target_type !== 'all' && target_item_ids.length > 0) {
            const values = target_item_ids.map(itemId => [id, itemId]);
            await connection.query(
                `INSERT INTO offer_targets (offer_id, item_id) VALUES ?`,
                [values]
            );
        }

        // Log action
        await connection.query(
            `INSERT INTO audit_logs (user_id, action_type, entity_type, entity_id, description)
       VALUES (?, 'UPDATE', 'offer', ?, ?)`,
            [req.user.userId, id, `Updated offer ID: ${id}`]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Offer updated successfully'
        });
    } catch (error) {
        await connection.rollback();
        console.error('Update offer error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating offer',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

// DELETE /api/offers/:id - Delete offer (Admin only)
export const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if offer exists
    const [existing] = await pool.query(`SELECT title FROM offers WHERE offer_id = ?`, [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    await pool.query(`DELETE FROM offers WHERE offer_id = ?`, [id]);

    // Log action
    await pool.query(
      `INSERT INTO audit_logs (user_id, action_type, entity_type, entity_id, description)
       VALUES (?, 'DELETE', 'offer', ?, ?)`,
      [req.user.userId, id, `Deleted offer: ${existing[0].title}`]
    );

    res.json({
      success: true,
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting offer',
      error: error.message
    });
  }
};

// GET /api/offers/validate - Validate a promo code
export const validatePromoCode = async (req, res) => {
    try {
        const { code, target_type, item_ids = [], subtotal } = req.body;

        if (!code) {
            return res.status(400).json({ success: false, message: 'Promo code is required' });
        }

        // Find offer by code
        const [offers] = await pool.query(
            `SELECT * FROM offers 
             WHERE promo_code = ? AND is_active = TRUE 
             AND valid_from <= NOW() AND valid_until >= NOW()`,
            [code]
        );

        if (offers.length === 0) {
            return res.status(404).json({ success: false, message: 'Invalid or expired promo code' });
        }

        const offer = offers[0];

        // 1. Check target type
        if (target_type && offer.target_type !== 'all' && offer.target_type !== target_type) {
            return res.status(400).json({
                success: false,
                message: `This code is not valid for ${target_type.replace('_', ' ')}`
            });
        }

        // 2. Check specific items if not 'all'
        if (offer.target_type !== 'all' && item_ids.length > 0) {
            const [targets] = await pool.query(
                `SELECT item_id FROM offer_targets WHERE offer_id = ?`,
                [offer.offer_id]
            );
            const targetIds = targets.map(t => t.item_id);

            // For pets/products, check if at least one item in card is eligible
            // Or for appointments, check if the doctor is eligible
            const hasEligibleItem = item_ids.some(id => targetIds.includes(parseInt(id)));

            if (!hasEligibleItem) {
                return res.status(400).json({
                    success: false,
                    message: 'This offer does not apply to the selected items/doctor'
                });
            }
        }

        // 3. Check min purchase
        if (subtotal && subtotal < offer.min_purchase) {
            return res.status(400).json({
                success: false,
                message: `Minimum purchase amount of ${offer.min_purchase} LKR required`
            });
        }

        res.json({
            success: true,
            message: 'Promo code applied successfully!',
            data: offer
        });
    } catch (error) {
        console.error('Validate promo code error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Helper function to fetch targets for an offer
export const getOfferTargets = async (req, res) => {
    try {
        const { id } = req.params;
        const [targets] = await pool.query(
            `SELECT item_id FROM offer_targets WHERE offer_id = ?`,
            [id]
        );
        res.json({
            success: true,
            data: targets.map(t => t.item_id)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching targets' });
    }
};

