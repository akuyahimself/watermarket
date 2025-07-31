class ChangeOrderStatusToEnum < ActiveRecord::Migration[8.0]
  def up
    execute "UPDATE orders SET status = 0 WHERE status = 'pending'"
    execute "UPDATE orders SET status = 1 WHERE status = 'shipped'"
    execute "UPDATE orders SET status = 2 WHERE status = 'delivered'"

    change_column :orders, :status, :integer, default: 0
  end

  def down
    change_column :orders, :status, :string, default: 'pending'

    execute "UPDATE orders SET status = 'pending' WHERE status = '0'"
    execute "UPDATE orders SET status = 'shipped' WHERE status = '1'"
    execute "UPDATE orders SET status = 'delivered' WHERE status = '2'"
  end
end
