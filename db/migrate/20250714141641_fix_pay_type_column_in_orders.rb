class FixPayTypeColumnInOrders < ActiveRecord::Migration[8.0]
  def up
    execute <<-SQL
      UPDATE orders
      SET pay_type = CASE
        WHEN pay_type IN ('Check', '0') THEN 0
        WHEN pay_type IN ('Credit card', '1') THEN 1
        WHEN pay_type IN ('Purchase order', '2') THEN 2
        ELSE 0
      END
    SQL
  end

  def down
    execute <<-SQL
      UPDATE orders
      SET pay_type = 0
    SQL
  end
end
