const express = require('express');
const pool = require('../db');
const { calculate } = require('../calculator');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, grossSalary, bankNet } = req.body;

    if (!name || !grossSalary) {
      return res.status(400).json({
        error: 'name and grossSalary are required',
      });
    }

    const result = calculate(Number(grossSalary), bankNet ? Number(bankNet) : null);

    const profileResult = await pool.query(
      `INSERT INTO financial_profiles (name, gross_salary, bank_net)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, result.grossSalary, result.bankNet]
    );

    const profile = profileResult.rows[0];

    const planResult = await pool.query(
      `INSERT INTO spending_plans
       (profile_id, fixed_costs, savings_goals, active_investments, guilt_free_spending)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        profile.id,
        result.fixedCosts,
        result.savingsGoals,
        result.activeInvestments,
        result.guiltFreeSpending,
      ]
    );

    res.status(201).json({
      profile,
      spendingPlan: planResult.rows[0],
      wealthProjection: result.wealthProjection,
    });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
        fp.id,
        fp.name,
        fp.gross_salary,
        fp.bank_net,
        fp.created_at,
        sp.fixed_costs,
        sp.savings_goals,
        sp.active_investments,
        sp.guilt_free_spending
       FROM financial_profiles fp
       LEFT JOIN spending_plans sp ON fp.id = sp.profile_id
       WHERE fp.id = $1
       ORDER BY sp.created_at DESC
       LIMIT 1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

module.exports = router;