class CreateCallRequests < ActiveRecord::Migration[8.0]
  def change
    create_table :call_requests do |t|
      t.string :phone_number, null: false
      t.integer :status, default: 0

      t.timestamps
    end

    add_index :call_requests, :status
    add_index :call_requests, :created_at
  end
end
