class AddStatusAndTrackingNumberToOrders < ActiveRecord::Migration[8.0]
  def change
    add_column :orders, :status, :string, default: 'pending'
    add_column :orders, :tracking_number, :string
  end
end
