class RenameAdressToAddressInOrders < ActiveRecord::Migration[8.0]
  def change
    rename_column :orders, :adress, :address
  end
end
