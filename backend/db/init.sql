CREATE TABLE IF NOT EXISTS financial_profiles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  gross_salary NUMERIC(12,2) NOT NULL,
  bank_net NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS spending_plans (
  id SERIAL PRIMARY KEY,
  profile_id INTEGER REFERENCES financial_profiles(id) ON DELETE CASCADE,
  fixed_costs NUMERIC(12,2) NOT NULL,
  savings_goals NUMERIC(12,2) NOT NULL,
  active_investments NUMERIC(12,2) NOT NULL,
  guilt_free_spending NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);