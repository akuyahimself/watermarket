class AddUserIdAndSessionIdToOrders < ActiveRecord::Migration[8.0]
  def change
    add_column :orders, :user_id, :integer
    add_index :orders, :user_id
    add_column :orders, :session_id, :string
    add_index :orders, :session_id
  end
end
